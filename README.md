# 🎬 Neo Movie

Une application moderne de streaming et de gestion de films construite avec Next.js 14, TypeScript, et Prisma.

## ✨ Fonctionnalités

- 🔐 **Authentification complète** avec NextAuth.js
- 🎭 **Catalogue de films** alimenté par l'API TMDB
- ⭐ **Favoris et films regardés** pour chaque utilisateur
- 👑 **système d'abonnement** avec différents plans
- 👤 **Profil utilisateur** avec validation avancée
- 📱 **Design responsive** et moderne
- 🎨 **Interface élégante** avec des effets de constellation

## 🚀 Démarrage rapide

### Prérequis

- Node.js 18+ 
- Docker et Docker Compose
- Un compte TMDB pour l'API key

### Installation

1. **Cloner le projet**
```bash
git clone git@github.com:juniorconseiltaker-technicaltest/pons_lorris.git
cd neo-movie
```

2. **Configurer les variables d'environnement**

Remplir le fichier `.env` avec vos valeurs :
```env
# Base de données
DATABASE_URL="postgresql://postgres:password@localhost:5432/neomovie"
POSTGRES_DB=neomovie
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="secret-key"

# TMDB API
TMDB_API_KEY="votre-clé-api-tmdb"
```

3. **Lancer avec Docker (recommandé)**
```bash
# Construire et démarrer tous les services
docker compose up -d --build

# L'application sera disponible sur http://localhost:3000
```

### Alternative : Développement local

1. **Installer les dépendances**
```bash
npm install
```

2. **Démarrer PostgreSQL**
```bash
docker compose up postgres -d
```

3. **Configurer la base de données**
```bash
npm run prisma:generate
npm run db:push
npm run db:seed
```

4. **Lancer en développement**
```bash
npm run dev
```

## 🛠️ Scripts disponibles

| Script | Description |
|--------|-------------|
| `npm run dev` | Mode développement avec hot-reload |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run prisma:generate` | Générer le client Prisma |
| `npm run db:push` | Appliquer le schéma à la DB |
| `npm run db:seed` | Alimenter la DB avec des données |
| `npm run db:studio` | Interface graphique Prisma |
| `npm run lint` | Vérifier le code |
| `npm run format:write` | Formater le code |

## 🏗️ Architecture

```
src/
├── app/                    # App Router Next.js 14
│   ├── _components/       # Composants partagés
│   ├── api/               # Routes API
│   ├── [resource]/        # Pages dynamiques
│   └── ...
├── components/ui/          # Composants UI réutilisables
├── lib/                   # Utilitaires et configurations
├── server/                # Configuration serveur tRPC
└── styles/                # Styles globaux

prisma/
├── schema.prisma          # Schéma de base de données
└── seed.ts               # Données initiales
```

## 🗄️ Base de données

Le projet utilise PostgreSQL avec Prisma ORM. Le schéma inclut :

- **Users** : Gestion des utilisateurs
- **Movies** : Cache local des films TMDB  
- **UserMovie** : Favoris et films regardés
- **Subscription** : Plans d'abonnement
- **UserSubscription** : Abonnements utilisateurs
- **SubscriptionHistory** : Historique des abonnements

## 🔑 Authentification

- NextAuth.js avec provider Email/Password
- Sessions sécurisées avec JWT
- Middleware de protection des routes
- Gestion complète des utilisateurs

## 🎨 Technologies

- **Frontend** : Next.js 14, TypeScript, TailwindCSS
- **Backend** : tRPC, NextAuth.js
- **Base de données** : PostgreSQL, Prisma ORM
- **UI** : shadcn/ui, Radix UI, Lucide Icons
- **Validation** : Zod
- **Containerisation** : Docker, Docker Compose

## 📱 Fonctionnalités détaillées

### Gestion des films
- Recherche dans le catalogue TMDB
- Détails complets des films
- Ajout aux favoris et liste "regardés"
- Pagination et filtres

### Profil utilisateur  
- Modification des informations personnelles
- Validation en temps réel (email, téléphone français)
- Messages d'erreur contextuels
- Historique d'abonnement

### Système d'abonnement
- Plans Gratuit, Premium, VIP
- Gestion des abonnements actifs
- Historique des souscriptions
- Interface de souscription moderne

## 🐛 Dépannage

### Problèmes courants

**Erreurs de build**
```bash
docker compose down
docker compose build --no-cache
docker compose up -d
```

### Bugs connu ###
- Il y a parfois un bug lors de l'accès à la page "Films et séries regardés"



**Variables d'environnement**
- Vérifier que le fichier `.env` existe et contient toutes les variables requises
- S'assurer que l'API key TMDB est valide


