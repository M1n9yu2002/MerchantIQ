import os
from contextvars import ContextVar
import time
import certifi
import psycopg
from psycopg.rows import dict_row


request_timings = ContextVar('request_timings', default=None)


class TimedConnection(psycopg.Connection):
    def execute(self, *args, **kwargs):
        started = time.perf_counter()
        try:
            return super().execute(*args, **kwargs)
        finally:
            timings = request_timings.get()
            if timings is not None:
                timings['db_query'] = timings.get('db_query', 0) + time.perf_counter() - started


def connect(*, read_only=False):
    options = {'connect_timeout': 10}
    if os.getenv('REQUIRE_DATABASE_TLS') == '1':
        options.update(sslmode='verify-full', sslrootcert=certifi.where())
    started = time.perf_counter()
    conn = TimedConnection.connect(os.environ['DATABASE_URL'], row_factory=dict_row, **options)
    timings = request_timings.get()
    if timings is not None:
        timings['db_connect'] = timings.get('db_connect', 0) + time.perf_counter() - started
    setup_started = time.perf_counter()
    before_queries = timings.get('db_query', 0) if timings is not None else 0
    try:
        if read_only:
            # One command avoids repeated network round trips; no analytical SQL changes.
            setup = 'SET TRANSACTION READ ONLY;'
            if os.getenv('PUBLIC_SERVICE') == '1':
                setup += "SET LOCAL statement_timeout = '15s'; SET LOCAL lock_timeout = '5s';"
            setup += 'SELECT pg_advisory_xact_lock_shared(4419201);'
            conn.execute(setup)
            capacity = int(os.getenv('PUBLIC_DATABASE_SLOTS', '0'))
            if capacity:
                if not 1 <= capacity <= 4:
                    raise ValueError('PUBLIC_DATABASE_SLOTS must be between 1 and 4')
                # PostgreSQL transaction locks bound work across all serverless instances.
                # Locks release automatically on commit, rollback or disconnect.
                slot = conn.execute(
                    'SELECT slot FROM generate_series(0, %s) slot '
                    'WHERE pg_try_advisory_xact_lock(4419300, slot) LIMIT 1',
                    (capacity - 1,),
                ).fetchone()
                if slot is None:
                    raise psycopg.OperationalError('Public database capacity reached')
        if timings is not None:
            timings['db_setup'] = timings.get('db_setup', 0) + time.perf_counter() - setup_started
            timings['db_query'] = before_queries
        return conn
    except BaseException:
        conn.close()
        raise
