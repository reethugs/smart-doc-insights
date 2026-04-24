# Stage 1 - Build React frontend
FROM node:18-alpine AS frontend-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2 - Setup Node.js backend
FROM node:18-alpine AS backend
WORKDIR /app
COPY server/package*.json ./
RUN npm install
COPY server/ ./

# Stage 3 - Final image with nginx + node
FROM node:18-alpine
RUN apk add --no-cache nginx

# Copy backend
WORKDIR /app
COPY --from=backend /app ./
COPY --from=backend /app/node_modules ./node_modules

# Copy frontend build to nginx
COPY --from=frontend-build /app/client/dist /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Create uploads folder
RUN mkdir -p /app/uploads

EXPOSE 7860

# Start script
COPY start.sh ./
RUN chmod +x start.sh
CMD ["./start.sh"]