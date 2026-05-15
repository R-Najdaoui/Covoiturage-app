if (typeof global.crypto === "undefined") {
  global.crypto = require("crypto");
}

const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const Joi = require("joi");
const Trajet = require("./models/Trajet");

const app = express();
const PORT = 3000;

// URI de connexion MongoDB
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb://mongodb:27017/trajet_db";

app.use(express.json());

// Schéma de validation Joi
const trajetValidationSchema = Joi.object({
  depart: Joi.string()
    .min(2)
    .max(50)
    .required(),

  arrivee: Joi.string()
    .min(2)
    .max(50)
    .required(),

  placesDisponibles: Joi.number()
    .integer()
    .min(1)
    .max(10)
    .required(),
});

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

  // Validation des données
  const { error } =
    trajetValidationSchema.validate(
      req.body,
    );

  if (error) {
    return res.status(400).json({
      error: "Données invalides",
      details: error.details[0].message,
    });
  }

  try {
    const {
      depart,
      arrivee,
      placesDisponibles,
    } = req.body;

    // Email récupéré depuis la Gateway
    const conducteurEmail =
      req.headers["x-user-email"];

    const nouveauTrajet = new Trajet({
      depart,
      arrivee,
      placesDisponibles,
      conducteurEmail,
    });

    await nouveauTrajet.save();

    res.status(201).json(nouveauTrajet);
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

// Liste des trajets par utilisateur
app.get("/by-user/:email", async (req, res) => {
  try {
    const trajets = await Trajet.find({
      conducteurEmail: req.params.email,
    });

    res.json(trajets);
  } catch (error) {
    res.status(500).json({
      error:
        "Erreur lors de la récupération des trajets utilisateur",
    });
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