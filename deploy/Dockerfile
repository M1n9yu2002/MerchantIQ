FROM node:24-alpine AS frontend
WORKDIR /build
COPY frontend/package.json frontend/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund --maxsockets=4 --fetch-retries=2
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim AS demo
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORT=10000
COPY deploy/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt && useradd --uid 10001 --create-home application
COPY backend/app.py backend/db.py backend/experience.py backend/metrics.py backend/public.py ./backend/
COPY docs/*.md ./docs/
COPY --from=frontend /build/dist ./frontend/dist/
USER application
EXPOSE 10000
CMD ["sh", "-c", "exec uvicorn backend.public:app --host 0.0.0.0 --port ${PORT:-10000} --workers 1 --no-proxy-headers --no-access-log"]
