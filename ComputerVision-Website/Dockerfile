# ── Stage 1: Build ───────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first (layer cached unless package.json changes)
COPY package*.json ./
RUN npm ci --legacy-peer-deps

# Copy source and build for Docker configuration
COPY . .
RUN npx ng build --configuration docker

# ── Stage 2: Serve ───────────────────────────────────────────────────────────
FROM nginx:1.27-alpine

# Copy compiled Angular app
COPY --from=builder /app/dist/computer-vision-website/browser /usr/share/nginx/html

# Template procesado en runtime con envsubst (mecanismo built-in de nginx:alpine)
# API_GATEWAY_URL se inyecta como env var al crear el contenedor
COPY nginx.template.conf /etc/nginx/templates/default.conf.template
ENV NGINX_ENVSUBST_TEMPLATE_VARS=API_GATEWAY_URL

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD wget -qO- http://localhost/index.html | grep -q "<app-root>" || exit 1
