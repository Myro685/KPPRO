# --- 1. fáze: instalace závislostí a sestavení aplikace ---
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# --- 2. fáze: běhové prostředí ---
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.ts ./next.config.ts
COPY --from=build /app/drizzle ./drizzle
COPY --from=build /app/scripts ./scripts
COPY --from=build /app/lib ./lib
COPY --from=build /app/tsconfig.json ./tsconfig.json
EXPOSE 3000
# Při startu se nejdřív provedou migrace a naplní se testovací data (jen do prázdné databáze),
# teprve potom se spustí webový server.
CMD ["npm", "run", "start:docker"]
