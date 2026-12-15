FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm install

# Install nodemon for hot reload
RUN npm install -g nodemon

COPY . .

EXPOSE 5000

CMD ["nodemon", "src/app.js"]