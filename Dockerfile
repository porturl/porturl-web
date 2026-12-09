# =================================================================
# Stage 1: Build the React application
# =================================================================
FROM node:26-alpine@sha256:86e5f875d14818ce8131f24a3e8936c20694140045b8f03b645e60534852424e AS builder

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
FROM nginx:1.31.10-alpine@sha256:7fc0fb4af7bf006aeb31aea88069976060f8f0a0a86b667126742cc17f4e31ae

RUN apk add --no-cache gettext
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Vite builds to 'dist' directory
COPY --from=builder /app/dist /usr/share/nginx/html

COPY entrypoint.sh /docker-entrypoint.d/20-envsubst.sh
RUN chmod +x /docker-entrypoint.d/20-envsubst.sh
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
