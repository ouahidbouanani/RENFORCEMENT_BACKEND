# Notifications temps réel (nouvelles demandes) — plan par tâches

Objectif : mettre en place un système de notifications **temps réel** côté admin quand une **nouvelle demande** est créée via `POST /public/submit`.

Ce document est volontairement découpé en **tâches courtes**. On valide une tâche (ça marche + on comprend) avant de passer à la suivante.

---

## Périmètre (MVP)

- Événement : **une demande vient d’être créée** (après écriture en base via Prisma).
- Cibles : **admins connectés** au dashboard.
- UX minimale : afficher une **notification (toast)** “Nouvelle demande reçue” + éventuellement déclencher un **rafraîchissement** de la liste.
- Pas de stockage “notifications lues/non-lues” dans ce MVP (on peut l’ajouter plus tard si besoin).

---

## Choix technique recommandé (simple + standard NestJS)

### Option A — WebSockets (Socket.IO) ✅ (recommandé)
- NestJS a un support natif via `@WebSocketGateway()`.
- Bidirectionnel (utile si plus tard on veut “marquer comme vue”, “ping”, etc.).
- Très courant pour des notifs temps réel.

### Option B — SSE (Server-Sent Events)
- Plus simple côté serveur (flux HTTP) mais un peu moins “standard” côté auth/infra selon les setups.

Dans ce projet, je recommande **Option A (Socket.IO)**.

---

## Vue d’ensemble (architecture)

1. Le frontend public envoie le formulaire → backend : `POST /public/submit`.
2. Le backend crée l’entité en base (Prisma).
3. Le backend **émet un événement** “submission.created” via une gateway WebSocket.
4. Les admins connectés en WebSocket reçoivent l’événement.
5. Le frontend admin affiche un toast et peut rafraîchir la liste.

---

## Tâches (à faire une par une)

### Tâche 0 — Clarifier exactement l’UX (5–10 min)
**Objectif** : figer ce qu’on veut montrer aux admins.

**Décisions (MVP)**
- Emplacement : **partout dans l’espace admin** (connexion WS dans `AdminLayout`).
- Contenu toast : **REQ-XXX + demandeur + département** (on pourra ajouter urgence ensuite si utile).
- Refresh : **oui, mais seulement si on est sur la page liste** `/admin/submissions` (sinon toast uniquement).

**Questions à trancher (MVP)**
- Le toast doit-il apparaître **uniquement** sur `/admin/submissions` ou sur tout l’espace admin ?
- On affiche quoi ?
  - Texte simple : “Nouvelle demande reçue”
  - ou + détails : `REQ-XYZ`, demandeur, département, urgence
- On fait quoi au clic ?
  - rien (MVP)
  - ou “Voir” → naviguer vers `/admin/submissions/:id`
- Au moment où l’événement arrive, on fait un refresh automatique ?
  - oui : on rappelle `GET /admin/submissions`
  - non : toast uniquement

**Definition of Done (DoD)**
- On a décidé : contenu du toast, emplacement, et refresh oui/non.

---

### Tâche 1 — Installer les dépendances WebSocket
**Objectif** : avoir Socket.IO prêt côté backend et côté frontend.

**Backend (NestJS)**
- Installer : `@nestjs/websockets`, `@nestjs/platform-socket.io`, `socket.io`.

**Frontend (React)**
- Installer : `socket.io-client`.

**DoD**
- `npm install` OK côté backend et frontend.

---

### Tâche 2 — Créer la gateway WebSocket (backend)
**Objectif** : exposer un endpoint WebSocket (ex: namespace `/admin-notifs`).

**Ce qu’on code**
- Une gateway NestJS :
  - gère `connection` / `disconnect`
  - configure le CORS (même origine que `FRONTEND_URL`)
  - prévoit un mécanisme d’auth (Tâche 3)

**Fichiers typiques**
- `backend/src/realtime/realtime.module.ts`
- `backend/src/realtime/admin-notifs.gateway.ts`

**DoD**
- Le serveur démarre et la gateway écoute (même sans auth pour l’instant).

---

### Tâche 3 — Authentifier les connexions WebSocket (JWT + permissions)
**Objectif** : seuls les admins (token JWT valide) reçoivent les notifs.

**Approche recommandée**
- Le frontend envoie le token lors de la connexion :
  - soit via `auth: { token }` (Socket.IO)
  - soit via header `Authorization: Bearer ...` (selon config)
- Le backend vérifie le JWT avec `JwtService`.
- Optionnel (mais conseillé) : vérifier une permission type `SUBMISSIONS_READ`.

**DoD**
- Sans token → connexion refusée.
- Avec token valide admin → connexion acceptée.

**Pièges courants**
- CORS WebSocket distinct du CORS HTTP.
- Token dans query string (facile) mais moins clean (logs/proxy). On privilégie `auth.token`.

---

