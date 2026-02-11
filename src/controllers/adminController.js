const prisma = require('../utils/prismaClient'); // Import prisma client

// Get All Users (Admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true, // Include status field
        phone: true,
        createdAt: true,
      },
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Validate Institute (Admin only)
exports.validateInstitute = async (req, res) => {
  try {
    const { id } = req.params; // Institute ID
    const updatedInstitute = await prisma.institute.update({
      where: { id },
      data: { status: 'APPROVED' }, // Set status to APPROVED
    });
    res.json(updatedInstitute);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Suspend User (Admin only)
exports.suspendUser = async (req, res) => {
  try {
    const { id } = req.params; // User ID

    // Prevent admin from suspending themselves
    if (req.user.id === id) {
      return res.status(403).json({ msg: "Admin cannot suspend their own account." });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { status: 'SUSPENDED' }, // Set status to SUSPENDED
    });
    res.json(updatedUser);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
