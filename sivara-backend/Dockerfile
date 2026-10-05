# ============================================================
# 🚀 Sivara Backend (NestJS) - Production Dockerfile
# ============================================================

# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
RUN npm prune --production

# Stage 2: Production Runtime
FROM node:22-alpine AS production
RUN apk add --no-cache dumb-init wget tzdata
ENV NODE_ENV=production
ENV TZ=Asia/Makassar
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/src/database ./src/database
COPY --from=builder /app/src/scripts ./src/scripts
COPY --from=builder /app/tsconfig*.json ./
COPY entrypoint.sh ./entrypoint.sh

# Create directory for local uploads fallback and set permissions
RUN mkdir -p /app/uploads && chmod +x /app/entrypoint.sh && chown -R node:node /app

EXPOSE 3001
USER node
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 CMD wget -qO- http://localhost:3001/api/health || exit 1
CMD ["dumb-init", "sh", "entrypoint.sh"]
