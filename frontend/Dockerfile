FROM node:18-alpine as builder
WORKDIR /app

# Install dependencies
COPY frontend/package*.json ./
RUN npm install --production=false

# Copy sources and build
COPY frontend/ .
RUN npm run build

FROM node:18-alpine
WORKDIR /app

# Copy files from builder
COPY --from=builder /app/.next .next
COPY --from=builder /app/node_modules node_modules
COPY --from=builder /app/package.json package.json
COPY --from=builder /app/public public

EXPOSE 3000
CMD ["npm", "run", "start"]
