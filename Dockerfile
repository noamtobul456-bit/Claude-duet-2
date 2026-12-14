FROM node:22-alpine AS base
WORKDIR /workspace
RUN corepack enable
COPY package.json pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps ./apps
COPY packages ./packages
RUN pnpm install --no-frozen-lockfile
RUN pnpm --filter @duet/api build
ENV NODE_ENV=production
EXPOSE 4100
CMD ["pnpm", "--filter", "@duet/api", "start"]
