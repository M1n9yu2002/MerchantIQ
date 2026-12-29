"""Additive presentation queries are checked against real, complete merchant scopes."""
import pytest


def all_merchants(client, **params):
    first = client.get('/api/merchants', params=dict(params, limit=100)).json()
    rows = list(first['rows'])
    for offset in range(100, first['total'], 100):
        rows.extend(client.get('/api/merchants', params=dict(params, limit=100, offset=offset)).json()['rows'])
    return first, rows


def test_search_and_page_size_do_not_limit_search_scope(client):
    scope = dict(start='2018-08-01', end='2018-08-31')
    _, all_rows = all_merchants(client, **scope)
    expected = [r for r in all_rows if 'sao paulo' in r['city'].casefold()]
    result, rows = all_merchants(client, **scope, q='SAO PAULO')
    assert result['total'] == len(expected)
    assert [r['merchant_id'] for r in rows] == [r['merchant_id'] for r in expected]
    page = client.get('/api/merchants', params=dict(scope, q='SAO PAULO', limit=25, offset=25)).json()
    assert [r['merchant_id'] for r in page['rows']] == [r['merchant_id'] for r in expected[25:50]]


def test_monitoring_counts_and_evidence_reconcile_to_all_merchants(client):
    scope = dict(start='2018-08-01', end='2018-08-31')
    first, rows = all_merchants(client, **scope)
    summary = first['monitoring']
    assert summary['assessed'] == len(rows)
    assert summary['with_signals'] == sum(bool(r['reasons']) for r in rows)
    assert summary['insufficient_observations'] == sum(any(not e['available'] for e in r['evidence']) for r in rows)
    for key, count in summary['signal_counts'].items():
        assert count == sum(any(e['key']==key and e['triggered'] for e in r['evidence']) for r in rows)
    for row in rows:
        assert len(row['reasons']) == sum(e['triggered'] for e in row['evidence'])
        for e in row['evidence']:
            assert e['available'] == (e['sample'] >= e['minimum'] and e['value'] is not None)
    flagged, queue = all_merchants(client, **scope, signal='triggered')
    assert flagged['total'] == summary['with_signals']
    assert all(r['reasons'] for r in queue)
    assert flagged['monitoring'] == summary
    incomplete, queue = all_merchants(client, **scope, signal='insufficient')
    assert incomplete['total'] == summary['insufficient_observations']
    assert all(any(not e['available'] for e in r['evidence']) for r in queue)


@pytest.mark.parametrize('params',[{'q':'x'*129},{'signal':'unsafe'},{'limit':101}])
def test_additive_query_validation(client,params):
    assert client.get('/api/merchants',params=params).status_code==422


def test_document_allowlist(client):
    assert client.get('/api/reference/kpis').status_code==200
    assert 'KPI contracts' in client.get('/api/reference/kpis').text
    assert client.get('/api/reference/not-allowed').status_code==404
    assert client.get('/api/reference/.env').status_code==404
