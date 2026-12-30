import os
import certifi
import psycopg
from psycopg.rows import dict_row


def connect(*, read_only=False):
    options = {'connect_timeout': 10}
    if os.getenv('REQUIRE_DATABASE_TLS') == '1':
        options.update(sslmode='verify-full', sslrootcert=certifi.where())
    conn = psycopg.connect(os.environ['DATABASE_URL'], row_factory=dict_row, **options)
    if read_only:
        conn.execute('SET TRANSACTION READ ONLY')
        if os.getenv('PUBLIC_SERVICE') == '1':
            conn.execute("SET LOCAL statement_timeout = '15s'")
            conn.execute("SET LOCAL lock_timeout = '5s'")
        # Keep multi-query responses on one published warehouse version.
        conn.execute('SELECT pg_advisory_xact_lock_shared(4419201)')
    return conn
