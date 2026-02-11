const express = require('express');
const router = express.Router();
const instituteController = require('../controllers/instituteController');
const auth = require('../middleware/authMiddleware'); // Middleware for authentication
const authorize = require('../middleware/authorizeMiddleware');

// Public routes
router.get('/', instituteController.getAllInstitutes);
router.get('/:id', instituteController.getInstituteById);

// Protected routes (require authentication)
// POST /api/instituts - Create an institute (for an authenticated user)
router.post('/', auth, authorize(['INSTITUT', 'ADMIN']), instituteController.createInstitute);

// PUT /api/instituts/:id - Update an institute
router.put('/:id', auth, authorize(['INSTITUT', 'ADMIN']), instituteController.updateInstitute);

// DELETE /api/instituts/:id - Delete an institute
router.delete('/:id', auth, authorize(['INSTITUT', 'ADMIN']), instituteController.deleteInstitute);

// POST /api/instituts/:id/services - Add a service to an institute
router.post('/:id/services', auth, authorize(['INSTITUT', 'ADMIN']), instituteController.addService);

// POST /api/instituts/:id/apprentis - Add an apprentice to an institute
router.post('/:id/apprentis', auth, authorize(['INSTITUT', 'ADMIN']), instituteController.addApprentice);

module.exports = router;
