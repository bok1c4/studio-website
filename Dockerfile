# The image Railway builds and runs (STATUS.md, "Railway"). It also runs
# anywhere else Docker does:
#   docker build -t studio-website . && docker run -p 4321:4321 -v studio-data:/app/data studio-website

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# The site's address and the names the server answers to are fixed when the site
# is built (astro.config.mjs). Railway passes a service variable to the build
# only if it is declared here.
ARG SITE_URL
ARG RAILWAY_PUBLIC_DOMAIN
# Visit statistics (.env.example). Without it the pages are built with no statistics script.
ARG ANALYTICS_TOKEN
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY server.mjs ./
# The helper scripts run inside the container (npm run pay-link, lab-link,
# sync-sources, clean-uploads, discord-commands) and import src/lib.
COPY scripts ./scripts
COPY src/lib ./src/lib
# Everything the site keeps is in /app/data: invoices, the assistant's copy of
# approved documents, lab usage, and visitors' files when R2 is not set. Mount
# a volume there. The process runs as root because Railway mounts volumes as root.
# The volume is not declared here: Railway refuses a Dockerfile that declares one.
EXPOSE 4321
CMD ["node", "server.mjs"]