### Tâche 4 — Émettre l’événement “nouvelle demande” côté backend
**Objectif** : quand `SubmissionsService.create()` crée une demande, on notifie les admins.

**Point d’accroche existant**
- Endpoint public : `POST /public/submit`
- Création : `backend/src/submissions/submissions.service.ts` → `create()`

**Deux options (choisir la plus simple)**
1) **Injection directe** : `SubmissionsService` appelle une méthode de la gateway (simple, mais couplage).
2) **Événement interne** : on émet un event (EventEmitter / Subject RxJS) et la gateway écoute (plus propre).

**Payload MVP recommandé**
- `{ id, createdAt, requesterName, department, projectName, urgency }`

**DoD**
- Quand on soumet un formulaire, l’événement part (observable via logs ou via client WS).

---

### Tâche 5 — Connecter le frontend admin au WebSocket
**Objectif** : quand un admin est connecté (token présent), il ouvre un socket.

**Où le faire ?**
- Idéalement dans un endroit “global admin” (ex: `AdminLayout`) pour que la connexion persiste pendant la navigation admin.

**Comportement**
- Connexion si token présent.
- Reconnexion auto (par défaut Socket.IO) + gestion basique des erreurs.
- Déconnexion au logout.

**DoD**
- On voit dans la console que le socket se connecte (et se reconnecte si on refresh).

---

### Tâche 6 — Afficher la notification (toast) côté frontend
**Objectif** : quand l’événement arrive, afficher un toast.

**Important** : réutiliser le système UI déjà présent
- Le projet a déjà `sonner` et un composant `frontend/src/components/ui/sonner.tsx`.
- Il faudra s’assurer qu’un `Toaster` est bien monté (sinon les toasts ne s’affichent pas).

**UX MVP**
- Toast : “Nouvelle demande reçue”
- Option : bouton “Voir” qui navigue vers `/admin/submissions/:id`

**DoD**
- À chaque nouvelle demande, un toast apparaît chez les admins connectés.

---

### Tâche 7 — Rafraîchir la liste admin (option MVP+)
**Objectif** : quand une notif arrive, la liste se met à jour.

**Vu le code actuel**
- `AdminDashboardPage` charge la liste via une fonction `load()` (state local, pas React Query).

**Stratégies**
- Simple : si on est sur `/admin/submissions`, appeler `load(1)` ou `load(page)`.
- Alternative : afficher seulement le toast et laisser l’admin rafraîchir (plus “safe”).

**DoD**
- L’élément apparaît dans la liste sans recharger la page.

---

### Tâche 8 — Durcir pour la prod (CORS, proxy, scaling) (plus tard)
**Objectif** : que ça tienne en prod / Docker / reverse proxy.

**À vérifier**
- URL backend/ws (ex: `VITE_API_URL` vs `FRONTEND_URL`).
- CORS de Socket.IO.
- Si multi-instances backend : utiliser un adapter Redis (sinon chaque instance “voit” ses clients).

**Docker (dans ce repo)**
- Le backend a besoin de `FRONTEND_URL` pour le CORS HTTP + WebSocket.
- Le backend a besoin de `JWT_SECRET` (même valeur que celle utilisée pour signer les tokens).
- Dans `docker-compose.yml`, on supporte maintenant des valeurs par défaut via :
  - `JWT_SECRET: ${JWT_SECRET:-dev_secret}`
  - `FRONTEND_URL: ${FRONTEND_URL:-http://localhost:5173}`

**DoD**
- Notifs OK en environnement docker, et pas de souci de CORS.

---

### Tâche 9 — Centre de notifications (navbar) (amélioration)
**Objectif** : afficher les notifications dans la navbar admin, avec **compteur non lues** et possibilité de **supprimer**.

**UX**
- Icône “cloche” dans la navbar.
- Badge = nombre de notifications **non lues**.
- Dropdown : liste des notifications, clic = ouvrir le détail de la demande.
- Actions : supprimer une notification, ou “tout supprimer”.

**Règles simples (recommandées)**
- À la réception d’un événement `submission.created` → on ajoute une entrée (non lue).
- À l’ouverture du menu → on marque tout comme lu.
- Stockage : mémoire + `localStorage` (pour survivre au refresh).

**DoD**
- Le badge s’incrémente à l’arrivée d’une notif.
- L’ouverture du menu remet le badge à zéro.
- Les boutons de suppression fonctionnent.

---

## Checklist de validation (rapide)

- Admin connecté reçoit un toast quand une demande est créée.
- Un utilisateur non-admin ne peut pas se connecter au canal WS.
- Pas de spam infini : 1 demande = 1 notif.
- En cas de refresh / reconnexion, le socket repart correctement.

---

## Prochaine étape

Dis-moi ce que tu veux pour la **Tâche 0** (toast où, contenu, refresh oui/non) et je lance ensuite la **Tâche 1** en codant avec toi, étape par étape.
