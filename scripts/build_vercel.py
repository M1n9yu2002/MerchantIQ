"""Compile the existing React workspace for FastAPI's static CDN promotion."""
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
subprocess.run(['npm', 'ci', '--no-audit', '--no-fund'], cwd=root/'frontend', check=True)
subprocess.run(['npm', 'run', 'build'], cwd=root/'frontend', check=True)
