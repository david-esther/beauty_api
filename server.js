const app = require('./src/app');
const prisma = require('./src/utils/prismaClient'); // Import prisma client
require('dotenv').config();

const PORT = process.env.PORT || 5000;

// Connect to database and then start the server
prisma.$connect()
    .then(() => {
        console.log("Félicitations ! Connecté à PostgreSQL avec Prisma");
        app.listen(PORT, () => {
            console.log(`Serveur lancé sur : http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Erreur de connexion à PostgreSQL avec Prisma :", err);
        process.exit(1); // Exit process if database connection fails
    });