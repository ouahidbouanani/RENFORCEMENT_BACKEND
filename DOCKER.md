# Docker Setup Guide

## Installation Docker

1. **Télécharger Docker Desktop** : https://www.docker.com/products/docker-desktop
2. **Installer et lancer Docker Desktop**

## Utilisation

### Lancer tout le projet (backend + frontend + BD MySQL)

```bash
docker-compose up
```

**Sortie attendue :**
```
form-admin-db is healthy ✓
form-admin-backend started on port 3001 ✓
form-admin-frontend started on port 5173 ✓
```

### Accéder aux services

- **Frontend** : http://localhost:5173
- **Backend API** : http://localhost:3001
- **Base de données MySQL** : localhost:3306

### Arrêter les services

```bash
docker-compose down
```

### Arrêter et supprimer les volumes (réinitialiser la BD)

```bash
docker-compose down -v
```

### Voir les logs

```bash
# Tous les services
docker-compose logs -f

# Un service spécifique
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### Rebuild les images

```bash
docker-compose build
```

## Architecture

```
form-admin-pdf/
├── docker-compose.yml     ← Orchestre les 3 services
├── backend/
│   ├── Dockerfile         ← Image NestJS
│   └── ...
├── frontend/
│   ├── Dockerfile         ← Image React Vite
│   └── ...
└── .gitignore
```

## Services

### MySQL (db)
- Image: mysql:8.0
- Port: 3306
- Root Password: root123456
- User: admin
- Password: admin123456
- Database: form_admin_pdf

### Backend (NestJS)
- Port: 3001
- Reload: Hot reload activé (src/)
- DATABASE_URL: mysql://admin:admin123456@db:3306/form_admin_pdf

### Frontend (React)
- Port: 5173
- Reload: Hot reload activé (src/)
- API URL: http://localhost:3001

## Notes

- Les volumes font du **hot reload** (modification = rechargement automatique)
- La BD persiste via `mysql_data` volume
- `depends_on` assure que backend attend la BD
- `healthcheck` sur DB pour éviter les race conditions

## Troubleshooting

**Port déjà utilisé ?**
```bash
# Changer dans docker-compose.yml
ports:
  - "3002:3001"  # Backend sur 3002 au lieu de 3001
  - "3307:3306"  # MySQL sur 3307 au lieu de 3306
```

**Reconstruire tout**
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

**Vérifier la connexion DB**
```bash
docker-compose exec db mysql -u admin -padmin123456 -e "SELECT DATABASE();"
```
