"""Public HTTP boundaries; fixture HTML contains no transaction or KPI data."""
from fastapi.testclient import TestClient
import psycopg
import pytest
from backend.public import create_public_app, RequestBudget


@pytest.fixture
def public_client(tmp_path):
    (tmp_path / 'index.html').write_text('<!doctype html><title>Test workspace</title>')
    app = create_public_app(tmp_path, check_database=False)
    with TestClient(app) as client:
        yield client


def test_same_origin_frontend_and_openapi_are_available(public_client):
    assert public_client.get('/').status_code == 200
    response = public_client.get('/api/openapi.json')
    assert response.status_code == 200
    assert '/api/overview' in response.json()['paths']
    assert all(set(methods) <= {'get'} for methods in response.json()['paths'].values())


@pytest.mark.parametrize('path', ['/.env','/.git/config','/backend/ingest.py','/data/raw/olist_orders_dataset.csv'])
def test_local_source_secrets_and_datasets_are_not_served(public_client, path):
    assert public_client.get(path).status_code == 404


@pytest.mark.parametrize('method', ['post','put','patch','delete'])
def test_no_http_mutation_or_etl_entry_point(public_client, method):
    response = getattr(public_client, method)('/api/ingest')
    assert response.status_code == 405
    assert response.headers['allow'] == 'GET, HEAD'


def test_spoofed_forwarded_ips_do_not_bypass_process_budget(tmp_path):
    (tmp_path / 'index.html').write_text('<title>Test workspace</title>')
    app = create_public_app(tmp_path, check_database=False, budget=RequestBudget(3,60))
    with TestClient(app) as client:
        statuses = [client.get('/api/openapi.json',headers={'X-Forwarded-For':f'192.0.2.{i}'}).status_code for i in range(4)]
        assert statuses == [200,200,200,429]
        assert client.get('/api/openapi.json').headers['retry-after'] == '60'
        assert client.get('/').status_code == 200


def test_bad_hosts_and_unbounded_requests_are_rejected(public_client):
    assert public_client.get('/',headers={'host':'untrusted.example'}).status_code == 400
    assert public_client.get('/api/overview?x='+'a'*2049).status_code == 414
    assert public_client.get('/api/merchants?limit=1000').status_code == 422
    assert public_client.get('/api/overview?merchant=invalid').status_code == 422


def test_database_failures_do_not_expose_internal_details(public_client,monkeypatch):
    def fail():
        raise psycopg.OperationalError('private-database-credential')
    monkeypatch.setattr('backend.app.connect',fail)
    response = public_client.get('/api/overview')
    assert response.status_code == 503
    assert 'private-database-credential' not in response.text
    assert response.headers['cache-control'] == 'no-store'


def test_security_headers_and_nonce_scoped_documentation(public_client):
    page = public_client.get('/')
    assert page.headers['x-frame-options'] == 'DENY'
    assert page.headers['x-content-type-options'] == 'nosniff'
    assert "frame-ancestors 'none'" in page.headers['content-security-policy']
    docs = public_client.get('/api/docs')
    assert docs.status_code == 200
    assert '<script nonce="' in docs.text
    assert "'nonce-" in docs.headers['content-security-policy']
    assert 'https://cdn.jsdelivr.net' not in page.headers['content-security-policy']


def test_serverless_factory_leaves_static_files_to_cdn():
    app = create_public_app('/missing-static-directory', check_database=False, serve_frontend=False)
    with TestClient(app) as client:
        assert client.get('/').status_code == 404
        assert client.get('/api/openapi.json').status_code == 200


def test_database_capacity_is_shared_and_released(monkeypatch):
    from backend.db import connect
    monkeypatch.setenv('PUBLIC_DATABASE_SLOTS', '2')
    first = connect(read_only=True)
    second = connect(read_only=True)
    try:
        with pytest.raises(psycopg.OperationalError, match='capacity'):
            connect(read_only=True)
        first.close()
        with connect(read_only=True) as replacement:
            assert replacement.execute('SELECT 1 AS ok').fetchone()['ok'] == 1
    finally:
        first.close()
        second.close()
