const express = require('express');
const router = express.Router();
const instituteController = require('../controllers/instituteController'); // Vérifie bien le chemin !
const auth = require('../middleware/authMiddleware');

// Si la ligne 8 crash, c'est que instituteController.getAllInstitutes n'existe pas
router.get('/', instituteController.getAllInstitutes); 

router.get('/:id', instituteController.getInstituteById);
router.post('/add', auth, instituteController.createInstitute);
router.post('/services', auth, instituteController.addService);
router.post('/apprentices', auth, instituteController.addApprentice);

module.exports = router;