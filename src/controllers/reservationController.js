const prisma = require('../utils/prismaClient');

// Create Reservation
exports.createReservation = async (req, res) => {
  try {
    const { serviceId, apprentiId, dateTime } = req.body;
    const clientId = req.user.id; // Client is the authenticated user

    // Basic validation: Check if service and apprenti exist and belong to the same institute
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });
    const apprenti = await prisma.apprenti.findUnique({
      where: { id: apprentiId },
    });

    if (!service || !apprenti || service.institutId !== apprenti.institutId) {
      return res.status(400).json({ msg: "Invalid service or apprenti selection." });
    }

    const newReservation = await prisma.reservation.create({
      data: {
        clientId,
        serviceId,
        apprentiId,
        dateTime: new Date(dateTime), // Convert to DateTime object
        status: 'PENDING', // Default status as per schema
      },
    });
    res.status(201).json(newReservation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get My Reservations
exports.getMyReservations = async (req, res) => {
  try {
    const clientId = req.user.id;
    const reservations = await prisma.reservation.findMany({
      where: { clientId },
      include: {
        service: {
          include: {
            institute: true,
          },
        },
        apprenti: true,
      },
    });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  };

// Get reservations for current institute owner (or admin)
exports.getInstituteReservations = async (req, res) => {
  try {
    const where = req.user.role === 'ADMIN'
      ? {}
      : {
          service: {
            institute: {
              userId: req.user.id,
            },
          },
        };

    const reservations = await prisma.reservation.findMany({
      where,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        service: {
          include: {
            institute: true,
          },
        },
        apprenti: true,
      },
      orderBy: {
        dateTime: 'asc',
      },
    });

    res.json(reservations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Reservation Status (Institut owner or Admin can update)
exports.updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // New status (ACCEPTED, REFUSED, COMPLETED, CANCELLED)

    // Validate status
    const validStatuses = ['PENDING', 'ACCEPTED', 'REFUSED', 'COMPLETED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ msg: "Invalid reservation status" });
    }

    // Check if user is Institute owner or Admin
    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: {
        service: {
          include: {
            institute: true,
          },
        },
      },
    });

    if (!reservation) {
      return res.status(404).json({ msg: "Reservation not found" });
    }

    // Authorization check
    if (req.user.role === 'INSTITUT' && reservation.service.institute.userId === req.user.id) {
      // Institute owner can update status for their institute's reservations
    } else if (req.user.role === 'ADMIN') {
      // Admin can update any reservation status
    } else {
      return res.status(403).json({ msg: "Forbidden: Not authorized to update this reservation status" });
    }

    const updatedReservation = await prisma.reservation.update({
      where: { id },
      data: { status },
    });
    res.json(updatedReservation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Cancel Reservation (Client or Admin can cancel)
exports.cancelReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const clientId = req.user.id;

    const reservation = await prisma.reservation.findUnique({
      where: { id },
    });

    if (!reservation) {
      return res.status(404).json({ msg: "Reservation not found" });
    }

    // Authorization check: only client who made the reservation or admin can cancel
    if (reservation.clientId !== clientId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ msg: "Forbidden: Not authorized to cancel this reservation" });
    }

    const cancelledReservation = await prisma.reservation.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
    res.json(cancelledReservation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
