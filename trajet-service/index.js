if (typeof global.crypto === "undefined") {
  global.crypto = require("crypto");
}

const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const Trajet = require("./models/Trajet");

const app = express();
const PORT = 3000;

// URI de connexion MongoDB
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb://mongodb:27017/trajet_db";

app.use(express.json());

// Connexion à MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() =>
    console.log(
      "Connecté à MongoDB (Trajet Service)",
    ),
  )
  .catch((err) =>
    console.error(
      "Erreur de connexion MongoDB :",
      err,
    ),
  );

// Route principale du service
app.get("/", (req, res) => {
  res.json({
    service: "Trajet Service",
    status: "OK",
    message:
      "Bienvenue sur l'API des trajets sécurisée !",
  });
});

// Création d’un trajet
app.post("/create", async (req, res) => {
  console.log("Headers reçus :", req.headers);
  console.log("Body reçu :", req.body);

  try {
    const {
      depart,
      destination,
      date,
      prix,
      placesDisponibles,
    } = req.body;

    // Email récupéré depuis la Gateway
    const conducteurEmail =
      req.headers["x-user-email"];

    const nouveauTrajet = new Trajet({
      depart,
      destination,
      date,
      prix,
      placesDisponibles,
      conducteurEmail,
    });

    await nouveauTrajet.save();

    res.status(201).json({
      message: "Trajet créé avec succès",
      trajet: nouveauTrajet,
    });
  } catch (error) {
    console.error(
      "Détail de l'erreur :",
      error,
    );

    res.status(500).json({
      error:
        "Erreur lors de la création du trajet",
      details: error.message,
    });
  }
});

// Liste de tous les trajets
app.get("/all", async (req, res) => {
  try {
    const trajets = await Trajet.find();

    res.json(trajets);
  } catch (error) {
    res.status(500).json({
      error:
        "Erreur lors de la récupération des trajets",
    });
  }
});

// Historique des trajets par email
app.get("/trajet/:email", async (req, res) => {
  try {
    const trajets = await Trajet.find({
      conducteurEmail: req.params.email,
    });

    res.json(trajets);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Vérification de l’existence d’un trajet
app.get("/trajet/check/:id", async (req, res) => {
  try {
    const trajet = await Trajet.findById(
      req.params.id,
    );

    if (trajet) {
      return res.sendStatus(200);
    }

    res.sendStatus(404);
  } catch (error) {
    res.sendStatus(404);
  }
});

// Récupération d’un trajet par ID
app.get("/:id", async (req, res) => {
  try {
    const trajet = await Trajet.findById(
      req.params.id,
    );

    if (!trajet) {
      return res.status(404).json({
        message: "Trajet non trouvé",
      });
    }

    res.json(trajet);
  } catch (err) {
    res.status(500).json({
      error:
        "Erreur lors de la récupération du trajet",
    });
  }
});

// Mise à jour du nombre de places disponibles
app.patch("/update-places/:id", async (req, res) => {
  try {
    const { nbPlaces } = req.body;

    const trajet = await Trajet.findById(
      req.params.id,
    );

    if (trajet) {
      trajet.placesDisponibles -= nbPlaces;

      await trajet.save();

      return res.json({
        message: "Places mises à jour",
      });
    }

    res.status(404).send("Trajet non trouvé");
  } catch (err) {
    res.status(500).send(
      "Erreur mise à jour",
    );
  }
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(
    `Trajet Service écoute sur le port ${PORT}`,
  );
});