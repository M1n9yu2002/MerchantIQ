"""Additive read-only product queries; reuse the original order-grain scope."""
from datetime import date, timedelta
from typing import Literal
from fastapi import APIRouter, Depends
from backend.db import connect

def register_experience(app, Filters, scope, query):
    router = APIRouter()

    @router.get('/api/timeseries')
    def timeseries(f: Filters = Depends(), grain: Literal['day','week','month'] = 'month'):
        # grain is allowlisted, never arbitrary SQL. PostgreSQL weeks begin on Monday.
        with connect(read_only=True) as conn:
            rows = query(conn, scope(f.params)+f'''SELECT date_trunc('{grain}',purchased_at)::date AS period,
              coalesce(sum(scope_value) FILTER(WHERE eligible),0) AS gmv,
              count(*) FILTER(WHERE eligible) AS orders, count(*) AS all_orders,
              min(purchased_at)::date AS observed_start, max(purchased_at)::date AS observed_end
              FROM s GROUP BY 1 ORDER BY 1''', f.params)
        return dict(grain=grain, rows=rows)

    @router.get('/api/insights')
    def insights(f: Filters = Depends()):
        p=f.params
        previous=dict(p,start=p['start']-(p['end']-p['start']),end=p['start'])
        aggregate='''SELECT coalesce(sum(scope_value) FILTER(WHERE eligible),0) AS gmv,
          count(*) FILTER(WHERE eligible) AS orders, count(*) AS all_orders,
          count(late) AS delivery_observed, count(*) FILTER(WHERE late) AS late_orders,
          avg(late::int) AS late_rate FROM s'''
        with connect(read_only=True) as conn:
            current=query(conn,scope(p)+aggregate,p)[0]
            prior=query(conn,scope(previous)+aggregate,previous)[0]
            bounds=conn.execute('SELECT min(purchased_at)::date AS start, max(purchased_at)::date AS end FROM warehouse.fact_order').fetchone()
            leaders=query(conn,scope(p)+'''SELECT m.merchant_id,sum(m.item_value) AS gmv
              FROM m JOIN s USING(order_id) WHERE s.eligible GROUP BY 1 ORDER BY 2 DESC,1 LIMIT 5''',p)
        # Published source metadata: Sep–Oct 2018 is a sparse/incomplete extract tail.
        # This suppresses an interpretation, not any original result or transaction.
        reason=None
        if previous['start'] < bounds['start'] or p['end']>bounds['end']+timedelta(days=1): reason='outside_source_coverage'
        elif p['end']>date(2018,9,1): reason='sparse_source_tail'
        elif not prior['gmv']: reason='no_positive_baseline'
        return dict(current=current,previous=prior,
          period=dict(start=p['start'],end=p['end']-timedelta(days=1)),
          comparison=dict(start=previous['start'],end=previous['end']-timedelta(days=1),available=reason is None,unavailable_reason=reason),
          gmv_change=(current['gmv']/prior['gmv']-1) if reason is None else None,
          orders_change=(current['orders']/prior['orders']-1) if reason is None and prior['orders'] else None,
          concentration=dict(merchants=leaders,top_n=len(leaders),gmv=sum(r['gmv'] for r in leaders),
                             share=sum(r['gmv'] for r in leaders)/current['gmv'] if current['gmv'] else None))
    app.include_router(router)
