# Build from the monorepo root. Only the workspace and its shared packages
# enter this image; marketing, Admin and Learn are not deployment inputs.
FROM node:22-alpine AS builder
RUN corepack enable && corepack prepare pnpm@10.18.3 --activate
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY scripts/enforce-pnpm.mjs ./scripts/enforce-pnpm.mjs
COPY apps/workspace ./apps/workspace
COPY packages ./packages
RUN pnpm install --frozen-lockfile --filter @cyrenza/workspace...
RUN pnpm --filter @cyrenza/workspace build

# Next's traced server includes its runtime dependencies. No package manager,
# source checkout, development secret file or invented Express server is needed.
FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=8080
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /app/apps/workspace/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/workspace/.next/static ./apps/workspace/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/workspace/public ./apps/workspace/public
USER nextjs
EXPOSE 8080
# Process/static-asset liveness only; this does not assert backend or identity readiness.
HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:'+process.env.PORT+'/cyrenza-favicon.svg',r=>{r.resume();process.exit(r.statusCode===200?0:1)}).on('error',()=>process.exit(1))"
CMD ["node", "apps/workspace/server.js"]
