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
  process.env.MONGO_URI ||
  "mongodb://mongodb-res:27017/reservation_db";

// Connexion à MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() =>
    console.log(
      "Connecté à MongoDB (Reservation Service)",
    ),
  )
  .catch((err) =>
    console.error(
      "Erreur Mongo Reservation :",
      err,
    ),
  );

// Création d'une réservation
app.post("/create", async (req, res) => {
  try {
    const { trajetId, placesReservees } = req.body;

    // Email injecté par la Gateway
    const passagerEmail =
      req.headers["x-user-email"];

    // Vérifie si le trajet existe
    const trajetRes = await axios.get(
      `http://trajet-service:3000/${trajetId}`,
    );

    const trajet = trajetRes.data;

    // Vérifie les places disponibles
    if (
      trajet.placesDisponibles <
      placesReservees
    ) {
      return res.status(400).json({
        message: "Plus assez de places !",
      });
    }

    // Création de la réservation
    const newRes = new Reservation({
      trajetId,
      passagerEmail,
      placesReservees,
    });

    await newRes.save();

    // Mise à jour du nombre de places
    await axios.patch(
      `http://trajet-service:3000/update-places/${trajetId}`,
      {
        nbPlaces: placesReservees,
      },
    );

    // Réponse de confirmation
    res.status(201).json({
      message:
        "Réservation confirmée et places mises à jour !",
      data: newRes,
    });
  } catch (err) {
    res.status(500).json({
      error: "Échec critique",
      details: err.message,
    });
  }
});

// Liste des réservations de l'utilisateur connecté
app.get("/mes-reservations", async (req, res) => {
  try {
    const email =
      req.headers["x-user-email"];

    const reservations =
      await Reservation.find({
        passagerEmail: email,
      });

    res.json(reservations);
  } catch (err) {
    res.status(500).json({
      error:
        "Erreur lors de la récupération des réservations",
    });
  }
});

// Démarrage du serveur
app.listen(3000, () =>
  console.log(
    "Reservation Service sur le port 3000",
  ),
);