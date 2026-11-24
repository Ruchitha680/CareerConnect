FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/mobile-react-native/package.json apps/mobile-react-native/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json
COPY services/node-api/package.json services/node-api/package.json
RUN npm ci
COPY database/postgres ./database/postgres
CMD ["node", "database/postgres/setup.mjs"]
