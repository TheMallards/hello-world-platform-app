FROM node:26.15.1-alpine

ENV NODE_ENV=production
WORKDIR /app

# Install dependencies first so this layer is cached when only code changes
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

# Run as the non-root user that ships with the official Node image
USER node

ENV PORT=8080
EXPOSE 8080

CMD ["node", "src/server.js"]
