# One Dockerfile for every Compose service; APP_DIR picks the app (ADR-0004).
FROM node:26-alpine AS build
RUN npm install -g pnpm@12.15.0
WORKDIR /repo
COPY . .
RUN pnpm install --frozen-lockfile && pnpm -r build

# shortcut: runtime keeps devDependencies and the whole workspace; switch to `pnpm deploy --prod`
# per app when image size or startup time matters.
FROM build AS runtime
ENV NODE_ENV=production
ARG APP_DIR=.
WORKDIR /repo/${APP_DIR}
CMD ["node", "dist/main.js"]
