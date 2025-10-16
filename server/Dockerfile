FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci || npm i --no-audit --no-fund
COPY . .
EXPOSE 3001
CMD ["sh", "-lc", "node src/wait-db.js && npm run init && npm run seed && npm run start"]
