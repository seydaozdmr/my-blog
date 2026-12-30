FROM --platform=$BUILDPLATFORM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1 CMS_ENABLED=1
RUN npm run build && node --experimental-strip-types scripts/cms-seed.mjs > /app/seed.json

FROM node:22-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 NODE_ENV=production CMS_ENABLED=1 PORT=3000
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/seed.json ./
COPY src/content/services ./src/content/services
USER node
CMD ["node","node_modules/next/dist/bin/next","start"]
