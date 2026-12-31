FROM node:22-slim AS bangun
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=bangun /app ./
USER node
EXPOSE 3000
CMD ["npm", "start"]
