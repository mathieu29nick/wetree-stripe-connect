# WeTree — Marketplace avec Stripe Connect

> Test technique Full Stack — Next.js, NestJS, PostgreSQL / Supabase et Stripe Connect Express.

WeTree est une marketplace de mise en relation entre vendeurs et acheteurs.  
Un vendeur peut publier un produit, un acheteur peut effectuer une demande, et le paiement est géré via **Stripe Connect Express** avec une double commission calculée exclusivement côté serveur.

---

## Sommaire

- [Aperçu](#aperçu)
- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Architecture](#architecture)
- [Captures d’écran](#captures-décran)
- [Flux métier](#flux-métier)
- [Calcul des commissions](#calcul-des-commissions)
- [Stripe Connect](#stripe-connect)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Variables d’environnement](#variables-denvironnement)
- [Base de données Supabase](#base-de-données-supabase)
- [Démarrer le projet](#démarrer-le-projet)
- [Tester les webhooks Stripe](#tester-les-webhooks-stripe)
- [Tester l’API avec Postman](#tester-lapi-avec-postman)
- [Endpoints principaux](#endpoints-principaux)
- [Statuts d’une demande](#statuts-dune-demande)
- [Tests](#tests)
- [Sécurité et bonnes pratiques](#sécurité-et-bonnes-pratiques)
- [Structure du projet](#structure-du-projet)
- [Scénario de démonstration](#scénario-de-démonstration)

---

# Aperçu

Le projet répond au périmètre d’un test technique Full Stack centré sur **Stripe Connect**.

Le fonctionnement principal est le suivant :

1. Un vendeur possède un compte Stripe Connect Express.
2. Le vendeur termine son onboarding Stripe.
3. L’application vérifie `charges_enabled` et `payouts_enabled`.
4. Le vendeur publie un produit.
5. Un acheteur consulte la fiche produit.
6. L’acheteur sélectionne une date, un horaire et une quantité.
7. L’application calcule les commissions côté serveur.
8. Un `PaymentIntent` Stripe est créé avec `capture_method: manual`.
9. Le paiement est autorisé.
10. Le vendeur accepte la demande.
11. Le paiement est capturé.
12. Stripe envoie un webhook qui met à jour automatiquement le statut de la demande.

---

# Fonctionnalités

### Front-end

- Liste responsive des produits
- Fiche produit desktop et mobile
- Affichage du statut du produit
- Informations vendeur
- Formulaire de demande
- Sélection :
  - jour
  - horaire
  - quantité
  - message facultatif
- Gestion des états :
  - chargement
  - erreur
  - état vide
- Liste des demandes
- Sidebar desktop
- Bottom navigation mobile
- Respect de la charte graphique WeTree

### Back-end

- Création d’un vendeur
- Création d’un produit
- Association produit / vendeur
- Création d’une demande
- Validation des DTO
- Calcul centralisé des commissions
- Gestion des statuts
- Gestion des erreurs HTTP
- Architecture modulaire NestJS
- Persistance PostgreSQL avec TypeORM

### Stripe Connect

- Création d’un compte Connect Express
- Génération d’un Account Link
- Onboarding vendeur
- Vérification :
  - `charges_enabled`
  - `payouts_enabled`
- Création d’un PaymentIntent
- `application_fee_amount`
- `transfer_data.destination`
- `capture_method: manual`
- Capture lors de l’acceptation vendeur
- Webhooks Stripe
- Vérification de signature
- Idempotency key
- Gestion des échecs et annulations

---

# Stack technique

| Couche | Technologies |
|---|---|
| Front-end | Next.js, React, TypeScript |
| UI | CSS Modules, Lucide React |
| Back-end | NestJS, TypeScript |
| ORM | TypeORM |
| Base de données | PostgreSQL / Supabase |
| Paiement | Stripe Connect Express |
| Tests API | Postman |
| Tests unitaires | Jest |
| Versioning | Git / GitHub |

---

# Architecture

```text
wetree-stripe-connect/
│
├── api/
│   ├── src/
│   │   ├── products/
│   │   ├── sellers/
│   │   ├── requests/
│   │   ├── pricing/
│   │   ├── stripe/
│   │   └── config/
│   │
│   ├── migrations/
│   ├── data-source.ts
│   └── package.json
│
├── web/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   └── types/
│   │
│   ├── public/
│   └── package.json
│
├── docs/
│   └── screenshots/
│
└── README.md
```

---

# Captures d’écran

> Les captures utilisées dans ce README sont stockées dans `docs/screenshots/`.

## 1. Liste des produits

Vue principale de la marketplace avec les produits disponibles.

![Liste des produits](docs/screenshots/products-list.png)

---

## 2. Détail d’un produit

La fiche produit affiche le prix, le vendeur, la disponibilité, les informations de récolte et le bouton permettant de créer une demande.

![Détail produit](docs/screenshots/product-detail.png)

### Responsive mobile

![Détail produit mobile](docs/screenshots/product-detail-mobile.png)

---

## 3. Création d’une demande

L’acheteur sélectionne le jour, l’horaire et la quantité souhaitée avant d’envoyer sa demande.

![Formulaire de demande](docs/screenshots/request-form.png)

### Responsive mobile

![Formulaire demande mobile](docs/screenshots/request-form-mobile.png)

---

## 4. Liste des demandes

Les demandes sont affichées sous forme de cards avec leur statut, produit, date, heure, quantité et montant.

![Liste des demandes](docs/screenshots/requests-list.png)

---

## 5. Supabase — données PostgreSQL

Les vendeurs, produits et demandes sont persistés dans PostgreSQL via Supabase.

![Supabase](docs/screenshots/supabase.png)

---

## 6. Stripe Connect — comptes connectés

Les vendeurs utilisent des comptes **Stripe Connect Express**.

![Stripe connected accounts](docs/screenshots/stripe-connected-accounts.png)

---

## 7. Stripe — transaction réussie

Exemple d’un PaymentIntent créé avec répartition plateforme / vendeur.

![Stripe transaction](docs/screenshots/stripe-transaction.png)

---

## 8. Tests API avec Postman

Les endpoints principaux peuvent être testés indépendamment avec Postman.

![Postman](docs/screenshots/postman.png)

---

# Flux métier

```text
Vendeur
  │
  ├── Création compte Connect Express
  │
  ├── Onboarding Stripe
  │
  └── Compte activé
          │
          ▼
     Produit publié
          │
          ▼
Acheteur consulte le produit
          │
          ▼
Création d'une demande
          │
          ▼
Calcul des commissions
          │
          ▼
Création PaymentIntent
capture_method = manual
          │
          ▼
Paiement autorisé
          │
          ▼
Vendeur accepte
          │
          ▼
Capture Stripe
          │
          ▼
payment_intent.succeeded
          │
          ▼
Webhook Stripe
          │
          ▼
Demande = paid
```

---

# Calcul des commissions

Le calcul est entièrement réalisé **côté serveur** par le `PricingService`.

### Exemple

Prix vendeur souhaité :

```text
100 €
```

Commission acheteur :

```text
+5 %
```

L’acheteur paie :

```text
105 €
```

Commission vendeur :

```text
-10 %
```

Le vendeur reçoit :

```text
90 €
```

Commission plateforme totale :

```text
15 €
```

En centimes :

```text
baseAmountCents       = 10000
buyerFeeCents         =   500
sellerFeeCents        =  1000
buyerTotalCents       = 10500
sellerNetCents        =  9000
applicationFeeCents   =  1500
```

Le client front-end ne transmet jamais les montants calculés.

Il transmet uniquement les données métier :

```json
{
  "productId": "UUID_PRODUCT",
  "quantity": 1,
  "requestedDate": "2026-08-26",
  "requestedTime": "18:00",
  "message": "Bonjour, je souhaiterais récupérer ce produit."
}
```

Le serveur récupère le prix du produit en base puis effectue lui-même tous les calculs.

---

# Stripe Connect

## Type de compte

Le projet utilise des comptes :

```text
Stripe Connect Express
```

Ce choix permet à Stripe de gérer une grande partie de l’onboarding, de la vérification d’identité et de l’interface vendeur tout en laissant la plateforme contrôler le flux de paiement.

---

## Création du compte

Exemple simplifié :

```ts
stripe.accounts.create({
  type: 'express',
  email: seller.email,
  capabilities: {
    card_payments: {
      requested: true,
    },
    transfers: {
      requested: true,
    },
  },
});
```

---

## Onboarding

Un Account Link est généré pour permettre au vendeur de compléter son inscription Stripe.

```ts
stripe.accountLinks.create({
  account: stripeAccountId,
  refresh_url: STRIPE_CONNECT_REFRESH_URL,
  return_url: STRIPE_CONNECT_RETURN_URL,
  type: 'account_onboarding',
});
```

---

## Vérification du compte

Avant de publier un produit, l’application vérifie :

```ts
account.charges_enabled
account.payouts_enabled
```

Un vendeur dont le compte Stripe n’est pas actif ne doit pas pouvoir publier un produit destiné à être payé.

---

## PaymentIntent

Le PaymentIntent est créé côté serveur.

```ts
stripe.paymentIntents.create(
  {
    amount: buyerTotalCents,
    currency: 'eur',

    capture_method: 'manual',

    payment_method_types: ['card'],

    application_fee_amount:
      applicationFeeCents,

    transfer_data: {
      destination: stripeAccountId,
    },

    metadata: {
      requestId,
      productId,
      sellerId,
    },
  },
  {
    idempotencyKey:
      `purchase-request-${requestId}`,
  },
);
```

---

# Prérequis

Avant de lancer le projet :

- Node.js 20+
- npm
- PostgreSQL ou projet Supabase
- Compte Stripe en mode test
- Stripe CLI
- Git
- Postman

---

# Installation

## 1. Cloner le repository

```bash
git clone <https://github.com/mathieu29nick/wetree-stripe-connect>
cd wetree-stripe-connect
```

---

## 2. Installer le back-end

```bash
cd api
npm install
```

---

## 3. Installer le front-end

Dans un autre terminal :

```bash
cd web
npm install
```

---

# Variables d’environnement

## Back-end

Créer :

```text
api/.env
```

Exemple :

```env
PORT=3001

DATABASE_HOST=your-database-host
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your-password
DATABASE_NAME=postgres

FRONTEND_URL=http://localhost:3000

STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

STRIPE_CONNECT_REFRESH_URL=http://localhost:3000/stripe/refresh
STRIPE_CONNECT_RETURN_URL=http://localhost:3000/stripe/return
```

---

## Front-end

Créer :

```text
web/.env.local
```

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```

> Ne jamais commit les vrais fichiers `.env`.

Il est recommandé de fournir :

```text
api/.env.example
web/.env.example
```

---

# Base de données Supabase

Le projet utilise PostgreSQL via TypeORM.

Les principales tables sont :

```text
sellers
products
purchase_requests
```

## Lancer les migrations

Depuis `api/` :

```bash
npm run migration:run
```

Pour revenir en arrière :

```bash
npm run migration:revert
```

---

# Démarrer le projet

Trois terminaux sont recommandés.

## Terminal 1 — API NestJS

```bash
cd api
npm run start:dev
```

API disponible sur :

```text
http://localhost:3001
```

---

## Terminal 2 — Front Next.js

```bash
cd web
npm run dev
```

Application disponible sur :

```text
http://localhost:3000
```

---

## Terminal 3 — Stripe CLI

```bash
stripe login
```

Puis :

```bash
stripe listen --forward-to localhost:3001/stripe/webhook
```

Stripe fournit alors un secret du type :

```text
whsec_xxxxxxxxx
```

Copier cette valeur dans :

```env
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxx
```

Puis redémarrer l’API si nécessaire.

---

# Tester les webhooks Stripe

Les principaux événements traités sont :

```text
payment_intent.amount_capturable_updated
payment_intent.succeeded
payment_intent.payment_failed
payment_intent.canceled
```

La signature est vérifiée via :

```ts
stripe.webhooks.constructEvent(...)
```

Le `rawBody` NestJS est activé afin de permettre cette vérification.

---

# Tester l’API avec Postman

## 1. Créer un vendeur

```http
POST http://localhost:3001/sellers
```

```json
{
  "name": "Julien",
  "email": "julien@example.com"
}
```

---

## 2. Créer son compte Stripe Express

```http
POST http://localhost:3001/stripe/connect/{SELLER_ID}/account
```

---

## 3. Générer le lien d’onboarding

```http
POST http://localhost:3001/stripe/connect/{SELLER_ID}/onboarding
```

La réponse contient une URL Stripe.

Ouvrir cette URL dans le navigateur et terminer l’onboarding.

---

## 4. Synchroniser le statut Stripe

```http
GET http://localhost:3001/stripe/connect/{SELLER_ID}/status
```

Résultat attendu :

```json
{
  "chargesEnabled": true,
  "payoutsEnabled": true
}
```

---

## 5. Créer un produit

```http
POST http://localhost:3001/products
```

```json
{
  "title": "Pommes Golden",
  "description": "Pommes Golden fraîches et locales.",
  "unitPriceCents": 10000,
  "location": "Annecy",
  "harvestDay": "Samedi",
  "dayPeriod": "18h - 21h",
  "estimatedQuantity": 20,
  "productType": "Fruits",
  "sellerId": "UUID_DU_VENDEUR"
}
```

---

## 6. Créer une demande

```http
POST http://localhost:3001/requests
```

```json
{
  "productId": "UUID_DU_PRODUIT",
  "quantity": 1,
  "requestedDate": "2026-08-26",
  "requestedTime": "18:00",
  "message": "Bonjour, je souhaiterais acheter ce produit."
}
```

La réponse contient notamment :

```json
{
  "request": {
    "id": "UUID_REQUEST",
    "status": "pending"
  },
  "clientSecret": "pi_xxx_secret_xxx"
}
```

---

## 7. Accepter une demande

Après autorisation du paiement :

```http
POST http://localhost:3001/requests/{REQUEST_ID}/accept
```

Cette action capture le PaymentIntent.

---

## 8. Annuler une demande

```http
POST http://localhost:3001/requests/{REQUEST_ID}/cancel
```

---

## 9. Terminer une demande

```http
POST http://localhost:3001/requests/{REQUEST_ID}/complete
```

---

# Endpoints principaux

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/sellers` | Créer un vendeur |
| GET | `/sellers/:id` | Récupérer un vendeur |
| POST | `/products` | Créer un produit |
| GET | `/products` | Liste des produits publiés |
| GET | `/products/:id` | Détail d’un produit |
| POST | `/requests` | Créer une demande |
| GET | `/requests` | Liste des demandes |
| GET | `/requests/:id` | Détail technique d’une demande |
| POST | `/requests/:id/accept` | Accepter et capturer le paiement |
| POST | `/requests/:id/cancel` | Annuler |
| POST | `/requests/:id/complete` | Marquer comme terminée |
| POST | `/stripe/connect/:sellerId/account` | Créer un compte Express |
| POST | `/stripe/connect/:sellerId/onboarding` | Générer Account Link |
| GET | `/stripe/connect/:sellerId/status` | Synchroniser Stripe |
| POST | `/stripe/webhook` | Réception des webhooks |

---

# Statuts d’une demande

Le modèle utilise les statuts suivants :

```text
pending
payment_authorized
paid
completed
payment_failed
refunded
cancelled
```

Flux principal :

```text
pending
   │
   ▼
payment_authorized
   │
   ▼
paid
   │
   ▼
completed
```

Flux alternatifs :

```text
pending ───────────────► cancelled

pending
   │
   ▼
payment_failed

paid
   │
   ▼
refunded
```

---

# Tests

## Tests unitaires du calcul de prix

Depuis le dossier `api` :

```bash
npm test
```

Le `PricingService` est testé indépendamment.

Exemple testé :

```text
Prix : 100 €
Acheteur : +5 %
Vendeur : -10 %

Acheteur paie : 105 €
Vendeur reçoit : 90 €
Plateforme : 15 €
```

---

# Sécurité et bonnes pratiques

Le projet met en place plusieurs protections importantes.

### Calcul serveur

Aucun montant final ni commission n’est accepté depuis le navigateur.

### Webhook signé

Les événements Stripe sont validés grâce au secret webhook.

### Idempotence

La création du PaymentIntent utilise une clé :

```text
purchase-request-{requestId}
```

afin d’éviter la création accidentelle de paiements en double.

### Validation DTO

NestJS utilise :

```ts
ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
});
```

### Variables sensibles

Les clés suivantes ne doivent jamais être commitées :

```text
sk_test_...
whsec_...
DATABASE_PASSWORD
```

---

# Structure du projet

## API

```text
src/
├── config/
│   └── typeorm.config.ts
│
├── sellers/
│   ├── dto/
│   ├── entities/
│   ├── sellers.controller.ts
│   ├── sellers.service.ts
│   └── sellers.module.ts
│
├── products/
│   ├── dto/
│   ├── entities/
│   ├── products.controller.ts
│   ├── products.service.ts
│   └── products.module.ts
│
├── requests/
│   ├── dto/
│   ├── entities/
│   ├── requests.controller.ts
│   ├── requests.service.ts
│   └── requests.module.ts
│
├── pricing/
│   ├── pricing.service.ts
│   ├── pricing.service.spec.ts
│   └── pricing.module.ts
│
├── stripe/
│   ├── stripe.controller.ts
│   ├── stripe.service.ts
│   └── stripe.module.ts
│
└── main.ts
```

## Web

```text
src/
├── app/
│   ├── page.tsx
│   ├── products/
│   └── requests/
│
├── components/
│   ├── layout/
│   ├── product/
│   └── request/
│
├── lib/
│   └── api.ts
│
└── types/
```

---

# Scénario de démonstration

Pour reproduire rapidement le flux complet :

### Étape 1

Créer un vendeur depuis Postman.

### Étape 2

Créer son compte Stripe Express.

### Étape 3

Générer et ouvrir le lien d’onboarding.

### Étape 4

Vérifier :

```text
charges_enabled = true
payouts_enabled = true
```

### Étape 5

Créer un produit avec un prix de :

```text
10000 cents
```

soit :

```text
100 €
```

### Étape 6

Depuis le front :

```text
http://localhost:3000
```

ouvrir le produit.

### Étape 7

Cliquer sur :

```text
Acheter
```

### Étape 8

Sélectionner :

```text
Jour
Horaire
Quantité
Message
```

puis envoyer la demande.

### Étape 9

Vérifier le PaymentIntent dans Stripe.

Montants attendus pour une unité à 100 € :

```text
Acheteur : 105 €
Application fee : 15 €
Vendeur : 90 €
```

### Étape 10

Autoriser le paiement avec une carte de test Stripe.

Carte de test courante :

```text
4242 4242 4242 4242
```

Utiliser une date future et n’importe quel CVC valide en mode test.

### Étape 11

Vérifier que le webhook :

```text
payment_intent.amount_capturable_updated
```

fait évoluer la demande vers :

```text
payment_authorized
```

### Étape 12

Accepter la demande :

```http
POST /requests/{REQUEST_ID}/accept
```

### Étape 13

Stripe capture le paiement puis émet :

```text
payment_intent.succeeded
```

Le webhook met alors la demande à :

```text
paid
```

---

# Charte graphique

Les principales couleurs utilisées sont :

| Usage | Couleur |
|---|---|
| Titres / accents forts | `#1B5E20` |
| Couleur principale | `#2E7D32` |
| Éléments positifs | `#66BB6A` |
| Highlights / badges | `#F9C74F` |
| Texte secondaire | `#707070` |

---

# Limites du périmètre

Ce repository correspond volontairement au périmètre du test technique.

Il ne cherche pas à implémenter une marketplace complète.

Ne sont notamment pas au cœur du périmètre :

- authentification complète
- système de messagerie temps réel
- gestion avancée des favoris
- back-office complet
- gestion exhaustive des stocks
- notifications push
- moteur de recherche avancé

L’objectif principal est de démontrer une architecture claire, un front fidèle à la maquette et un flux Stripe Connect sécurisé.

---

# Auteur

Projet réalisé dans le cadre d’un test technique Full Stack avec un focus particulier sur :

- React / Next.js
- NestJS
- PostgreSQL
- Stripe Connect
- architecture API
- responsive design
- sécurité des paiements

---

> **Important :** toutes les opérations Stripe doivent être effectuées exclusivement en mode test pour l’évaluation.
