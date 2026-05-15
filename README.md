# Plateforme de Covoiturage - Microservices

Une application de covoiturage moderne basée sur une architecture microservices. Elle permet de gérer l'authentification des utilisateurs, la publication de trajets et la gestion des réservations via un système conteneurisé, sécurisé et documenté.

---

## Architecture du Projet

L'application est divisée en quatre composants principaux :

| Service | Port | Rôle |
|---|---|---|
| API Gateway | 8080 | Point d'entrée unique — routage et validation JWT |
| Auth Service | 3001 | Gestion des utilisateurs et génération des tokens |
| Trajet Service | 3002 | Gestion des offres de covoiturage (publication / consultation) |
| Reservation Service | 3003 | Gestion des réservations entre passagers et conducteurs |

---

## Stack Technique

- **Runtime** : Node.js
- **Framework** : Express.js
- **Validation** : Joi
- **Sécurité** : JSON Web Token (JWT)
- **Infrastructure** : Docker & Docker Compose
- **Documentation** : Swagger UI / OpenAPI 3.0

---

## Installation et Démarrage

### Prérequis

Docker et Docker Compose doivent être installés sur votre machine.

### Étapes

**1. Cloner le projet**

```bash
git clone 
cd plateforme-covoiturage
```

**2. Démarrer l'infrastructure**

Depuis la racine du projet (là où se trouve `docker-compose.yml`) :

```bash
docker-compose up --build
```

Cette commande construit les images et démarre tous les microservices ainsi que la Gateway.

**3. Vérifier le statut**

Dans un autre terminal, vérifiez que tous les containers sont actifs :

```bash
docker ps
```

---

## Utilisation et Test

### Documentation interactive (Swagger)

Une fois le projet lancé, accédez à l'interface de test via votre navigateur :
http://localhost:8080/api-docs

### Flux de test recommandé

1. **S'inscrire / Se connecter** — Utilisez `/auth/register` puis `/auth/login`.
2. **Récupérer le token** — Copiez le token JWT reçu dans la réponse du login.
3. **S'authentifier sur Swagger** — Cliquez sur le bouton **Authorize** en haut à droite et collez le token.
4. **Créer un trajet** — Utilisez `POST /trajet/create` pour publier une offre.
5. **Réserver** — Utilisez l'ID du trajet créé pour effectuer une réservation via `/reservation/create`.

---

## Sécurité et Validation

- **Validation Joi** : Les données malformées (ville trop courte, nombre de places négatif, etc.) renvoient une erreur `400 Bad Request`.
- **JWT** : Les routes de création sont protégées. Sans token valide dans le header `Authorization`, la Gateway renvoie une erreur `401 Unauthorized`.

---

## Structure des dossiers
.
├── gateway/             # Proxy et vérification JWT
├── auth-service/        # Service d'authentification
├── trajet-service/      # Service de gestion des trajets
├── reservation-service/ # Service de réservation
└── docker-compose.yml   # Orchestration des services

---

## Dépannage

| Problème | Solution |
|---|---|
| Port déjà utilisé | Modifiez le port concerné dans `docker-compose.yml` |
| Modifications de code non prises en compte | Relancez avec `--build` pour reconstruire les containers |
| Besoin de voir les logs en direct | `docker-compose logs -f` |