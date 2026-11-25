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
COPY apps/web ./apps/web
ARG VITE_API_URL=http://localhost:4000
ARG VITE_JAVA_URL=http://localhost:8081
ENV VITE_API_URL=$VITE_API_URL VITE_JAVA_URL=$VITE_JAVA_URL
RUN npm run web:build

FROM nginx:1.27-alpine AS runtime
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
