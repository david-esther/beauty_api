const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController'); // On importe le contrôleur

// Les routes utilisent maintenant les fonctions du contrôleur
router.post('/register', authController.register);
router.post('/login', authController.login);

module.exports = router;