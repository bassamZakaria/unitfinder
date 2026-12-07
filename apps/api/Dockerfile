FROM python:3.13-slim
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev
COPY app ./app

ENV UNITFINDER_DATABASE_URL=sqlite:////data/unitfinder.db
EXPOSE 8000
CMD ["sh", "-c", "mkdir -p /data && uv run --no-dev python -m app.seed && uv run --no-dev fastapi run app/main.py --port 8000"]
