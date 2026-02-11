const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const auth = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorizeMiddleware');

// Protected routes for Services management
router.post('/', auth, authorize(['INSTITUT', 'ADMIN']), serviceController.createService);
router.get('/', serviceController.getServices); // Public list for exploration
router.put('/:id', auth, authorize(['INSTITUT', 'ADMIN']), serviceController.updateService);
router.delete('/:id', auth, authorize(['INSTITUT', 'ADMIN']), serviceController.deleteService);

module.exports = router;
