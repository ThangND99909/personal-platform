FROM node:22-slim AS base
WORKDIR /app
ENV STRAPI_TELEMETRY_DISABLED=true

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS dev
COPY . .
EXPOSE 1337
# Polling is needed because file events do not cross a Windows or macOS bind mount.
CMD ["npm", "run", "develop", "--", "--polling", "--no-open"]

FROM deps AS build
COPY . .
RUN npm run build && npm prune --omit=dev

FROM base AS prod
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app ./
USER node
EXPOSE 1337
CMD ["npm", "run", "start"]
