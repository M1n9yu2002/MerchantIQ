"""Same-origin public demo adapter. Analytical routes and calculations stay unchanged."""
import asyncio
from collections import deque
from contextlib import asynccontextmanager
import logging
import os
from pathlib import Path
import secrets
import threading
import time

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.openapi.docs import get_swagger_ui_html
from starlette.middleware.trustedhost import TrustedHostMiddleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.staticfiles import StaticFiles
from psycopg import Error as DatabaseError
from psycopg.conninfo import conninfo_to_dict
from backend.app import app as analytical_app
from backend.db import connect, request_timings

LOGGER = logging.getLogger('merchantiq.public')
ROOT = Path(__file__).resolve().parents[1]


class RequestBudget:
    """Bounded, process-wide budget; spoofed forwarded IPs cannot bypass it."""
    def __init__(self, requests=120, seconds=60):
        self.requests, self.seconds = requests, seconds
        self.events = deque()
        self.lock = threading.Lock()

    def accept(self):
        now = time.monotonic()
        with self.lock:
            while self.events and self.events[0] <= now - self.seconds:
                self.events.popleft()
            if len(self.events) >= self.requests:
                return False
            self.events.append(now)
            return True


def verify_application_role():
    """Fail startup if the deployed credential can administer or mutate the warehouse."""
    with connect(read_only=True) as conn:
        row = conn.execute('''SELECT current_user AS name,
            rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls AS administrator,
            pg_has_role(current_user, 'pg_read_all_data', 'MEMBER') AS broad_reader
            FROM pg_roles WHERE rolname=current_user''').fetchone()
        memberships = conn.execute('SELECT count(*) AS n FROM pg_auth_members WHERE member=(SELECT oid FROM pg_roles WHERE rolname=current_user)').fetchone()['n']
        if row['administrator'] or row['broad_reader'] or memberships:
            raise RuntimeError('A dedicated restricted application role is required')
        if conn.execute("SELECT has_schema_privilege(current_user,'raw','USAGE') AS allowed").fetchone()['allowed']:
            raise RuntimeError('Application role must not access raw data')
        if conn.execute('''SELECT count(*) AS n FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
            WHERE n.nspname IN ('warehouse','ops') AND c.relkind IN ('r','p','v','m','f')
            AND (has_table_privilege(current_user,c.oid,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
            OR c.relowner=(SELECT oid FROM pg_roles WHERE rolname=current_user))''').fetchone()['n']:
            raise RuntimeError('Application role has write or owner privileges')
        if conn.execute('''SELECT has_database_privilege(current_user,current_database(),'CREATE,TEMP') AS allowed''').fetchone()['allowed']:
            raise RuntimeError('Application role must not create database objects')
        if conn.execute('''SELECT count(*) AS n FROM pg_namespace WHERE nspname NOT LIKE 'pg_%'
            AND nspname<>'information_schema' AND has_schema_privilege(current_user,oid,'CREATE')''').fetchone()['n']:
            raise RuntimeError('Application role must not create schema objects')
        if not conn.execute('SELECT EXISTS(SELECT 1 FROM ops.runs) AS loaded').fetchone()['loaded']:
            raise RuntimeError('Validated warehouse publication is required')
        conn.execute('SELECT 1 FROM warehouse.fact_order LIMIT 1')


