# Projet Stripe - Vue 3 + Node Express

Projet de test pour intégrer les paiements Stripe avec un produit "one-shot".

## 📋 Ce dont vous avez besoin

Depuis votre [Dashboard Stripe](https://dashboard.stripe.com/test/apikeys) :

1. **Publishable Key** (clé publique) : `pk_test_...`
2. **Secret Key** (clé secrète) : `sk_test_...`

## 🚀 Installation

### 1. Backend

```bash
cd backend
npm install
```

Créez un fichier `.env` (ou modifiez celui existant) :

```env
STRIPE_SECRET_KEY=sk_test_VOTRE_CLE_SECRETE
PORT=3000
```

Lancez le serveur :

```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
```

Créez un fichier `.env` (ou modifiez celui existant) :

```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_VOTRE_CLE_PUBLIQUE
```

Lancez l'application :

```bash
npm run dev
```

## 🌐 URLs

- **Frontend** : http://localhost:5173
- **Backend** : http://localhost:3000

## 🧪 Données de test Stripe

Pour tester le paiement, utilisez :

| Champ | Valeur |
|-------|--------|
| Numéro de carte | `4242 4242 4242 4242` |
| Date d'expiration | N'importe quelle date future (ex: `12/34`) |
| CVC | N'importe quel code à 3 chiffres (ex: `123`) |
| Code postal | N'importe quel code (ex: `75001`) |

### Autres cartes de test

- **Paiement refusé** : `4000 0000 0000 0002`
- **Authentification 3D Secure** : `4000 0025 0000 3155`
- **Fonds insuffisants** : `4000 0000 0000 9995`

## 📁 Structure du projet

```
stripe/
├── backend/
│   ├── server.js          # Serveur Express + API Stripe
│   ├── package.json
│   └── .env               # Clés secrètes (ne pas commiter)
│
└── frontend/
    ├── src/
    │   ├── App.vue
    │   ├── main.js
    │   └── components/
    │       └── ProductPayment.vue  # Composant de paiement
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── .env               # Clé publique Stripe
```

## 🔧 Personnalisation du produit

Modifiez le produit dans `backend/server.js` :

```javascript
const PRODUCT = {
  id: 'prod_001',
  name: 'Votre Produit',
  description: 'Description du produit',
  price: 4900, // Prix en centimes (49.00 €)
  currency: 'eur',
  image: 'https://votre-image.com/image.jpg'
};
```

## 📚 Documentation

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe.js Reference](https://stripe.com/docs/js)
- [Vue 3 Documentation](https://vuejs.org/)
