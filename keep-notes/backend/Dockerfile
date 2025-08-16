FROM node:18-alpine

RUN apk add --no-cache curl

WORKDIR /app

COPY package*.json ./

RUN npm install --only=production

COPY . .

USER node

EXPOSE 3001

CMD ["npm", "start"]