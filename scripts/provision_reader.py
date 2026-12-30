"""Provision only a dedicated non-admin API role using the local deployment secret file.

Run locally after ingestion; no password is printed or sent to an API client.
"""
import argparse
import json
import os
from pathlib import Path
import secrets
from urllib.parse import urlsplit, urlunsplit, quote
import certifi
import psycopg
from psycopg import sql

parser = argparse.ArgumentParser()
parser.add_argument('--secrets-file', default='data/deployment/secrets.json')
parser.add_argument('--role', choices=['merchantiq_reader', 'merchantiq_preview'], default='merchantiq_reader')
args = parser.parse_args()
role = args.role
prefix = 'reader' if role == 'merchantiq_reader' else 'preview'
path = Path(args.secrets_file)
credentials = json.loads(path.read_text())
password = credentials.get(prefix + '_password') or secrets.token_hex(24)
if os.getenv('GITHUB_ACTIONS') == 'true':
    print('::add-mask::' + password)
host = urlsplit(credentials['owner_url']).hostname
local_ci = os.getenv('CI') == 'true' and host in ('localhost','127.0.0.1')
ssl = {} if local_ci else dict(sslmode='verify-full', sslrootcert=certifi.where())
with psycopg.connect(credentials['owner_url'], **ssl) as conn:
    existing = conn.execute("SELECT 1 FROM pg_roles WHERE rolname=%s", (role,)).fetchone()
    if not existing:
        conn.execute(sql.SQL('CREATE ROLE {} LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 5').format(sql.Identifier(role)))
    conn.execute(sql.SQL('ALTER ROLE {} PASSWORD {}').format(sql.Identifier(role), sql.Literal(password)))
    database = conn.execute('SELECT current_database()').fetchone()[0]
    conn.execute(sql.SQL('REVOKE ALL ON DATABASE {} FROM PUBLIC').format(sql.Identifier(database)))
    conn.execute(sql.SQL('GRANT CONNECT ON DATABASE {} TO {}').format(sql.Identifier(database), sql.Identifier(role)))
    conn.execute('REVOKE CREATE ON SCHEMA public FROM PUBLIC')
    conn.execute(f'REVOKE ALL ON SCHEMA raw FROM PUBLIC, {role}')
    conn.execute(f'REVOKE ALL ON ALL TABLES IN SCHEMA raw FROM PUBLIC, {role}')
    conn.execute(f'GRANT USAGE ON SCHEMA warehouse, ops TO {role}')
    conn.execute(f'REVOKE ALL ON ALL TABLES IN SCHEMA warehouse, ops FROM {role}')
    conn.execute(f'GRANT SELECT ON ALL TABLES IN SCHEMA warehouse, ops TO {role}')
    conn.execute(f"ALTER ROLE {role} SET default_transaction_read_only = on")
    conn.execute(f"ALTER ROLE {role} SET statement_timeout = '15s'")
    conn.execute(f"ALTER ROLE {role} SET lock_timeout = '5s'")
    conn.execute(f"ALTER ROLE {role} SET idle_in_transaction_session_timeout = '30s'")
    conn.execute(f"ALTER ROLE {role} SET search_path = pg_catalog, warehouse, ops")
url = urlsplit(credentials['owner_url'])
credentials.update({prefix + '_password': password, prefix + '_url': urlunsplit((url.scheme,
    role + ':' + quote(password, safe='') + '@' + url.netloc.split('@',1)[1],url.path,url.query,url.fragment))})
fd = os.open(path, os.O_WRONLY|os.O_TRUNC, 0o600)
os.write(fd, (json.dumps(credentials) + '\n').encode())
os.close(fd)
print('Dedicated read-only application role provisioned; credential retained locally with mode 0600.')
