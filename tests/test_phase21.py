"""Independent real-data checks for MerchantIQ's additive analytical interactions."""
from datetime import datetime,timedelta
from decimal import Decimal
import polars as pl
import pytest

@pytest.mark.parametrize('grain,unit',[('day','1d'),('week','1w'),('month','1mo')])
@pytest.mark.parametrize('state',[None,'SP'])
def test_timeseries_uses_real_order_grain(client,source,grain,unit,state):
    start,end='2018-08-01','2018-08-31'
    items=source['items']
    if state:
        items=items.join(source['sellers'].select('seller_id','seller_state'),on='seller_id',validate='m:1').filter(pl.col('seller_state')==state)
    baskets=items.group_by('order_id').agg(pl.col('price').sum().alias('value'),pl.len().alias('n'))
    orders=source['orders'].filter(pl.col('purchased_at').dt.date().is_between(datetime.fromisoformat(start).date(),datetime.fromisoformat(end).date())).join(baskets,on='order_id',how='left',validate='1:1')
    if state:orders=orders.filter(pl.col('n').is_not_null())
    orders=orders.with_columns((~pl.col('order_status').is_in(['canceled','unavailable'])&(pl.col('n').fill_null(0)>0)).alias('eligible'),pl.col('purchased_at').dt.truncate(unit).dt.date().alias('period'))
    want=orders.group_by('period').agg(pl.col('value').filter(pl.col('eligible')).sum().fill_null(0).alias('gmv'),pl.col('eligible').sum().alias('orders'),pl.len().alias('all_orders')).sort('period').to_dicts()
    got=client.get('/api/timeseries',params=dict(start=start,end=end,grain=grain,**({'state':state} if state else {})))
    assert got.status_code==200,got.text
    assert got.json()['grain']==grain
    rows=got.json()['rows'];assert len(rows)==len(want)
    for row,expected in zip(rows,want):
        assert row['period']==expected['period'].isoformat()
        assert Decimal(str(row['gmv']))==expected['gmv']
        assert row['orders']==expected['orders']
        assert row['all_orders']==expected['all_orders']
        assert start<=row['observed_start']<=row['observed_end']<=end


def test_monthly_compatibility_and_invalid_grain(client):
    old=client.get('/api/overview').json()['trends']
    new=client.get('/api/timeseries?grain=month').json()['rows']
    assert old==[dict(month=r['period'],gmv=r['gmv'],orders=r['orders']) for r in new]
    assert client.get('/api/timeseries?grain=quarter').status_code==422

@pytest.mark.parametrize('scope',[dict(start='2018-08-01',end='2018-08-31'),dict(start='2018-08-01',end='2018-08-31',state='SP',status='delivered')])
def test_insights_match_complete_scopes(client,scope):
    d=client.get('/api/insights',params=scope).json();now=client.get('/api/overview',params=scope).json()['summary']
    prior=client.get('/api/overview',params=dict(scope,start='2018-07-01',end='2018-07-31')).json()['summary']
    assert d['current']['gmv']==now['gmv'] and d['current']['orders']==now['orders']
    assert d['previous']['gmv']==prior['gmv'] and d['previous']['orders']==prior['orders']
    assert d['gmv_change']==pytest.approx(now['gmv']/prior['gmv']-1)
    assert d['orders_change']==pytest.approx(now['orders']/prior['orders']-1)
    full=client.get('/api/merchants',params=dict(scope,limit=100)).json()['rows'][:5]
    assert [m['merchant_id'] for m in d['concentration']['merchants']]==[r['merchant_id'] for r in full]
    assert d['concentration']['gmv']==pytest.approx(sum(r['gmv'] for r in full))
    assert d['concentration']['share']==pytest.approx(sum(r['gmv'] for r in full)/now['gmv'])
    fulfilment=client.get('/api/fulfilment',params=scope).json()['summary']
    assert d['current']['late_rate']==fulfilment['late_rate']
    assert d['current']['delivery_observed']==fulfilment['delivery_observed']


def test_unsupported_comparisons_and_empty_results(client):
    full=client.get('/api/insights').json();assert full['gmv_change'] is None
    tail=client.get('/api/insights?start=2018-09-01&end=2018-09-30').json()
    assert tail['comparison']['unavailable_reason']=='sparse_source_tail' and tail['gmv_change'] is None
    empty=client.get('/api/insights?start=2020-01-01&end=2020-01-31').json()
    assert empty['concentration']['share'] is None and empty['current']['gmv']==0
    assert client.get('/api/timeseries?start=2020-01-01&end=2020-01-31&grain=day').json()['rows']==[]
