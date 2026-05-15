const crypto = require("crypto");
if (typeof global.crypto === "undefined") {
  global.crypto = crypto;
}

const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios");
const Reservation = require("./models/Reservation");

const app = express();
app.use(express.json());

// URI de connexion MongoDB
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://mongodb-res:27017/reservation_db";

// Connexion à MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() =>
    console.log("Connecté à MongoDB (Reservation Service)"),
  )
  .catch((err) =>
    console.error("Erreur Mongo Reservation :", err),
  );

// Création d'une réservation
app.post("/create", async (req, res) => {
  try {
    const { trajetId, placesReservees } = req.body;

    // Email injecté par la Gateway
    const passagerEmail = req.headers["x-user-email"];

    // Vérifie si le trajet existe
    const trajetResponse = await axios.get(
      `http://trajet-service:3000/${trajetId}`,
    );

    const trajet = trajetResponse.data;

    // Vérifie la disponibilité des places
    if (trajet.placesDisponibles < placesReservees) {
      return res.status(400).json({
        message:
          "Plus assez de places disponibles !",
      });
    }

    // Création de la réservation
    const newReservation = new Reservation({
      trajetId,
      passagerEmail,
      placesReservees,
    });

    await newReservation.save();

    // Réponse de confirmation
    res.status(201).json({
      message: "Réservation confirmée !",
      data: newReservation,
    });
  } catch (err) {
    const status = err.response
      ? err.response.status
      : 500;

    const message = err.response
      ? "Trajet inexistant ou indisponible"
      : err.message;

    res.status(status).json({
      error: "Échec de la réservation",
      details: message,
    });
  }
});

// Démarrage du serveur
app.listen(3000, () =>
  console.log("Reservation Service sur le port 3000"),
);