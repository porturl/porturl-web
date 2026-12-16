# =================================================================
# Stage 1: Build the React application
# =================================================================
FROM node:26-alpine@sha256:df75aada7d777a1df91caffb68473c444bd6c9704280d878e6d66b4f638a58d3 AS builder

# Java runtime required by @openapitools/openapi-generator-cli during build
RUN apk add --no-cache openjdk21-jre-headless

# Set a default value for the project name
ARG PROJECT_NAME=porturl-web
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Build the application
RUN npm run build

# =================================================================
# Stage 2: Serve the application from an Nginx server
# =================================================================
FROM nginx:1.31.11-alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8

RUN apk add --no-cache gettext
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Vite builds to 'dist' directory
COPY --from=builder /app/dist /usr/share/nginx/html

COPY entrypoint.sh /docker-entrypoint.d/20-envsubst.sh
RUN chmod +x /docker-entrypoint.d/20-envsubst.sh
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
