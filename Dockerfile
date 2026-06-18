# Debian "slim" (bookworm) ships glibc + OpenSSL 3, which Prisma supports far
# more reliably than Alpine/musl. OpenSSL is installed explicitly so the Prisma
# query engine and schema (migration) engine can detect libssl.

FROM node:22-slim AS deps
WORKDIR /app
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json* ./
RUN npm install

FROM node:22-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
# Linux node_modules from the deps stage. The .dockerignore prevents the host's
# (macOS) node_modules from clobbering these in the COPY below.
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# `npm run build` runs `prisma generate && next build`, producing the Linux
# (debian-openssl-3.0.x) engine into node_modules/.prisma/client.
RUN npm run build

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
EXPOSE 3000
# Apply pending migrations against the mounted SQLite volume, then start Next.
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start"]
