"""Independent oracles use only real Olist CSV records; no fabricated transactions."""
from datetime import datetime
from decimal import Decimal
import polars as pl
import pytest


def oracle(source, start='2016-09-04',end='2018-10-17',state=None,status=None,merchant=None):
    orders=source['orders'].filter(pl.col('purchased_at').dt.date().is_between(datetime.fromisoformat(start).date(),datetime.fromisoformat(end).date()))
    if status:
        orders=orders.filter(pl.col('order_status')==status)
    items=source['items'].join(source['sellers'].select('seller_id','seller_state'),on='seller_id',validate='m:1')
    if state:
        items=items.filter(pl.col('seller_state')==state)
    if merchant:
        items=items.filter(pl.col('seller_id')==merchant)
    joined=items.join(orders.select('order_id','order_status'),on='order_id',validate='m:1').filter(~pl.col('order_status').is_in(['canceled','unavailable']))
    return dict(gmv=joined['price'].sum(),orders=joined['order_id'].n_unique(),active_merchants=joined['seller_id'].n_unique())


@pytest.mark.parametrize('filters',[{},dict(start='2018-01-01',end='2018-01-31'),dict(state='SP'),dict(state='RJ',status='delivered'),dict(status='canceled'),dict(start='2018-08-01',end='2018-08-01')])
def test_overview_independent_csv_oracle(client,source,filters):
    response=client.get('/api/overview',params=filters)
    assert response.status_code==200,response.text
    got=response.json()['summary'];want=oracle(source,**filters)
    assert Decimal(str(got['gmv']))==want['gmv']
    assert got['orders']==want['orders']
    assert got['active_merchants']==want['active_merchants']
    if want['orders']:
        assert got['aov']==pytest.approx(float(want['gmv']/want['orders']))
    else:
        assert got['aov'] is None


def test_multi_merchant_drilldown(client,source,conn):
    mid=conn.execute('SELECT merchant_id FROM warehouse.fact_merchant_order GROUP BY 1 ORDER BY count(*) DESC LIMIT 1').fetchone()['merchant_id']
    got=client.get('/api/overview',params={'merchant':mid}).json()['summary']
    want=oracle(source,merchant=mid)
    assert Decimal(str(got['gmv']))==want['gmv']
    assert got['orders']==want['orders']
    detail=client.get('/api/merchants/'+mid)
    assert detail.status_code==200
    rows=client.get('/api/orders',params={'merchant':mid}).json()['rows']
    assert rows
    order=client.get('/api/orders/'+rows[0]['order_id']).json()
    assert all(i['merchant_id'] in source['sellers']['seller_id'] for i in order['items'])


def test_join_fanout_prevented(source,conn):
    # Compare every order, including multi-item, multi-tender, multi-review cases.
    actual=pl.DataFrame(conn.execute('SELECT order_id,item_value,payment_value FROM warehouse.fact_order').fetchall())
    want=source['items'].group_by('order_id').agg(pl.col('price').sum().alias('expected_items'))
    p=source['payments'].with_columns(pl.col('payment_value').cast(pl.Decimal(14,2))).group_by('order_id').agg(pl.col('payment_value').sum().alias('expected_payments'))
    compared=actual.join(want,on='order_id',how='left',validate='1:1').join(p,on='order_id',how='left',validate='1:1')
    assert compared.filter(pl.col('item_value')!=pl.col('expected_items').fill_null(0)).height==0
    assert compared.filter(pl.col('payment_value')!=pl.col('expected_payments')).height==0
    fanout=conn.execute('''SELECT o.order_id FROM warehouse.fact_order o
      JOIN raw.reviews r USING(order_id) WHERE o.items>1 AND o.payment_rows>1
      GROUP BY o.order_id HAVING count(*)>1 LIMIT 1''').fetchone()
    assert fanout,'Real fanout example must exist'
    oid=fanout['order_id']
    naive=conn.execute('''SELECT sum(i.price::numeric) AS gmv FROM raw.items i
      JOIN raw.payments p USING(order_id) JOIN raw.reviews r USING(order_id) WHERE i.order_id=%s''',(oid,)).fetchone()['gmv']
    correct=conn.execute('SELECT item_value FROM warehouse.fact_order WHERE order_id=%s',(oid,)).fetchone()['item_value']
    assert naive>correct


def test_grains_referential_integrity_and_totals(conn):
    for table,keys in [('fact_order','order_id'),('fact_item','order_id,item_number'),('fact_merchant_order','order_id,merchant_id')]:
        assert conn.execute(f'SELECT count(*) AS n FROM (SELECT {keys} FROM warehouse.{table} GROUP BY {keys} HAVING count(*)>1) t').fetchone()['n']==0
    assert conn.execute('SELECT count(*) AS n FROM warehouse.fact_order').fetchone()['n']==99441
    assert conn.execute('SELECT sum(item_value) AS n FROM warehouse.fact_merchant_order').fetchone()['n']==conn.execute('SELECT sum(price) AS n FROM warehouse.fact_item').fetchone()['n']
    assert conn.execute('SELECT count(*) AS n FROM warehouse.fact_item i LEFT JOIN warehouse.fact_order o USING(order_id) WHERE o.order_id IS NULL').fetchone()['n']==0


