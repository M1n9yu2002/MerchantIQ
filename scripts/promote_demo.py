"""Advance the dedicated Render branch only to a published, CI-verified release.

No provider secrets, ETL operations, database migrations or force pushes are used.
"""
import json
import os
import re
import subprocess
from urllib.parse import quote

tag = os.environ['RELEASE_TAG']
if not re.fullmatch(r'v\d+\.\d+\.\d+', tag):
    raise SystemExit('Use an exact version tag')
repo = os.environ['GH_REPO']
release = json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/releases/tags/{quote(tag)}']))
if release['draft'] or not release.get('published_at'):
    raise SystemExit('A published release is required')
commit = subprocess.check_output(['git','rev-parse',tag+'^{commit}'],text=True).strip()
subprocess.run(['git','fetch','origin','main'],check=True)
subprocess.run(['git','merge-base','--is-ancestor',commit,'origin/main'],check=True)
runs = json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/actions/workflows/ci.yml/runs?head_sha={commit}&status=success']))
if not any(r['head_sha']==commit and r['conclusion']=='success' for r in runs['workflow_runs']):
    raise SystemExit('Successful verification CI for the exact release commit is required')
subprocess.run(['git','push','origin',commit+':refs/heads/production'],check=True)
print('Approved release promoted to the Render production branch: '+tag)
