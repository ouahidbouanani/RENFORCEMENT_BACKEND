# Formulaire entreprise + Dashboard admin + Export PDF (React + NestJS + MySQL)

## Fonctionnalites
- Formulaire en ligne (React)
- Validations (front + back)
- Checkboxes:
  - Acceptation confidentialite (obligatoire)
  - Acceptation conditions (obligatoire)
  - Newsletter (optionnel)
- Dashboard admin (React): tableau + recherche + pagination + detail
- Generation PDF (NestJS + Puppeteer)
- Auth admin JWT (login)
- Base de donnees MySQL (Prisma)

---

## Demarrage rapide (local)

### 1) MySQL
Option A (Docker):
```bash
cd form-admin-pdf
docker compose up -d
```

Option B: MySQL deja installe -> cree une DB `form_admin_pdf`.

### 2) Backend
```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npx prisma db push
npm run start:dev
```
API: http://localhost:3001

Creation du premier utilisateur:
- Ouvre http://localhost:5173/admin/register
- Cree ton compte (prenom/nom/email/mot de passe)

### 3) Frontend
```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev
```
App: http://localhost:5173

---

## Endpoints (backend)
- POST `/auth/login` -> { access_token }
- POST `/public/submit` -> submit formulaire
- GET `/admin/submissions` -> liste (JWT)
- GET `/admin/submissions/:id` -> detail (JWT)
- GET `/admin/submissions/:id/pdf` -> PDF (JWT)

---

## Notes
- La recherche dans MySQL depend de la collation (souvent insensible a la casse par defaut).
- Puppeteer peut demander des dependances systeme selon ton OS. Sous Linux serveur, utilise souvent des packages Chromium.
- Prisma: si `prisma migrate dev` te demande un reset (drift), `prisma db push` reste le chemin le plus simple en local.
