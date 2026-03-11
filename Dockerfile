FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src

RUN npx tsc
RUN npm prune --omit=dev

EXPOSE 9101

CMD ["node", "dist/index.js"]
