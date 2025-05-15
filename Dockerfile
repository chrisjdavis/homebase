# Install dependencies only when needed
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# Build the app with standalone output
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
COPY prisma ./prisma
RUN npm run build

# Seed the database
FROM node:20-alpine AS seed
WORKDIR /app
COPY --from=builder /app ./
COPY --from=builder /app/prisma ./prisma
COPY .env ./
RUN npm install tsx typescript
RUN npx tsx prisma/seed.ts

# Production image, copy only necessary files
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY .env ./
COPY github-app-key.pem ./

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code (including prisma/schema.prisma)
COPY . .

# Generate Prisma client (ensures types are available for tsc)
RUN npx prisma generate

# Diagnostic: List generated Prisma client types to verify they exist
RUN ls -l node_modules/@prisma/client && ls -l node_modules/.prisma/client

# Build TypeScript to JavaScript
RUN npx tsc

EXPOSE 3000
CMD ["node", "server.js"] 