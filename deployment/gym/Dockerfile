FROM node:22-bookworm-slim AS node-runtime
FROM node-runtime AS web-build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install --global npm@11.16.0 && npm ci
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build npx prisma generate
COPY src ./src
COPY public ./public
COPY tsconfig.json next.config.ts postcss.config.mjs ./
COPY scripts/build-gym-web.mjs ./scripts/build-gym-web.mjs
ENV GYM_PUBLIC_MODE=true NEXT_TELEMETRY_DISABLED=1
RUN node scripts/build-gym-web.mjs

FROM ghcr.io/astral-sh/uv:0.11.32 AS uv-runtime
FROM python:3.12-slim-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends libstdc++6 ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=node-runtime /usr/local/bin/node /usr/local/bin/node
COPY --from=uv-runtime /uv /usr/local/bin/uv
ENV UV_PYTHON_DOWNLOADS=never UV_LINK_MODE=copy PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 NODE_ENV=production GYM_PUBLIC_MODE=true NEXT_TELEMETRY_DISABLED=1
WORKDIR /opt/gym
COPY apps/gym-tracker/pyproject.toml apps/gym-tracker/uv.lock apps/gym-tracker/README.md ./
COPY apps/gym-tracker/src ./src
RUN uv sync --locked --no-dev --no-editable && uv cache clean
COPY apps/gym-tracker/alembic.ini ./
COPY apps/gym-tracker/migrations ./migrations
WORKDIR /app
COPY --from=web-build /app/.next/standalone ./
COPY --from=web-build /app/.next/static ./.next/static
COPY --from=web-build /app/public ./public
COPY deployment/gym/start.mjs ./start.mjs
COPY deployment/gym/runtime-config.mjs ./runtime-config.mjs
RUN groupadd --system gym && useradd --system --gid gym gym && mkdir -p /app/.next/cache && chown gym:gym /app/.next/cache
USER gym
EXPOSE 3000
CMD ["node", "/app/start.mjs"]
