FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package*.json ./
RUN npm install

COPY . .

RUN npx prisma generate --schema=prisma/schema.prisma

# Diagnostic: Ensure index.d.ts exists
RUN ls -l node_modules/@prisma/client/index.d.ts

RUN npx tsc
RUN npx next build

EXPOSE 3000
ENTRYPOINT []
CMD ["npx", "next", "start"] 