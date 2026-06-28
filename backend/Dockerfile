FROM node:20-alpine

WORKDIR /usr/src/app

# Copia apenas o package.json primeiro para aproveitar cache de camadas do Docker
COPY package.json ./
RUN npm install --production

# Copia o restante do codigo da aplicacao
COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
