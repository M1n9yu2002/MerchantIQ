from datetime import date, timedelta
from typing import Annotated, Literal
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from psycopg.errors import UndefinedTable, InvalidSchemaName
from backend.db import connect
from backend.metrics import risk_reasons, risk_evidence

app = FastAPI(title='MerchantIQ — Merchant Intelligence & Analytics', version='0.2.1', docs_url='/api/docs', openapi_url='/api/openapi.json', redoc_url=None)
app.add_middleware(CORSMiddleware, allow_origins=['http://localhost:5173','http://127.0.0.1:5173'], allow_methods=['GET'])
Status = Literal['delivered','shipped','canceled','unavailable','invoiced','processing','created','approved']


class Filters:
    def __init__(self, start: date = date(2016,9,1), end: date = date(2018,10,17),
                 state: Annotated[str | None, Query(pattern='^[A-Z]{2}$')] = None,
                 merchant: Annotated[str | None, Query(pattern='^[a-f0-9]{32}$')] = None,
                 status: Status | None = None):
        if end == date.max or start > end or (end-start).days > 3650:
            raise HTTPException(422, 'Use an ordered date range of at most 10 years')
        self.params = dict(start=start,end=end+timedelta(days=1),state=state,merchant=merchant,status=status)


def query(conn, statement, params=None):
    return conn.execute(statement, params).fetchall()


def scope(p):
    # M: one row / merchant / order. S: one row / order, including itemless orders when unscoped.
    return '''WITH m AS (
      SELECT mo.*, d.state, d.city FROM warehouse.fact_merchant_order mo
      JOIN warehouse.dim_merchant d USING(merchant_id)
      WHERE (%(state)s::text IS NULL OR d.state=%(state)s)
        AND (%(merchant)s::text IS NULL OR mo.merchant_id=%(merchant)s)
    ), amounts AS (
      SELECT order_id,sum(item_value) AS scope_value FROM m GROUP BY 1
    ), s AS (
      SELECT o.*, coalesce(a.scope_value,0) AS scope_value FROM warehouse.fact_order o
      LEFT JOIN amounts a USING(order_id)
      WHERE o.purchased_at >= %(start)s AND o.purchased_at < %(end)s
      AND (%(status)s::text IS NULL OR o.status=%(status)s)
      AND ((%(state)s::text IS NULL AND %(merchant)s::text IS NULL) OR a.order_id IS NOT NULL)
    ) '''


@app.get('/api/health')
def health():
    try:
        with connect(read_only=True) as conn:
            row = conn.execute('SELECT max(finished_at) AS loaded_at FROM ops.runs').fetchone()
            if row['loaded_at'] is None:
                raise HTTPException(503,'Ingestion required')
            return dict(status='ok', **row)
    except (UndefinedTable, InvalidSchemaName):
        raise HTTPException(503,'Run ingestion first')


@app.get('/api/meta')
def meta():
    with connect(read_only=True) as conn:
        bounds = conn.execute('SELECT min(purchased_at)::date AS start, max(purchased_at)::date AS end FROM warehouse.fact_order').fetchone()
        states = query(conn,'SELECT DISTINCT state FROM warehouse.dim_merchant ORDER BY 1')
        return dict(**bounds, states=[r['state'] for r in states], currency='BRL')


@app.get('/api/overview')
def overview(f: Filters = Depends()):
    p=f.params
    with connect(read_only=True) as conn:
        summary=query(conn,scope(p)+'''SELECT coalesce(sum(scope_value) FILTER(WHERE eligible),0) AS gmv,
          count(*) FILTER(WHERE eligible) AS orders,
          sum(scope_value) FILTER(WHERE eligible)/nullif(count(*) FILTER(WHERE eligible),0) AS aov,
          (SELECT count(DISTINCT merchant_id) FROM m JOIN s USING(order_id) WHERE s.eligible) AS active_merchants,
          count(*) AS all_orders FROM s''',p)[0]
        trends=query(conn,scope(p)+'''SELECT date_trunc('month',purchased_at)::date AS month,
          coalesce(sum(scope_value) FILTER(WHERE eligible),0) AS gmv,
          count(*) FILTER(WHERE eligible) AS orders FROM s GROUP BY 1 ORDER BY 1''',p)
        return dict(summary=summary,trends=trends)


