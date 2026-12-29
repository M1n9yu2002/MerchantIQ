from pathlib import Path
import polars as pl
import pytest
from fastapi.testclient import TestClient
from backend.app import app
from backend.db import connect

ROOT=Path(__file__).resolve().parents[1]
@pytest.fixture(scope='session')
def client():
    return TestClient(app)

@pytest.fixture(scope='session')
def source():
    def read(name):
        return pl.read_csv(ROOT/'data/raw'/f'olist_{name}_dataset.csv',infer_schema=False)
    orders=read('orders').with_columns(pl.col('order_purchase_timestamp').str.to_datetime().alias('purchased_at'))
    items=read('order_items').with_columns(pl.col('price','freight_value').cast(pl.Decimal(14,2)))
    return dict(orders=orders,items=items,customers=read('customers'),sellers=read('sellers'),
                payments=read('order_payments'),reviews=read('order_reviews'))

@pytest.fixture
def conn():
    with connect() as c:
        yield c
