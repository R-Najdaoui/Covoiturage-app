export const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Plateforme de Covoiturage API",
    version: "1.0.0",
    description: "Documentation des microservices (Auth, Trajet, Réservation)",
  },
  servers: [
    {
      url: "http://localhost:8080",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },

  paths: {
    // --- SECTION AUTH ---
    "/auth/register": {
      post: {
        summary: "Inscription d'un utilisateur",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Utilisateur créé" },
        },
      },
    },

    "/auth/login": {
      post: {
        summary: "Connexion utilisateur",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Token JWT généré" },
        },
      },
    },

    // --- SECTION TRAJETS ---
    "/trajet/create": {
      post: {
        summary: "Publier un trajet",
        tags: ["Trajets"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  depart: { type: "string" },
                  arrivee: { type: "string" },
                  placesDisponibles: { type: "integer" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Trajet publié" },
        },
      },
    },

    "/trajet/{email}": {
      get: {
        summary: "Consulter les trajets par email conducteur",
        tags: ["Trajets"],
        parameters: [
          {
            name: "email",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          200: { description: "Liste des trajets" },
        },
      },
    },

    // --- SECTION RESERVATIONS ---
    "/reservation": {
      post: {
        summary: "Réserver une place sur un trajet",
        tags: ["Reservations"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  trajetId: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Place réservée avec succès" },
        },
      },
    },
  },
};