MERCHANT_STATS='''SELECT m.merchant_id,max(m.city) AS city,max(m.state) AS state,
 count(*) AS orders, count(*) FILTER(WHERE s.eligible) AS eligible_orders,
 coalesce(sum(m.item_value) FILTER(WHERE s.eligible),0) AS gmv,
 count(s.late) AS delivery_observed,
 avg(s.late::int) AS late_rate,
 count(s.review_score) AS reviewed, avg(s.review_score) AS review_score,
 avg((s.status='canceled')::int) AS cancellation_rate
 FROM m JOIN s USING(order_id) GROUP BY m.merchant_id'''


@app.get('/api/merchants')
def merchants(f: Filters = Depends(), offset: int = Query(0,ge=0), limit: int = Query(50,ge=1,le=100),
              sort: Literal['gmv','growth','risk'] = 'gmv',
              q: str = Query('',max_length=128),
              signal: Literal['all','triggered','insufficient'] = 'all'):
    p=f.params
    prev=dict(p,end=p['start'],start=p['start']-(p['end']-p['start']))
    with connect(read_only=True) as conn:
        current=query(conn,scope(p)+MERCHANT_STATS,p)
        prior={r['merchant_id']:r for r in query(conn,scope(prev)+MERCHANT_STATS,prev)}
    for r in current:
        before=prior.get(r['merchant_id'],{})
        r['previous_orders']=before.get('eligible_orders',0)
        r['previous_gmv']=before.get('gmv',0)
        r['growth']=(r['gmv']/r['previous_gmv']-1) if r['previous_gmv'] else None
        r['reasons']=risk_reasons(r)
        r['evidence']=risk_evidence(r)
    term = q.strip().casefold()
    if term:
        current = [r for r in current if term in r['merchant_id'].casefold() or term in r['city'].casefold() or term in r['state'].casefold()]
    monitoring = dict(assessed=len(current), with_signals=sum(bool(r['reasons']) for r in current),
                      insufficient_observations=sum(any(not e['available'] for e in r['evidence']) for r in current),
                      signal_counts={key: sum(any(e['key']==key and e['triggered'] for e in r['evidence']) for r in current)
                                     for key in ['delivery','cancellation','reviews','growth']})
    if signal == 'triggered':
        current = [r for r in current if r['reasons']]
    elif signal == 'insufficient':
        current = [r for r in current if any(not e['available'] for e in r['evidence'])]
    current.sort(key=lambda r: (len(r['reasons']) if sort=='risk' else (r[sort] if r[sort] is not None else float('-inf')),r['gmv'],r['merchant_id']),reverse=True)
    return dict(monitoring=monitoring, total=len(current), flagged=sum(bool(r['reasons']) for r in current), rows=current[offset:offset+limit],
                comparison=dict(start=prev['start'],end=prev['end']-timedelta(days=1)))


@app.get('/api/merchants/{merchant_id}')
def merchant_detail(merchant_id: str):
    if len(merchant_id)!=32 or any(c not in '0123456789abcdef' for c in merchant_id):
        raise HTTPException(422,'Invalid merchant ID')
    with connect(read_only=True) as conn:
        rows=query(conn,'SELECT * FROM warehouse.dim_merchant WHERE merchant_id=%s',(merchant_id,))
        if not rows:
            raise HTTPException(404,'Merchant not found')
        return rows[0]


@app.get('/api/orders')
def orders(f: Filters = Depends(), offset: int = Query(0,ge=0)):
    with connect(read_only=True) as conn:
        rows=query(conn,scope(f.params)+'''SELECT order_id,purchased_at,status,scope_value AS item_value,
          eligible,late,review_score,count(*) OVER() AS total
          FROM s ORDER BY purchased_at DESC,order_id LIMIT 50 OFFSET %(offset)s''',dict(f.params,offset=offset))
        return dict(rows=rows,total=rows[0]['total'] if rows else 0)


@app.get('/api/orders/{order_id}')
def order_detail(order_id: str):
    if len(order_id)!=32 or any(c not in '0123456789abcdef' for c in order_id):
        raise HTTPException(422,'Invalid order ID')
    with connect(read_only=True) as conn:
        rows=query(conn,'SELECT * FROM warehouse.fact_order WHERE order_id=%s',(order_id,))
        if not rows:
            raise HTTPException(404,'Order not found')
        return dict(order=rows[0],items=query(conn,'SELECT * FROM warehouse.fact_item WHERE order_id=%s ORDER BY item_number',(order_id,)))


