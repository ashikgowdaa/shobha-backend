FROM node:18


WORKDIR /app

COPY ./src ./src
COPY package*.json ./

COPY ./frontend/dist ./frontend/dist

COPY .env .env

RUN npm install

EXPOSE 8005

CMD ["node", "src/server.js"]