# Mon Vieux Grimoire

Site de référencement et de notation de livres (projet 7 du parcours Développeur Web OpenClassrooms).

- **Frontend** React (fourni) : à la racine du dépôt.
- **Backend** Node.js / Express / MongoDB : dans le dossier [`backend/`](backend/).

## Fonctionnalités

- Inscription et connexion (mot de passe haché, token JWT valable 24 h).
- Liste des livres et détail d'un livre, visibles sans être connecté.
- Ajout, modification et suppression d'un livre par son créateur uniquement.
- Image de couverture convertie automatiquement en WebP.
- Notation de 0 à 5 (une seule note par utilisateur) et note moyenne.
- Affichage des 3 livres les mieux notés.

## Prérequis

- [Node.js](https://nodejs.org/)
- Une base MongoDB (par exemple un cluster gratuit [MongoDB Atlas](https://www.mongodb.com/atlas))

## Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/Moldu77/Mon-vieux-grimoire.git
cd Mon-vieux-grimoire
```

### 2. Lancer le backend

```bash
cd backend
npm install
```

Copiez le fichier `.env.example`, renommez la copie en `.env` et remplissez-la :

```env
MONGODB_URI=mongodb+srv://<utilisateur>:<motdepasse>@<adresse-du-cluster>.mongodb.net/
JWT_SECRET=<une_chaine_secrete>
```

Puis, toujours dans le dossier `backend/` :

```bash
node server.js
```

L'API tourne sur `http://localhost:4000`. Le message `Connexion à MongoDB réussie !` confirme la connexion à la base.

### 3. Lancer le frontend

Dans un autre terminal, à la racine du projet :

```bash
npm install
npm start
```

Le site s'ouvre sur `http://localhost:3000`.

## Routes de l'API

🔒 = nécessite d'être connecté (en-tête `Authorization: Bearer <token>`).

| Méthode | Route                   |     | Rôle                                    |
| ------- | ----------------------- | --- | --------------------------------------- |
| POST    | `/api/auth/signup`      |     | Créer un compte                         |
| POST    | `/api/auth/login`       |     | Se connecter                            |
| GET     | `/api/books`            |     | Tous les livres                         |
| GET     | `/api/books/bestrating` |     | Les 3 livres les mieux notés            |
| GET     | `/api/books/:id`        |     | Un livre                                |
| POST    | `/api/books`            | 🔒  | Ajouter un livre                        |
| PUT     | `/api/books/:id`        | 🔒  | Modifier un livre (créateur seulement)  |
| DELETE  | `/api/books/:id`        | 🔒  | Supprimer un livre (créateur seulement) |
| POST    | `/api/books/:id/rating` | 🔒  | Noter un livre                          |

À l'inscription, le mot de passe doit contenir entre 6 et 50 caractères, une majuscule, une minuscule, deux chiffres et aucun espace.

## Structure du backend

```
backend/
├── app.js          # Configuration d'Express et connexion à MongoDB
├── server.js       # Démarrage du serveur
├── controllers/    # Logique des routes
├── middleware/     # Authentification, réception et conversion des images
├── models/         # Schémas Mongoose (Book, User)
├── routes/         # Déclaration des routes
└── images/         # Couvertures envoyées (créé automatiquement, non versionné)
```
