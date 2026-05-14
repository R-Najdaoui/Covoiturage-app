const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');
const app = express();

app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Reservation DB Connected'))
    .catch(err => console.error(err));

const Reservation = mongoose.model('Reservation', {
    trajetId: String,
    passagerEmail: String,
    dateReservation: { type: Date, default: Date.now }
});

// Route pour réserver une place
app.post('/reservation', async (req, res) => {
    const { trajetId, passagerEmail } = req.body;

    try {
        // Validation inter-service : On vérifie si le trajet existe
        // Note: 'trajet-service' est le nom du container Docker
        const trajetResponse = await axios.get(`http://trajet-service:3000/trajet/check/${trajetId}`);
        
        if (trajetResponse.status === 200) {
            const reservation = new Reservation({ trajetId, passagerEmail });
            await reservation.save();
            res.status(201).json(reservation);
        }
    } catch (error) {
        res.status(404).json({ message: "Trajet non trouvé, réservation impossible" });
    }
});

app.listen(3000, () => console.log('Reservation Service running on port 3000'));