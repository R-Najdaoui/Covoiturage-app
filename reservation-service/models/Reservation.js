const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  trajetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  passagerEmail: { type: String, required: true },
  placesReservees: { type: Number, default: 1 },
  statut: { type: String, enum: ['confirmé', 'annulé'], default: 'confirmé' },
  dateReservation: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Reservation', reservationSchema);