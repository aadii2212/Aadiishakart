# Stage 1: build the React app
FROM node:24-slim AS frontend
WORKDIR /app/frontend
COPY frontend/vite-project/package*.json ./
RUN npm install
COPY frontend/vite-project/ ./
RUN npm run build

# Stage 2: run the backend
FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY backend/ ./backend/
COPY --from=frontend /app/frontend/dist ./frontend/dist
ENV NODE_ENV=production
EXPOSE 5000
CMD ["node", "backend/server.js"]