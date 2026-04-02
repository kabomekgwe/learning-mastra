# ============================================
# Chapter 29: Deployment - Docker and CI/CD
# ============================================
#
# Multi-stage Dockerfile for the Social Media AI Agency SaaS.
# Stage 1: Install dependencies
# Stage 2: Build Next.js
# Stage 3: Production runtime (minimal image)

# Stage 1: Dependencies
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Stage 2: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3: Production
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy built assets
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
