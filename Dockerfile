FROM node:20-alpine AS base

RUN apk add --no-cache python3 make g++

WORKDIR /app

COPY package*.json ./

FROM base AS development

RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]

FROM base AS builder

RUN npm ci

COPY . .

RUN npm run build


FROM node:20-alpine AS production

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

# Install TypeScript runtime required by Knex CLI to parse knexfile.ts and TS migrations
RUN npm install ts-node typescript

COPY --from=builder /app/dist ./dist

# Copy knexfile and TypeScript migrations required for npm run migrate:latest
COPY knexfile.ts ./
COPY --from=builder /app/dist/migrations ./migrations
RUN mkdir -p /app/logs && chown -R node:node /app

USER node

EXPOSE 3000

CMD ["node", "dist/server.js"]
