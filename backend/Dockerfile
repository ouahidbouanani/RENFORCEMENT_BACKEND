FROM node:20-alpine

WORKDIR /app

# Installer TOUTES les dépendances nécessaires
# - python3, make, g++: pour compiler les modules natifs (bcrypt, etc)
# - openssl, openssl-dev: pour Prisma et modules natifs qui utilisent SSL
# - libc6-compat: compatibilité glibc pour Linux Alpine
RUN apk add --no-cache python3 make g++ openssl openssl-dev libc6-compat

# Copier les fichiers package
COPY package*.json ./

# Installer les dépendances npm
RUN npm install --legacy-peer-deps

# Recompiler les modules natifs pour Linux Alpine
RUN npm rebuild

# Copier tout le code source APRES npm install (pour éviter les volumes qui mount Windows node_modules)
COPY . .

# Générer Prisma Client
RUN npx prisma generate

# Exposer le port
EXPOSE 3001

# Lancer le serveur en mode développement
CMD ["npm", "run", "start:dev"]# Commande par défaut
CMD ["npm", "run", "start:dev"]
