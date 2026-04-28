FROM node:20-alpine AS build
WORKDIR /app

ARG PUBLIC_PATH=/weekly
ENV NODE_ENV=production \
    PUBLIC_PATH=${PUBLIC_PATH}

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.29-alpine
WORKDIR /usr/share/nginx/html

RUN apk add --no-cache apache2-utils

COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY docker-entrypoint.sh /docker-entrypoint.sh
COPY --from=build /app/build ./

EXPOSE 80

RUN chmod +x /docker-entrypoint.sh

ENTRYPOINT ["/docker-entrypoint.sh"]
