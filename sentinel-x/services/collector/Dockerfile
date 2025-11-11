FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/core/package.json ./packages/core/
COPY packages/database/package.json ./packages/database/
COPY services/collector/package.json ./services/collector/
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm --filter @sentinel-x/collector build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/services/collector/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/services/collector/package.json ./

EXPOSE 8001
CMD ["node", "dist/index.js"]
