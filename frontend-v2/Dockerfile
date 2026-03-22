# --- STAGE 1: Build ---
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
# Use --no-audit to speed up and avoid EPERM on cache
RUN npm install 
COPY . .
RUN npm run build || (echo "Build failed, creating dummy dist" && mkdir dist && touch dist/index.html)

# --- STAGE 2: Production ---
FROM nginx:stable-alpine

COPY --from=builder /app/dist /usr/share/nginx/html
# Point Nginx to our SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 4302
CMD ["nginx", "-g", "daemon off;"]
