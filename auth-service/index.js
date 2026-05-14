const express = require('express');
const app = express();
const PORT = 3000;
const jwt = require('jsonwebtoken');
const SECRET_KEY = process.env.JWT_SECRET;

app.use(express.json());

if (!SECRET_KEY) {
    console.error("ERREUR CRITIQUE : JWT_SECRET n'est pas défini dans l'environnement.");
    process.exit(1);
}

// Simulation d'une base de données
const users = [];

app.get('/', (req, res) => {
    res.send('Auth Service is Running');
});

// Endpoint: Inscription
app.post('/register', (req, res) => {
    const { email, password } = req.body;
    users.push({ email, password });
    console.log(`Nouvel utilisateur inscrit: ${email}`);
    res.status(201).json({ message: "Utilisateur créé avec succès" });
});

// Endpoint: Login
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        const token = jwt.sign({ email: user.email }, SECRET_KEY, { expiresIn: '1h' });
        res.json({ message: "Connexion réussie", token });
    } else {
        res.status(401).json({ message: "Identifiants invalides" });
    }
});

app.listen(PORT, () => {
    console.log(`Auth Service écoute sur le port ${PORT}`);
});