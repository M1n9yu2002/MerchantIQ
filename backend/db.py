import os
import psycopg
from psycopg.rows import dict_row


def connect(*, read_only=False):
    conn = psycopg.connect(os.environ['DATABASE_URL'], row_factory=dict_row)
    if read_only:
        conn.execute('SET TRANSACTION READ ONLY')
        # Keep multi-query responses on one published warehouse version.
        conn.execute('SELECT pg_advisory_xact_lock_shared(4419201)')
    return conn
