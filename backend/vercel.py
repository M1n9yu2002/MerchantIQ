"""Supported FastAPI entrypoint with explicit public frontend CDN promotion."""
from starlette.staticfiles import StaticFiles
from backend.public import create_public_app

app = create_public_app(serve_frontend=False)
app.mount('/', StaticFiles(directory='frontend/dist', html=True, check_dir=False), name='workspace')
