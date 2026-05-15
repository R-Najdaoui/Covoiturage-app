import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import jwt from "jsonwebtoken";

const app = express();
const PORT = 8080;

// Clé utilisée pour vérifier les JWT
const SECRET_KEY = process.env.JWT_SECRET;

if (!SECRET_KEY) {
  console.error(
    "ERREUR : JWT_SECRET n'est pas défini dans l'environnement de la Gateway",
  );
  process.exit(1);
}

// Middleware de vérification du token JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  // Format attendu : Bearer TOKEN
  const token = authHeader && authHeader.split(" ")[1];

  // Vérifie la présence du token
  if (!token) {
    return res.status(401).json({
      message: "Token manquant",
    });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    // Vérifie la validité du token
    if (err) {
      return res.status(403).json({
        message: "Token invalide",
      });
    }

    // Ajoute les données utilisateur à la requête
    req.user = user;

    // Transmet l'email utilisateur aux micro-services
    req.headers["x-user-email"] = user.email;

    next();
  });
};

// Configuration Swagger
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Covoiturage Gateway",
      version: "1.0.0",
      description:
        "Documentation de la Gateway et des micro-services",
    },
    servers: [
      {
        url: "http://localhost:8080",
      },
    ],
  },
  apis: ["./index.js"],
};

const specs = swaggerJsdoc(swaggerOptions);

// Route de documentation Swagger
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(specs),
);

// Route publique pour l'authentification
app.use(
  "/auth",
  createProxyMiddleware({
    target: "http://auth-service:3000",
    changeOrigin: true,
    pathRewrite: {
      "^/auth": "",
    },
  }),
);

// Route protégée pour les trajets
app.use(
  "/trajets",
  authenticateToken,
  createProxyMiddleware({
    target: "http://trajet-service:3000",
    changeOrigin: true,
    pathRewrite: {
      "^/trajets": "",
    },
  }),
);

// Nouvelle route protégée pour /trajet
app.use(
  "/trajet",
  authenticateToken,
  createProxyMiddleware({
    target: "http://trajet-service:3000",
    changeOrigin: true,
    pathRewrite: {
      "^/trajet": "",
    },
  }),
);

// Route protégée pour les réservations
app.use(
  "/reservations",
  authenticateToken,
  createProxyMiddleware({
    target: "http://reservation-service:3000",
    changeOrigin: true,
    pathRewrite: {
      "^/reservations": "",
    },
  }),
);

// Démarrage du serveur Gateway
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `[OK] Gateway active sur le port ${PORT}`,
  );

  console.log(
    `[OK] Documentation : http://localhost:${PORT}/api-docs`,
  );
});