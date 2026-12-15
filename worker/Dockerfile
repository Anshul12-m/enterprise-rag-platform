FROM node:22-bookworm-slim

WORKDIR /app/backend

COPY backend/package*.json ./

RUN npm ci --omit=dev

COPY backend/src ./src

WORKDIR /app

COPY worker ./worker

ENV NODE_ENV=production

CMD ["node", "worker/jobs/documentWorker.js"]