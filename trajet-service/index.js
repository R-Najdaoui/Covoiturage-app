const express = require("express");
const mongoose = require("mongoose");
const app = express();

app.use(express.json());

// Connexion à la base de données
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connecté à MongoDB"))
  .catch((err) => console.error("Erreur de connexion:", err));

// Modèle de données
const Trajet = mongoose.model("Trajet", {
  email: String,
  depart: String,
  destination: String,
  date: { type: Date, default: Date.now },
});

// Publication d'un trajet
app.post("/trajet", async (req, res) => {
  try {
    const trajet = new Trajet(req.body);
    await trajet.save();
    res.status(201).send(trajet);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Récupération de l'historique par utilisateur
app.get("/trajet/:email", async (req, res) => {
  try {
    const trajets = await Trajet.find({ email: req.params.email });
    res.json(trajets);
  } catch (error) {
    res.status(500).send(error);
  }
});

app.get('/trajet/check/:id', async (req, res) => {
    try {
        const trajet = await Trajet.findById(req.params.id);
        if (trajet) return res.sendStatus(200);
        res.sendStatus(404);
    } catch (error) {
        res.sendStatus(404);
    }
});

app.listen(3000, () => console.log("Trajet Service running on port 3000"));

app.get('/', (req, res) => {
    res.json({ 
        service: "Trajet Service", 
        status: "OK",
        message: "Bienvenue sur l'API des trajets sécurisée !" 
    });
});

app.post('/create', (req, res) => {
    res.json({ message: "Route de création de trajet bientôt disponible" });
});