FROM node:20-alpine

WORKDIR /app

# Copier les fichiers package
COPY package*.json ./

# Installer les dépendances
RUN npm install --legacy-peer-deps

# Copier le code source
COPY . .

# Exposer le port
EXPOSE 5173

# Commande par défaut (Vite écoute sur 0.0.0.0 pour Docker)
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
