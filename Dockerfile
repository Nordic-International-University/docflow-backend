# Debian slim (not alpine): argon2/bcrypt/sharp ship glibc prebuilds.
FROM node:22-slim AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# prisma.config.ts requires DATABASE_URL to be set; generate never connects.
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
RUN npx prisma generate --config prisma/prisma.config.ts
# npm run build is skipped: its prebuild hook runs eslint --fix, which doesn't
# belong in an image build. Same output: tsc + tsc-alias.
RUN npx tsc && npx tsc-alias --project tsconfig.build.json

FROM base AS production
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=build /app/dist ./dist
COPY prisma ./prisma
EXPOSE 5072
CMD ["node", "dist/main.js"]
