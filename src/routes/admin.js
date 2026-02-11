const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/authMiddleware'); // For authentication
const authorize = require('../middleware/authorizeMiddleware'); // For authorization (Role-Based Access Control)

// All Admin routes require authentication and ADMIN role
router.get('/users', auth, authorize(['ADMIN']), adminController.getAllUsers);
router.put('/instituts/:id/validate', auth, authorize(['ADMIN']), adminController.validateInstitute);
router.delete('/users/:id', auth, authorize(['ADMIN']), adminController.suspendUser);

module.exports = router;