@app.get('/api/fulfilment')
def fulfilment(f: Filters = Depends()):
    with connect(read_only=True) as conn:
        summary=query(conn,scope(f.params)+'''SELECT count(*) AS orders,
          count(*) FILTER(WHERE status='canceled') AS cancellations,
          avg((status='canceled')::int) AS cancellation_rate,
          count(late) AS delivery_observed, avg(late::int) AS late_rate,
          count(review_score) AS reviewed, avg(review_score) AS review_score,
          avg(greatest(delivered_at::date-estimated_at::date,0)) FILTER(WHERE late IS NOT NULL) AS mean_delay_days
          FROM s''',f.params)[0]
        statuses=query(conn,scope(f.params)+'SELECT status,count(*) AS orders FROM s GROUP BY 1 ORDER BY 2 DESC',f.params)
        reviews=query(conn,scope(f.params)+'SELECT review_score,count(*) AS orders FROM s GROUP BY 1 ORDER BY 1 NULLS LAST',f.params)
        return dict(summary=summary,statuses=statuses,reviews=reviews)


@app.get('/api/cohorts')
def cohorts(f: Filters = Depends()):
    # Scope first purchase over full history, then date-filter cohort entry, never activity.
    p=dict(f.params,start=date(2000,1,1),end=date(2100,1,1),cohort_start=f.params['start'],cohort_end=f.params['end'])
    with connect(read_only=True) as conn:
        base=scope(p)+''', firsts AS (
          SELECT customer_unique_id,min(purchased_at)::date AS first_date FROM s WHERE eligible GROUP BY 1
        ), members AS (
          SELECT * FROM firsts WHERE first_date >= %(cohort_start)s AND first_date < %(cohort_end)s
        ), activity AS (
          SELECT s.customer_unique_id,date_trunc('month',f.first_date)::date AS cohort,
          (extract(year from s.purchased_at)::int*12+extract(month from s.purchased_at)::int)-
          (extract(year from f.first_date)::int*12+extract(month from f.first_date)::int) AS month_number
          FROM s JOIN members f USING(customer_unique_id) WHERE s.eligible
        ) '''
        rows=query(conn,base+'''SELECT cohort,month_number,count(DISTINCT customer_unique_id) AS customers
          FROM activity GROUP BY 1,2 ORDER BY 1,2''',p)
        repeat=query(conn,base+'''SELECT count(*) AS customers,count(*) FILTER(WHERE n>1) AS repeat_customers,
          avg((n>1)::int) AS repeat_rate FROM (
          SELECT s.customer_unique_id,count(*) AS n FROM s JOIN members USING(customer_unique_id)
          WHERE s.eligible GROUP BY 1) x''',p)[0]
        cutoff=conn.execute('SELECT max(purchased_at)::date AS cutoff FROM warehouse.fact_order').fetchone()['cutoff']
        return dict(summary=repeat,rows=rows,cutoff=cutoff)


@app.get('/api/quality')
def quality():
    with connect(read_only=True) as conn:
        row=conn.execute('SELECT * FROM ops.runs ORDER BY finished_at DESC LIMIT 1').fetchone()
        return dict(**row, attempts=query(conn,'SELECT * FROM ops.attempts ORDER BY started_at DESC LIMIT 10'))


@app.get('/api/reference/{document}')
def reference(document: str):
    """Read-only, allowlisted technical documentation; no filesystem paths accepted."""
    from pathlib import Path
    from fastapi.responses import PlainTextResponse
    allowed = {'kpis','architecture','data-dictionary','provenance','phase2-design-system','frontend-architecture','phase2.1-design-system','phase2.1-interaction-system','phase2.1-internationalisation'}
    if document not in allowed:
        raise HTTPException(404,'Reference not found')
    path = Path(__file__).resolve().parents[1] / 'docs' / (document + '.md')
    if not path.is_file():
        raise HTTPException(404,'Reference not available')
    return PlainTextResponse(path.read_text())

# Import after the original scope/dependency definitions to preserve original contracts.
from backend.experience import register_experience
register_experience(app, Filters, scope, query)
