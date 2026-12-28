FROM node:24-bookworm-slim AS build
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@12.18.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/api/package.json apps/api/
COPY apps/client/package.json apps/client/
COPY packages/config/package.json packages/config/
COPY packages/contracts/package.json packages/contracts/
COPY packages/db/package.json packages/db/
COPY packages/time/package.json packages/time/
COPY packages/tsconfig/package.json packages/tsconfig/

RUN pnpm install --frozen-lockfile

COPY . .

ARG VITE_API_URL=http://localhost:3000
ENV VITE_API_URL=$VITE_API_URL

RUN pnpm exec turbo run build

FROM build AS api
EXPOSE 3000
CMD ["sh", "-c", "pnpm --filter @repo/db migrate && pnpm --filter @repo/db seed && pnpm --filter @app/api start"]

FROM build AS client
EXPOSE 5173
CMD ["pnpm", "--filter", "@app/client", "exec", "vite", "preview", "--host", "0.0.0.0", "--port", "5173"]
