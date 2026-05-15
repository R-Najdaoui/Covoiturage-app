const crypto = require('crypto');
if (typeof global.crypto === 'undefined') {
    global.crypto = crypto;
}

const express = require("express");

const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const app = express();
const PORT = 3000;

// Clé secrète JWT
const SECRET_KEY = process.env.JWT_SECRET;

// URI de connexion MongoDB
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://mongodb:27017/auth_db";

app.use(express.json());

// Vérifie la présence de la clé JWT
if (!SECRET_KEY) {
  console.error(
    "ERREUR CRITIQUE : JWT_SECRET n'est pas défini dans l'environnement.",
  );
  process.exit(1);
}

// Connexion à MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() =>
    console.log("Connecté à MongoDB (Auth Service)"),
  )
  .catch((err) =>
    console.error("Erreur Mongo Auth :", err),
  );

// Route principale
app.get("/", (req, res) => {
  res.send("Auth Service is Running");
});

// Endpoint d'inscription
app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Génère un salt pour le hachage
    const salt = await bcrypt.genSalt(10);

    // Hache le mot de passe
    const hashedPassword = await bcrypt.hash(
      password,
      salt,
    );

    // Création du nouvel utilisateur
    const newUser = new User({
      email,
      password: hashedPassword,
    });

    await newUser.save();

    console.log(`Nouvel utilisateur inscrit : ${email}`);

    res.status(201).json({
      message: "Utilisateur créé (sécurisé)",
    });
  } catch (err) {
    console.error("ERREUR REGISTER :", err);
    res.status(400).json({
      error: "Erreur ou email déjà pris",
    });
  }
});

// Endpoint de connexion
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Recherche de l'utilisateur par email
    const user = await User.findOne({ email });

    // Vérifie l'utilisateur et le mot de passe
    if (
      user &&
      (await bcrypt.compare(password, user.password))
    ) {
      // Génération du token JWT
      const token = jwt.sign(
        { email: user.email },
        SECRET_KEY,
        { expiresIn: "1h" },
      );

      return res.json({
        message: "Connexion réussie",
        token,
      });
    }

    res.status(401).json({
      message: "Identifiants invalides",
    });
  } catch (err) {
    console.error("ERREUR LOGIN :", err);
    res.status(500).json({
      error: "Erreur serveur",
    });
  }
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Auth Service écoute sur le port ${PORT}`);
});