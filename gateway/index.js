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

  const token =
    authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Token manquant",
    });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({
        message: "Token invalide",
      });
    }

    req.user = user;
    req.headers["x-user-email"] = user.email;

    next();
  });
};

// Configuration Swagger
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Plateforme de Covoiturage API",
      version: "1.0.0",
      description:
        "Documentation des microservices (Auth, Trajet, Réservation)",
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
    security: [{ bearerAuth: [] }],
  },
  apis: ["./index.js"],
};

const specs = swaggerJsdoc(swaggerOptions);

// Swagger UI route
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(specs),
);

// Auth service (public)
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

// Trajets (protected)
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

// Trajet single route (protected)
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

// Reservations (protected)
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

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `[OK] Gateway active sur le port ${PORT}`,
  );
  console.log(
    `[OK] Documentation : http://localhost:${PORT}/api-docs`,
  );
});