def create_public_app(frontend_dir=None, *, check_database=True, budget=None, serve_frontend=True):
    directory = Path(frontend_dir or os.getenv('FRONTEND_DIST', ROOT / 'frontend/dist'))
    budget = budget or RequestBudget()
    slots = asyncio.Semaphore(4)
    health = {'ok': False}

    @asynccontextmanager
    async def lifespan(application):
        if serve_frontend and not (directory / 'index.html').is_file():
            raise RuntimeError('Compiled frontend is required')
        if check_database:
            os.environ['PUBLIC_SERVICE'] = '1'
            config = conninfo_to_dict(os.environ['DATABASE_URL'])
            local = os.getenv('PUBLIC_ALLOW_LOCAL_DB') == '1' and config.get('host') in ('localhost', '127.0.0.1', 'db', 'host.docker.internal')
            if not local:
                os.environ['REQUIRE_DATABASE_TLS'] = '1'
            started = time.perf_counter()
            await asyncio.to_thread(verify_application_role)
            LOGGER.info('role_audit_seconds=%.3f', time.perf_counter() - started)
            health['ok'] = True
        yield

    app = FastAPI(title=analytical_app.title, version=analytical_app.version,
                  docs_url=None, redoc_url=None, openapi_url='/api/openapi.json', lifespan=lifespan)
    for route in analytical_app.routes:
        if route.path.startswith('/api/') and route.path not in ('/api/docs', '/api/openapi.json'):
            app.router.routes.append(route)
    hostname = os.getenv('RENDER_EXTERNAL_HOSTNAME') or os.getenv('VERCEL_URL', '')
    platform_hosts = [hostname, os.getenv('VERCEL_PROJECT_PRODUCTION_URL',''), os.getenv('VERCEL_BRANCH_URL','')]
    defaults = ','.join(v for v in platform_hosts if v) or 'localhost,127.0.0.1,testserver'
    hosts = [v.strip() for v in os.getenv('PUBLIC_HOSTS', defaults).split(',') if v.strip()]
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=hosts)
    app.add_middleware(GZipMiddleware, minimum_size=1000, compresslevel=5)

    @app.exception_handler(DatabaseError)
    async def database_error(request: Request, exc):
        LOGGER.warning('database_unavailable request=%s kind=%s', request.state.request_id, type(exc).__name__)
        return JSONResponse({'detail': 'Data service is temporarily unavailable.'}, status_code=503)

    @app.exception_handler(RequestValidationError)
    async def invalid_input(request: Request, exc):
        return JSONResponse({'detail': 'Check the selected filters.'}, status_code=422)

    @app.middleware('http')
    async def boundary(request: Request, call_next):
        started = time.perf_counter()
        timings = {}
        token = request_timings.set(timings)
        request.state.request_id = secrets.token_hex(8)
        request.state.csp_nonce = secrets.token_urlsafe(18)
        if hostname:
            request.scope['scheme'] = 'https'
        path = request.url.path
        if request.method not in ('GET', 'HEAD'):
            response = JSONResponse({'detail': 'This service is read-only.'}, status_code=405, headers={'Allow': 'GET, HEAD'})
        elif len(request.scope.get('query_string', b'')) > 2048 or len(path) > 512:
            response = JSONResponse({'detail': 'Request is too long.'}, status_code=414)
        elif path.startswith('/api/') and not budget.accept():
            response = JSONResponse({'detail': 'Request limit reached. Try again shortly.'}, status_code=429, headers={'Retry-After': '60'})
        else:
            try:
                if path.startswith('/api/'):
                    try:
                        await asyncio.wait_for(slots.acquire(), timeout=1)
                    except TimeoutError:
                        response = JSONResponse({'detail': 'Data service is busy. Try again shortly.'}, status_code=503, headers={'Retry-After': '2'})
                    else:
                        try:
                            response = await call_next(request)
                        finally:
                            slots.release()
                else:
                    response = await call_next(request)
            except Exception as exc:
                LOGGER.warning('request_failed request=%s kind=%s', request.state.request_id, type(exc).__name__)
                response = JSONResponse({'detail': 'Data service is temporarily unavailable.'}, status_code=503)
        csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'"
        if path == '/api/docs':
            csp = csp.replace("script-src 'self'", "script-src 'self' https://cdn.jsdelivr.net 'nonce-" + request.state.csp_nonce + "'").replace("style-src 'self'", "style-src 'self' https://cdn.jsdelivr.net")
        response.headers.update({'Content-Security-Policy': csp, 'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
            'X-Request-ID': request.state.request_id})
        if hostname:
            response.headers['Strict-Transport-Security'] = 'max-age=31536000'
        if os.getenv('VERCEL_REGION'):
            response.headers['X-MerchantIQ-Region'] = os.environ['VERCEL_REGION']
        if path.startswith('/api/') or path == '/healthz':
            response.headers['Cache-Control'] = 'no-store'
        elif path.startswith('/assets/'):
            response.headers['Cache-Control'] = 'public, max-age=31536000, immutable'
        else:
            response.headers['Cache-Control'] = 'no-cache'
        timings['app'] = time.perf_counter() - started
        if path.startswith('/api/'):
            response.headers['Server-Timing'] = ', '.join(f'{key};dur={value * 1000:.2f}' for key, value in timings.items())
        request_timings.reset(token)
        return response

    @app.get('/healthz', include_in_schema=False)
    async def readiness():
        return JSONResponse({'status': 'ok' if health['ok'] else 'unavailable'}, status_code=200 if health['ok'] else 503)

    @app.get('/api/docs', include_in_schema=False)
    async def docs(request: Request):
        page = get_swagger_ui_html(openapi_url='/api/openapi.json', title='MerchantIQ API',
                                  swagger_favicon_url='/mark.svg')
        return HTMLResponse(page.body.decode().replace('<script>', '<script nonce="' + request.state.csp_nonce + '">'))

    if serve_frontend:
        app.mount('/', StaticFiles(directory=directory, html=True, check_dir=False), name='workspace')
    return app


app = create_public_app()
