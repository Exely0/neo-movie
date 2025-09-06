FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma
RUN npm install
# Do not run prisma db push at build time because DATABASE_URL may not be available.
RUN npm run prisma:generate

FROM base AS dev
COPY . .
EXPOSE 3000
COPY ./scripts/create-db-and-start.sh /usr/local/bin/create-db-and-start.sh
RUN chmod +x /usr/local/bin/create-db-and-start.sh
CMD ["/usr/local/bin/create-db-and-start.sh", "dev"]

FROM base AS builder
COPY . .
RUN npm run build

FROM builder AS prod
EXPOSE 3000
COPY ./scripts/create-db-and-start.sh /usr/local/bin/create-db-and-start.sh
RUN chmod +x /usr/local/bin/create-db-and-start.sh
CMD ["/usr/local/bin/create-db-and-start.sh", "start"]
