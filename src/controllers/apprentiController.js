const prisma = require('../utils/prismaClient'); // Import prisma client

// Create Apprenti
exports.createApprenti = async (req, res) => {
  try {
    const { institutId, name, specialty, bio, photo, experienceYears } = req.body;

    const institute = await prisma.institute.findUnique({ where: { id: institutId } });
    if (!institute) {
      return res.status(404).json({ msg: "Institute not found" });
    }
    if (req.user.role !== 'ADMIN' && institute.userId !== req.user.id) {
      return res.status(403).json({ msg: "Forbidden: Not authorized to add apprentis to this institute" });
    }

    const newApprenti = await prisma.apprenti.create({
      data: {
        institutId,
        name,
        specialty,
        bio,
        photo,
        experienceYears,
      },
    });
    res.status(201).json(newApprenti);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get Apprentis (with optional institutId filter)
exports.getApprentis = async (req, res) => {
  try {
    const { institutId } = req.query;
    const where = institutId ? { institutId } : {};
    const apprentis = await prisma.apprenti.findMany({ where });
    res.json(apprentis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Apprenti
exports.updateApprenti = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, specialty, bio, photo, experienceYears } = req.body;

    const existingApprenti = await prisma.apprenti.findUnique({
      where: { id },
      include: {
        institute: true,
      },
    });

    if (!existingApprenti) {
      return res.status(404).json({ msg: "Apprenti not found" });
    }
    if (req.user.role !== 'ADMIN' && existingApprenti.institute.userId !== req.user.id) {
      return res.status(403).json({ msg: "Forbidden: Not authorized to update this apprenti" });
    }

    const updatedApprenti = await prisma.apprenti.update({
      where: { id },
      data: {
        name,
        specialty,
        bio,
        photo,
        experienceYears,
      },
    });
    res.json(updatedApprenti);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete Apprenti
exports.deleteApprenti = async (req, res) => {
  try {
    const { id } = req.params;

    const existingApprenti = await prisma.apprenti.findUnique({
      where: { id },
      include: {
        institute: true,
      },
    });

    if (!existingApprenti) {
      return res.status(404).json({ msg: "Apprenti not found" });
    }
    if (req.user.role !== 'ADMIN' && existingApprenti.institute.userId !== req.user.id) {
      return res.status(403).json({ msg: "Forbidden: Not authorized to delete this apprenti" });
    }

    await prisma.apprenti.delete({ where: { id } });
    res.json({ msg: "Apprenti supprimé" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
