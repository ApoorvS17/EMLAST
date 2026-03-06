FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN node --import tsx/esm --no-warnings script/build.ts

EXPOSE 3000

CMD ["npm", "start"]
