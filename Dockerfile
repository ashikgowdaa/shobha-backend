FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY ./src ./src
COPY ./frontend/dist ./frontend/dist
COPY .env .env

EXPOSE 8005
CMD ["node", "src/server.js"]   
