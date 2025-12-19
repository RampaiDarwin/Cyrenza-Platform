# Multi-stage build for Cyrenza Marketing App
FROM node:20-alpine AS base

# Install pnpm
RUN corepack enable && corepack prepare pnpm@10.18.3 --activate

# Set working directory
WORKDIR /app

# Copy workspace configuration
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./

# ============================================
# Dependencies stage
# ============================================
FROM base AS dependencies

# Copy all package.json files
COPY apps/marketing/package.json ./apps/marketing/
COPY packages/*/package.json ./packages/

# Install dependencies
RUN pnpm install --frozen-lockfile

# ============================================
# Builder stage
# ============================================
FROM base AS builder

# Copy dependencies from previous stage
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/apps ./apps
COPY --from=dependencies /app/packages ./packages

# Copy source code
COPY apps/marketing ./apps/marketing
COPY packages ./packages
COPY turbo.json ./

# Build the marketing app
RUN pnpm run build:marketing

# ============================================
# Production stage
# ============================================
FROM node:20-alpine AS production

# Install pnpm
RUN corepack enable && corepack prepare pnpm@10.18.3 --activate

WORKDIR /app

# Copy package files
COPY --from=builder /app/package.json ./
COPY --from=builder /app/pnpm-workspace.yaml ./
COPY --from=builder /app/pnpm-lock.yaml ./
COPY --from=builder /app/apps/marketing/package.json ./apps/marketing/

# Install production dependencies only
RUN pnpm install --prod --frozen-lockfile

# Copy built application
COPY --from=builder /app/apps/marketing/dist ./apps/marketing/dist

# Create a simple server for serving static files
RUN echo 'import express from "express";\n\
import path from "path";\n\
import { fileURLToPath } from "url";\n\
\n\
const __filename = fileURLToPath(import.meta.url);\n\
const __dirname = path.dirname(__filename);\n\
\n\
const app = express();\n\
const PORT = process.env.PORT || 8080;\n\
\n\
app.use(express.static(path.join(__dirname, "apps/marketing/dist")));\n\
\n\
app.get("/health", (req, res) => {\n\
  res.status(200).json({ status: "healthy" });\n\
});\n\
\n\
app.get("*", (req, res) => {\n\
  res.sendFile(path.join(__dirname, "apps/marketing/dist/index.html"));\n\
});\n\
\n\
app.listen(PORT, () => {\n\
  console.log(`Marketing app listening on port ${PORT}`);\n\
});' > server.js

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 && \
    chown -R nextjs:nodejs /app

USER nextjs

# Expose port
EXPOSE 8080

# Set production environment
ENV NODE_ENV=production

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:'+process.env.PORT+'/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the server
CMD ["node", "server.js"]
