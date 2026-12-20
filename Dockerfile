# Builder
FROM node:22-alpine AS builder

# Install pnpm v10
RUN npm install -g pnpm@10

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Copy all code
COPY . .

# build-time vite variables
ARG VITE_API_URL=/api
ARG VITE_TILE_LAYER_MAP_URL=""
ARG VITE_ATTRIBUTION_MAP=""
ARG VITE_MIDTRANS_CLIENT_KEY=""
ARG VITE_VAPID_PUBLIC_KEY=""
ARG VITE_PUSHER_KEY=""
ARG VITE_PUSHER_CLUSTER=""

RUN pnpm run build

# Runner
FROM nginx:1.31-alpine AS runner

# Remove nginx default config, change with nginx.conf
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/build/client /usr/share/nginx/html

EXPOSE 80

# healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1/ > /dev/null || exit 1

CMD [ "nginx", "-g", "daemon off;" ]
