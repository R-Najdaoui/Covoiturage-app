const mongoose = require('mongoose');

const trajetSchema = new mongoose.Schema({
    depart: { type: String, required: true },
    destination: { type: String, required: true },
    date: { type: Date, required: true },
    prix: { type: Number, required: true },
    conducteurEmail: { type: String, required: true },
    placesDisponibles: { type: Number, default: 4 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Trajet', trajetSchema);