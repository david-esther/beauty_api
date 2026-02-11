# BeautyCenter API (Backend)

API backend du projet BeautyCenter.

Stack:
- Node.js + Express
- Prisma ORM
- PostgreSQL
- Auth JWT via cookie HTTP-only

## 1. Prerequis

- Node.js 20+ (recommande: Node 20 LTS)
- npm 10+
- PostgreSQL 14+ (local)

## 2. Recuperer le projet

```bash
git clone <URL_DU_REPO_BACKEND>
cd beauty_api
```

## 3. Installer les dependances

```bash
npm install
```

## 4. Variables d environnement

Creer le fichier `beauty_api/.env` (tu peux partir de `.env.example`):

```bash
cp .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

Puis ajuster si besoin:

```env
PORT=5000
FRONTEND_URLS=http://localhost:3000,http://localhost:3001
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/beautycenter?schema=public"
JWT_SECRET=change_me_with_a_long_random_secret
```

Important:
- `DATABASE_URL` doit pointer sur une base PostgreSQL existante.
- `FRONTEND_URLS` doit contenir les URLs front autorisees.
- `JWT_SECRET` doit etre defini.

## 5. Initialiser la base PostgreSQL

1. Creer la base:

```sql
CREATE DATABASE beautycenter;
```

2. Appliquer les migrations Prisma:

```bash
npx prisma migrate deploy
```

Option dev (si besoin):

```bash
npx prisma migrate dev
```

## 6. Charger les donnees de test

Seeder disponible:

```bash
npm run seed:test
```

Seeder avec reset total:

```bash
npm run seed:test:reset
```

Le seed remplit:
- `User`
- `Institute`
- `Service`
- `Apprenti`
- `Reservation`

Comptes de test:
- `admin@beauty.com / Admin1234!`
- `institut1@beauty.com / Institut1234!`
- `institut2@beauty.com / Institut1234!`
- `institut3@beauty.com / Institut1234!` (institut pending)
- `client1@beauty.com / Client1234!`
- `client2@beauty.com / Client1234!`
- `client3@beauty.com / Client1234!` (suspended)

## 7. Lancer le backend

Mode developpement:

```bash
npm run dev
```

Mode normal:

```bash
npm start
```

URL:
- `http://localhost:5000`
- Route test: `GET /`

## 8. Endpoints principaux

Base API:
- `http://localhost:5000/api`

Groupes:
- `/api/auth`
- `/api/institutes`
- `/api/services`
- `/api/apprentis`
- `/api/reservations`
- `/api/admin`

## 9. Authentification

Le backend pose un cookie `token` HTTP-only apres login/register.

Le frontend doit appeler l API avec:
- `withCredentials: true` (Axios)

## 10. CORS

Le backend autorise:
- origins dans `FRONTEND_URLS`
- localhost en dev

Si erreur CORS:
1. verifier que le backend tourne
2. verifier `FRONTEND_URLS`
3. verifier URL frontend (`3000` ou `3001`)

## 11. Scripts disponibles

- `npm run dev`
- `npm start`
- `npm test`
- `npm run promote:admin`
- `npm run seed:test`
- `npm run seed:test:reset`

## 12. Problemes frequents et corrections

### 12.1 `ERR_CONNECTION_REFUSED`

Cause:
- backend non demarre

Fix:
- lancer `npm run dev`

### 12.2 Prisma cannot connect

Cause:
- mauvais `DATABASE_URL`
- PostgreSQL non demarre

Fix:
- verifier service PostgreSQL
- verifier user/password/host/port/db

### 12.3 404 sur endpoint

Cause:
- mauvais chemin API

Fix:
- verifier prefixe `/api/...`

### 12.4 401 Unauthorized

Cause:
- non connecte
- cookie absent/invalide

Fix:
- se connecter via `/api/auth/login`
- verifier `withCredentials: true` cote client

## 13. Notes importantes pour ton collegue

- Ne pas committer `.env`.
- Verifier que la base PostgreSQL locale est vide ou compatible avant `seed:test:reset`.
- Le seed est idempotent, mais `seed:test:reset` supprime les donnees metier puis recree.
