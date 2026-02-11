const express = require('express');
const router = express.Router();
const apprentiController = require('../controllers/apprentiController');
const auth = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorizeMiddleware');

// Protected routes for Apprentis management
router.post('/', auth, authorize(['INSTITUT', 'ADMIN']), apprentiController.createApprenti);
router.get('/', apprentiController.getApprentis); // Public list for institute details
router.put('/:id', auth, authorize(['INSTITUT', 'ADMIN']), apprentiController.updateApprenti);
router.delete('/:id', auth, authorize(['INSTITUT', 'ADMIN']), apprentiController.deleteApprenti);

module.exports = router;
