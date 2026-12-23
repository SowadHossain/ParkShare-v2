FROM node:20-alpine
RUN apk add --no-cache python3 make g++ gcc
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 5000
# seed.js resets the demo accounts, admin included, to a public password. Opt in for local use only.
CMD ["sh", "-c", "if [ \"$SEED_DEMO\" = true ]; then node seed.js || exit 1; fi; exec node index.js"]
