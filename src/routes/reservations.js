const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const auth = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorizeMiddleware');

// Protected routes for Reservations management
router.post('/', auth, authorize(['CLIENT']), reservationController.createReservation);
router.get('/me', auth, authorize(['CLIENT']), reservationController.getMyReservations);
router.get('/institut', auth, authorize(['INSTITUT', 'ADMIN']), reservationController.getInstituteReservations);
router.put('/:id/status', auth, authorize(['INSTITUT', 'ADMIN']), reservationController.updateReservationStatus);
router.delete('/:id', auth, authorize(['CLIENT', 'ADMIN']), reservationController.cancelReservation);

module.exports = router;
