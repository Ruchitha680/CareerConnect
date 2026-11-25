FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/mobile-react-native/package.json apps/mobile-react-native/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json
COPY services/node-api/package.json services/node-api/package.json
RUN npm ci

FROM deps AS build
COPY tsconfig.base.json ./
COPY packages/shared-types ./packages/shared-types
COPY services/node-api ./services/node-api
RUN npm run node:build

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/package.json ./package.json
COPY --from=deps /app/package-lock.json ./package-lock.json
COPY --from=build /app/packages/shared-types/package.json ./packages/shared-types/package.json
COPY --from=build /app/services/node-api/package.json ./services/node-api/package.json
COPY --from=build /app/services/node-api/dist ./services/node-api/dist
WORKDIR /app/services/node-api
RUN mkdir -p secrets uploads && chown -R node:node /app/services/node-api
USER node
EXPOSE 4000
CMD ["node", "dist/server.js"]
