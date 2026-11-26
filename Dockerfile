# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
RUN npm install -g pnpm@12.18.0 && npm cache clean --force

# ---- client: build the Vite SPA ----
FROM base AS client-build
WORKDIR /app/client
COPY client/package.json client/pnpm-lock.yaml client/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY client/ ./
# Same origin in the container, so the API is just /api.
ARG VITE_BASE_URL=/api
ENV VITE_BASE_URL=$VITE_BASE_URL
RUN pnpm build

# ---- server: compile NestJS (also runs migrations via the migrate service) ----
FROM base AS server-build
WORKDIR /app/server
COPY server/package.json server/pnpm-lock.yaml server/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY server/ ./
RUN pnpm build

# ---- runtime: NestJS API + built client ----
FROM base AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    CLIENT_DIST=./public
COPY server/package.json server/pnpm-lock.yaml server/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY --from=server-build /app/server/dist ./dist
COPY --from=client-build /app/client/dist ./public
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