def test_fulfilment_csv_oracle(client,source):
    got=client.get('/api/fulfilment').json()['summary'];o=source['orders']
    delivered=o.filter((pl.col('order_status')=='delivered')&pl.col('order_delivered_customer_date').is_not_null()&pl.col('order_estimated_delivery_date').is_not_null())
    late=delivered.select((pl.col('order_delivered_customer_date').str.slice(0,10)>pl.col('order_estimated_delivery_date').str.slice(0,10)).sum()).item()
    assert got['orders']==o.height
    assert got['cancellations']==o.filter(pl.col('order_status')=='canceled').height
    assert got['delivery_observed']==delivered.height
    assert got['late_rate']==pytest.approx(late/delivered.height)
    reviews=source['reviews'].sort(['order_id','review_answer_timestamp','review_creation_date','review_id','review_score'],descending=[False,True,True,True,True],nulls_last=True).unique('order_id',keep='first')
    assert got['reviewed']==reviews.height
    assert got['review_score']==pytest.approx(reviews['review_score'].cast(pl.Int64).mean())


def test_cohorts_repeat_csv_oracle(client,source):
    eligible=source['orders'].filter(~pl.col('order_status').is_in(['canceled','unavailable'])).join(source['items'].select('order_id').unique(),on='order_id',validate='1:1').join(source['customers'].select('customer_id','customer_unique_id'),on='customer_id',validate='1:1')
    counts=eligible.group_by('customer_unique_id').len()
    result=client.get('/api/cohorts').json()
    assert result['summary']['customers']==counts.height
    repeats=counts.filter(pl.col('len')>1).height
    assert result['summary']['repeat_customers']==repeats
    assert result['summary']['repeat_rate']==pytest.approx(repeats/counts.height)
    first=eligible.group_by('customer_unique_id').agg(pl.col('purchased_at').min().alias('first'))
    activity=eligible.join(first,on='customer_unique_id',validate='m:1').with_columns(pl.col('first').dt.strftime('%Y-%m-01').alias('cohort'),((pl.col('purchased_at').dt.year()-pl.col('first').dt.year())*12+pl.col('purchased_at').dt.month().cast(pl.Int32)-pl.col('first').dt.month().cast(pl.Int32)).alias('month_number'))
    want=activity.group_by('cohort','month_number').agg(pl.col('customer_unique_id').n_unique().alias('customers')).sort('cohort','month_number').to_dicts()
    assert result['rows']==want


def test_cohort_entry_date_does_not_truncate_later_activity(client):
    full=client.get('/api/cohorts').json()['rows']
    january=client.get('/api/cohorts?start=2017-01-01&end=2017-01-31').json()['rows']
    assert january==[r for r in full if r['cohort']=='2017-01-01']
    assert any(r['month_number']>0 for r in january)


def test_merchant_growth_and_rule_explanations(client,source):
    params=dict(start='2018-08-01',end='2018-08-31',limit=100,sort='risk')
    r=client.get('/api/merchants',params=params).json()
    assert r['comparison']=={'start':'2018-07-01','end':'2018-07-31'}
    assert r['rows']
    for row in r['rows']:
        expected=[]
        if row['delivery_observed']>=20 and row['late_rate'] is not None and row['late_rate']>.20: expected.append('Late delivery')
        if row['orders']>=20 and row['cancellation_rate']>.05: expected.append('Cancellation')
        if row['reviewed']>=20 and row['review_score'] is not None and row['review_score']<3.5: expected.append('Review average')
        if row['previous_orders']>=20 and row['growth'] is not None and row['growth']<-.30: expected.append('GMV decline')
        assert len(expected)==len(row['reasons'])
        assert all(any(reason.startswith(prefix) for reason in row['reasons']) for prefix in expected)
    row=r['rows'][0];now=oracle(source,start='2018-08-01',end='2018-08-31',merchant=row['merchant_id']);prior=oracle(source,start='2018-07-01',end='2018-07-31',merchant=row['merchant_id'])
    assert Decimal(str(row['gmv']))==now['gmv']
    assert Decimal(str(row['previous_gmv']))==prior['gmv']
    assert row['growth']==pytest.approx(float(now['gmv']/prior['gmv']-1)) if prior['gmv'] else row['growth'] is None


@pytest.mark.parametrize('path',['overview','merchants','fulfilment','cohorts','orders'])
def test_empty_results(client,path):
    response=client.get('/api/'+path,params=dict(start='2020-01-01',end='2020-01-31'))
    assert response.status_code==200,response.text
    assert 'NaN' not in response.text and 'Infinity' not in response.text


@pytest.mark.parametrize('params',[{'start':'2018-02-01','end':'2018-01-01'},{'state':"SP' OR 1=1"},{'merchant':'invalid'},{'status':'unknown'},{'start':'bad'}])
def test_invalid_filters(client,params):
    assert client.get('/api/overview',params=params).status_code==422


def test_quality_evidence(client):
    q=client.get('/api/quality').json()
    assert len(q['manifest'])==9
    assert all(c['failures']==0 for c in q['checks'] if c['severity']=='error')
    assert sum(f['rows'] for f in q['manifest'])==1550922
    assert all(len(f['sha256'])==64 for f in q['manifest'])
    assert client.get('/api/health').status_code==200


def test_trend_reconciles(client):
    data=client.get('/api/overview?state=SP').json()
    assert sum(Decimal(str(r['gmv'])) for r in data['trends'])==Decimal(str(data['summary']['gmv']))
    assert sum(r['orders'] for r in data['trends'])==data['summary']['orders']
