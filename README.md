# Mon Vieux Grimoire

Site de référencement et de notation de livres (projet 7 du parcours Développeur Web OpenClassrooms).

Le projet comprend :

- un **frontend** React (fourni), à la racine du dépôt ;
- un **backend** Node.js / Express / MongoDB, dans le dossier [`backend/`](backend/).

## Fonctionnalités

- Inscription et connexion des utilisateurs (mots de passe hachés avec bcrypt, authentification par token JWT valable 24 h).
- Vérification du format de l'email et de la robustesse du mot de passe à l'inscription.
- Consultation de la liste des livres et du détail d'un livre (sans être connecté).
- Ajout, modification et suppression d'un livre par l'utilisateur qui l'a créé.
- Envoi d'une image de couverture, convertie automatiquement au format WebP (qualité 80) avec Sharp.
- Notation d'un livre de 0 à 5 (une seule note par utilisateur) et calcul de la note moyenne.
- Affichage des 3 livres les mieux notés.

## Technologies

| Partie   | Outils                                                         |
| -------- | -------------------------------------------------------------- |
| Frontend | React 18, React Router, Axios, React Hook Form                 |
| Backend  | Node.js, Express 5, Mongoose, bcrypt, jsonwebtoken, Multer, Sharp, dotenv, password-validator, email-validator |
| Base de données | MongoDB (Atlas)                                         |

## Prérequis

- [Node.js](https://nodejs.org/) (projet développé et testé avec Node 24)
- Une base de données MongoDB (par exemple un cluster gratuit [MongoDB Atlas](https://www.mongodb.com/atlas))

## Installation et lancement

### 1. Cloner le dépôt

```bash
git clone https://github.com/Moldu77/Mon-vieux-grimoire.git
cd Mon-vieux-grimoire
```

### 2. Backend

```bash
cd backend
npm install
```

Créez un fichier `.env` à partir de l'exemple fourni :

```bash
cp .env.example .env
```

Sous Windows (invite de commandes classique), la commande `cp` n'existe pas : utilisez `copy .env.example .env`, ou copiez le fichier à la main et renommez la copie en `.env`.

Puis renseignez vos propres valeurs :

```env
MONGODB_URI=mongodb+srv://<utilisateur>:<motdepasse>@<adresse-du-cluster>.mongodb.net/
JWT_SECRET=<une_chaine_secrete_longue_et_aleatoire>
```

| Variable      | Description                                         |
| ------------- | --------------------------------------------------- |
| `MONGODB_URI` | Chaîne de connexion à votre base MongoDB            |
| `JWT_SECRET`  | Clé secrète utilisée pour signer les tokens JWT     |
| `PORT`        | (optionnel) Port du serveur, `4000` par défaut      |

Créez le dossier qui recevra les images (il est ignoré par Git) :

```bash
mkdir images
```

Lancez le serveur :

```bash
node server.js
```

L'API est disponible sur `http://localhost:4000`. Le message `Connexion à MongoDB réussie !` confirme la connexion à la base.

### 3. Frontend

Dans un autre terminal, à la racine du projet :

```bash
npm install
npm start
```

Le site est accessible sur `http://localhost:3000`.

## API

### Authentification — `/api/auth`

| Méthode | Route     | Corps de la requête      | Réponse                      |
| ------- | --------- | ------------------------ | ---------------------------- |
| POST    | `/signup` | `{ email, password }`    | `{ message }`                |
| POST    | `/login`  | `{ email, password }`    | `{ userId, token }`          |

À l'inscription, l'email doit avoir un format valide et le mot de passe doit respecter les règles suivantes :

- entre 6 et 50 caractères ;
- au moins une majuscule et une minuscule ;
- au moins deux chiffres ;
- aucun espace ;
- ne pas être un mot de passe trop courant (`Passw0rd`, `Password123`).

Si le mot de passe est refusé, l'API répond `400` avec un tableau contenant un message pour chaque règle non respectée, par exemple :

```json
[
  "Votre mot de passe doit comporter au moins une majuscule ",
  "Votre mot de passe ne doit pas contenir d'espace"
]
```

Si l'email est invalide, la réponse est `400` avec `{ "message": "l'email est erroné" }`. Un email déjà utilisé est également refusé (`400`).

### Livres — `/api/books`

Les routes marquées 🔒 nécessitent l'en-tête `Authorization: Bearer <token>`.

| Méthode | Route          | Auth | Description                                                         |
| ------- | -------------- | ---- | ------------------------------------------------------------------- |
| GET     | `/`            |      | Renvoie tous les livres                                             |
| GET     | `/bestrating`  |      | Renvoie les 3 livres ayant la meilleure note moyenne                |
| GET     | `/:id`         |      | Renvoie le livre correspondant à l'id                               |
| POST    | `/`            | 🔒   | Crée un livre (`multipart/form-data` : champ `book` en JSON + `image`) |
| PUT     | `/:id`         | 🔒   | Modifie un livre (avec ou sans nouvelle image) — propriétaire uniquement |
| DELETE  | `/:id`         | 🔒   | Supprime un livre et son image — propriétaire uniquement            |
| POST    | `/:id/rating`  | 🔒   | Note un livre : `{ rating }` (0 à 5), renvoie le livre mis à jour |

Pour la notation, l'utilisateur est toujours identifié par le token : un éventuel `userId` envoyé dans le corps est ignoré, il est donc impossible de noter au nom de quelqu'un d'autre.

Les images sont renommées à partir de l'horodatage de l'envoi (le nom d'origine n'est pas conservé) et servies statiquement depuis `/images/<horodatage>.webp`.

### Codes d'erreur

| Code | Signification |
| ---- | ------------- |
| 400  | Requête invalide (email ou mot de passe non conforme, email déjà utilisé, champ manquant, année non numérique, note hors de 0 à 5, livre déjà noté…) |
| 401  | Token absent, invalide ou expiré, ou identifiants de connexion incorrects |
| 403  | Action réservée au créateur du livre (modification, suppression) |
| 404  | Livre introuvable |
| 500  | Erreur interne du serveur |

### Modèle `Book`

```js
{
  title: String,
  author: String,
  year: Number,
  genre: String,
  imageUrl: String,
  userId: String,                         // créateur du livre
  ratings: [{ userId: String, grade: Number }],
  averageRating: Number
}
```

## Structure du backend

```
backend/
├── app.js               # Configuration Express, connexion MongoDB, CORS, routes
├── server.js            # Démarrage du serveur HTTP
├── controllers/         # Logique métier (book, user)
├── middleware/
│   ├── auth.js          # Vérification du token JWT
│   ├── multer-config.js # Réception des images (jpg, jpeg, png)
│   └── sharp-config.js  # Conversion des images en WebP
├── models/              # Schémas Mongoose (Book, User)
├── routes/              # Définition des routes
└── images/              # Images uploadées (non versionné)
```
