import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import swaggerUi from "swagger-ui-express";
import jwt from "jsonwebtoken";
// Import de la documentation depuis le fichier dédié
import { swaggerDocument } from "./swagger.docs.js"; 

const app = express();
const PORT = 8080;

// Clé JWT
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
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token manquant" });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Token invalide" });
    }
    req.user = user;
    req.headers["x-user-email"] = user.email;
    next();
  });
};


app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument)
);

// --- ROUTES PROXY ---

// Auth service (public)
app.use(
  "/auth",
  createProxyMiddleware({
    target: "http://auth-service:3000",
    changeOrigin: true,
    pathRewrite: { "^/auth": "" },
  })
);

// Trajets (protégé)
app.use(
  "/trajets",
  authenticateToken,
  createProxyMiddleware({
    target: "http://trajet-service:3000",
    changeOrigin: true,
    pathRewrite: { "^/trajets": "" },
  })
);

// Trajet single route (protégé)
app.use(
  "/trajet",
  authenticateToken,
  createProxyMiddleware({
    target: "http://trajet-service:3000",
    changeOrigin: true,
    pathRewrite: { "^/trajet": "" },
  })
);

// Reservations (protégé)
app.use(
  "/reservation",
  authenticateToken,
  createProxyMiddleware({
    target: "http://reservation-service:3000",
    changeOrigin: true,
    pathRewrite: { "^/reservation": "" },
  })
);

// Démarrage
app.listen(PORT, "0.0.0.0", () => {
  console.log(`[OK] Gateway active sur le port ${PORT}`);
  console.log(`[OK] Documentation : http://localhost:${PORT}/api-docs`);
});