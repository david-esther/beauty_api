const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// 1. IMPORT DES ROUTES (Déplace-les ici en haut)
const authRoutes = require('./routes/auth');
const instituteRoutes = require('./routes/institutes');

const app = express();

// 2. MIDDLEWARES
app.use(cors()); 
app.use(express.json()); 

// 3. UTILISATION DES ROUTES (Ajoute-les ici)
app.use('/api/auth', authRoutes);
app.use('/api/institutes', instituteRoutes);
// 4. CONNEXION À MONGODB
const mongoURI = process.env.MONGO_URI;
mongoose.connect(mongoURI)
    .then(() => {
        console.log(" Félicitations ! Connecté à MongoDB ");
    })
    .catch((err) => {
        console.error("Erreur de connexion à MongoDB :", err);
    });

// 5. ROUTE DE TEST
app.get('/', (req, res) => {
    res.send("Le serveur BeautyCenter fonctionne parfaitement !");
});

// 6. LANCEMENT DU SERVEUR (Toujours en dernier)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(` Serveur lancé sur : http://localhost:${PORT}`);
});