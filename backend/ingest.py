"""Polars CSV validation + COPY, transactional PostgreSQL models, persisted quality evidence."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib
import json
import os
import csv
import polars as pl
from psycopg import sql
from backend.db import connect

ROOT = Path(__file__).resolve().parents[1]
FILES = {k: f'olist_{v}_dataset.csv' for k, v in {
    'orders': 'orders', 'items': 'order_items', 'payments': 'order_payments',
    'reviews': 'order_reviews', 'customers': 'customers', 'sellers': 'sellers',
    'products': 'products', 'geolocation': 'geolocation'}.items()}
FILES['translation'] = 'product_category_name_translation.csv'
KEYS = {'orders':['order_id'], 'items':['order_id','order_item_id'],
        'payments':['order_id','payment_sequential'], 'customers':['customer_id'],
        'sellers':['seller_id'], 'products':['product_id'], 'translation':['product_category_name']}


def copy_source(conn, table, path, batch_rows=5000):
    """Bound COPY streams at original CSV record boundaries, inside the same transaction.

    csv.reader determines quoted/multiline record boundaries; recorded source text is
    sent unchanged, preserving quoted empty strings, nulls and line endings.
    """
    class RecordedLines:
        def __init__(self, source):
            self.source, self.lines = source, []
        def __iter__(self):
            return self
        def __next__(self):
            line = next(self.source)
            self.lines.append(line)
            return line
        def take(self):
            text = ''.join(self.lines)
            self.lines.clear()
            return text

    statement = sql.SQL('COPY raw.{} FROM STDIN WITH (FORMAT CSV, HEADER TRUE)').format(sql.Identifier(table))
    with path.open('r', encoding='utf-8', newline='') as source:
        lines = RecordedLines(source)
        records = csv.reader(lines)
        next(records)
        header = lines.take()
        batch = []
        for _ in records:
            batch.append(lines.take())
            if len(batch) == batch_rows:
                with conn.cursor().copy(statement) as copy:
                    copy.write(header.encode())
                    copy.write(''.join(batch).encode())
                batch.clear()
        if batch:
            with conn.cursor().copy(statement) as copy:
                copy.write(header.encode())
                copy.write(''.join(batch).encode())


def _publish():
    manifest, checks = [], []
    with connect() as conn:
        conn.execute('SELECT pg_advisory_xact_lock(4419201)')
        conn.execute('CREATE SCHEMA IF NOT EXISTS ops')
        conn.execute('CREATE TABLE IF NOT EXISTS ops.runs (run_id text PRIMARY KEY, finished_at timestamptz, manifest jsonb, checks jsonb)')
        conn.execute('DROP SCHEMA IF EXISTS warehouse CASCADE')
        conn.execute('DROP SCHEMA IF EXISTS raw CASCADE')
        conn.execute('CREATE SCHEMA raw; CREATE SCHEMA warehouse')
        for table, filename in FILES.items():
            if os.getenv('INGEST_PROGRESS') == '1':
                print(f'Loading source: {filename}', flush=True)
            path = ROOT / 'data/raw' / filename
            frame = pl.read_csv(path, infer_schema=False)
            if not frame.height:
                raise ValueError(f'Empty source: {filename}')
            if table in KEYS:
                keys = KEYS[table]
                if frame.select(keys).unique().height != frame.height or any(frame[k].null_count() for k in keys):
                    raise ValueError(f'Null or duplicate source key: {table}')
                checks.append(dict(name=f'{table}: primary key', severity='error', failures=0))
            manifest.append(dict(file=filename, table=table, rows=frame.height,
                                 sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                                 nulls={k:v for k,v in zip(frame.columns,frame.null_count().row(0)) if v}))
            conn.execute(sql.SQL('CREATE TABLE raw.{} ({})').format(sql.Identifier(table),
                sql.SQL(',').join(sql.SQL('{} text').format(sql.Identifier(c)) for c in frame.columns)))
            copy_source(conn, table, path)
        if os.getenv('INGEST_PROGRESS') == '1':
            print('Building and validating analytical warehouse', flush=True)
        conn.execute((ROOT / 'backend/model.sql').read_text())
        assertions = {
            'order count preserved': 'SELECT abs((SELECT count(*) FROM raw.orders)-(SELECT count(*) FROM warehouse.fact_order)) AS n',
            'item totals reconcile': 'SELECT CASE WHEN (SELECT sum(price::numeric) FROM raw.items)=(SELECT sum(item_value) FROM warehouse.fact_order) AND (SELECT sum(price) FROM warehouse.fact_item)=(SELECT sum(item_value) FROM warehouse.fact_merchant_order) THEN 0 ELSE 1 END AS n',
            'payment totals reconcile': 'SELECT CASE WHEN (SELECT sum(payment_value::numeric) FROM raw.payments)=(SELECT sum(payment_value) FROM warehouse.fact_order) THEN 0 ELSE 1 END AS n',
            'item count preserved': 'SELECT abs((SELECT count(*) FROM raw.items)-(SELECT sum(items) FROM warehouse.fact_order)) AS n',
            'payment foreign keys': 'SELECT count(*) AS n FROM raw.payments p LEFT JOIN warehouse.fact_order o USING(order_id) WHERE o.order_id IS NULL',
            'review foreign keys': 'SELECT count(*) AS n FROM raw.reviews r LEFT JOIN warehouse.fact_order o USING(order_id) WHERE o.order_id IS NULL',
            'payment required values': 'SELECT count(*) AS n FROM raw.payments WHERE payment_value IS NULL OR payment_value::numeric < 0',
            'merchant required values': 'SELECT count(*) AS n FROM warehouse.dim_merchant WHERE state IS NULL OR city IS NULL',
            'customer identity required': 'SELECT count(*) AS n FROM warehouse.dim_customer WHERE customer_unique_id IS NULL',
            'order required values': "SELECT count(*) AS n FROM warehouse.fact_order WHERE purchased_at IS NULL OR status IS NULL OR customer_unique_id IS NULL",
            'item required values': 'SELECT count(*) AS n FROM warehouse.fact_item WHERE price IS NULL OR freight IS NULL OR merchant_id IS NULL OR product_id IS NULL',
        }
        for name, query in assertions.items():
            n = conn.execute(query).fetchone()['n']
            checks.append(dict(name=name, severity='error', failures=int(n)))
            if n:
                raise ValueError(f'Quality gate failed: {name} ({n})')
        observations = {
            'orders without items': 'SELECT count(*) AS n FROM warehouse.fact_order WHERE items=0',
            'orders without payments': 'SELECT count(*) AS n FROM warehouse.fact_order WHERE payment_rows=0',
            'orders without reviews': 'SELECT count(*) AS n FROM warehouse.fact_order WHERE review_score IS NULL',
            'multiple reviews collapsed': 'SELECT (SELECT count(*) FROM raw.reviews)-(SELECT count(DISTINCT order_id) FROM raw.reviews) AS n',
            'delivered missing timestamps': "SELECT count(*) AS n FROM warehouse.fact_order WHERE status='delivered' AND (delivered_at IS NULL OR estimated_at IS NULL)",
            'payment vs items and freight differences > BRL 0.01': 'SELECT count(*) AS n FROM warehouse.fact_order WHERE abs(payment_value-item_value-freight)>0.01',
            'delivered before purchase': 'SELECT count(*) AS n FROM warehouse.fact_order WHERE delivered_at < purchased_at',
            'products without category': 'SELECT count(*) AS n FROM warehouse.dim_product WHERE category_pt IS NULL',
            'products without English category': 'SELECT count(*) AS n FROM warehouse.dim_product WHERE category_en IS NULL',
        }
        for name, query in observations.items():
            checks.append(dict(name=name, severity='warning', failures=int(conn.execute(query).fetchone()['n'])))
        run_id = datetime.now(timezone.utc).isoformat()
        conn.execute('INSERT INTO ops.runs VALUES (%s,clock_timestamp(),%s::jsonb,%s::jsonb)',
                     (run_id,json.dumps(manifest),json.dumps(checks)))
        conn.execute('ANALYZE')
    result = dict(run_id=run_id, source='https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce',
                  license='CC BY-NC-SA 4.0', files=manifest, checks=checks)
    (ROOT / 'data/manifest.json').write_text(json.dumps(result,indent=2))
    print(json.dumps(result,indent=2))

def ingest():
    started = datetime.now(timezone.utc)
    with connect() as conn:
        conn.execute('CREATE SCHEMA IF NOT EXISTS ops')
        conn.execute("CREATE TABLE IF NOT EXISTS ops.attempts (started_at timestamptz PRIMARY KEY, finished_at timestamptz, status text, error text)")
        conn.execute("INSERT INTO ops.attempts VALUES (%s,NULL,'running',NULL)", (started,))
    try:
        _publish()
    except Exception as exc:
        message = str(exc) if isinstance(exc, ValueError) else type(exc).__name__
        with connect() as conn:
            conn.execute("UPDATE ops.attempts SET finished_at=clock_timestamp(),status='failed',error=%s WHERE started_at=%s",(message,started))
        raise
    else:
        with connect() as conn:
            conn.execute("UPDATE ops.attempts SET finished_at=clock_timestamp(),status='succeeded' WHERE started_at=%s",(started,))

if __name__ == '__main__':
    ingest()
