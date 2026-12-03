# Build from the repo root: docker build -f apps/api/Dockerfile .

FROM oven/bun:1.4.5 AS build
WORKDIR /app

# Manifests first, so the install layer is cached until dependencies change.
COPY package.json bun.lock ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/admin-web/package.json apps/admin-web/
COPY packages/ui/package.json packages/ui/
COPY packages/config/package.json packages/config/
RUN --mount=type=cache,target=/root/.bun/install/cache \
	bun install --frozen-lockfile

COPY apps/api apps/api
WORKDIR /app/apps/api
RUN bun build --compile --minify --outfile server src/index.ts \
	&& bun build --compile --minify --outfile worker src/worker.ts

FROM gcr.io/distroless/base-debian12:nonroot
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/apps/api/server ./server
COPY --from=build /app/apps/api/worker ./worker
# Read at runtime by the migrator, relative to the working directory.
COPY --from=build /app/apps/api/drizzle ./drizzle

EXPOSE 3001
CMD ["./server"]
