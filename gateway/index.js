const express = require('express');
const proxy = require('express-http-proxy');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
const PORT = 8000;

// --- Configuration de Swagger ---
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API de Covoiturage Cloud Native',
            version: '1.0.0',
            description: 'Documentation centralisée des microservices (Authentification, Trajets, Réservations)',
        },
        servers: [
            {
                url: 'http://localhost:8000',
                description: 'Port de la Gateway',
            },
        ],
    },
    // Chemin vers la documentation de l'API
    apis: ['./index.js'], 
};

const specs = swaggerJsdoc(swaggerOptions);

// Journalisation des requêtes entrantes
app.use((req, res, next) => {
    console.log(`[Gateway] : ${req.method} sur ${req.url}`);
    next();
});

// Route dédiée à la documentation
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs));

// Redirection vers les microservices correspondants
app.use('/auth', proxy('http://auth-service:3000'));
app.use('/trajets', proxy('http://trajet-service:3000'));
app.use('/reservations', proxy('http://reservation-service:3000'));

app.get('/', (req, res) => {
    res.json({ 
        message: "API Gateway active",
        documentation: "Consultez /docs pour tester l’API"
    });
});

app.listen(PORT, () => {
    console.log(`[OK] Gateway principale active sur le port ${PORT}`);
    console.log(`[OK] Documentation accessible sur http://localhost:${PORT}/docs`);
});