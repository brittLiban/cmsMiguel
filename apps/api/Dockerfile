FROM node:24-alpine AS base
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY packages/types/package.json packages/types/package.json
RUN npm ci

FROM base AS build
COPY . .
RUN npm run prisma:generate --workspace @book-platform/api
RUN npm run build --workspace @book-platform/api

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/apps/api/scripts ./apps/api/scripts
COPY --from=build /app/packages/types ./packages/types
RUN chmod +x apps/api/scripts/start.sh
EXPOSE 4000
CMD ["sh", "apps/api/scripts/start.sh"]
