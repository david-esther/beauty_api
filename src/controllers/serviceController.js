const prisma = require('../utils/prismaClient');

// Create Service
exports.createService = async (req, res) => {
  try {
    const { institutId, name, category, description, price, duration } = req.body;

    const institute = await prisma.institute.findUnique({ where: { id: institutId } });
    if (!institute) {
      return res.status(404).json({ msg: "Institute not found" });
    }
    if (req.user.role !== 'ADMIN' && institute.userId !== req.user.id) {
      return res.status(403).json({ msg: "Forbidden: Not authorized to add services to this institute" });
    }

    const newService = await prisma.service.create({
      data: {
        institutId,
        name,
        category,
        description,
        price,
        duration,
      },
    });
    res.status(201).json(newService);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get Services (with optional institutId filter)
exports.getServices = async (req, res) => {
  try {
    const { institutId } = req.query;
    const where = institutId ? { institutId } : {};
    const services = await prisma.service.findMany({ where });
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Service
exports.updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, description, price, duration } = req.body;

    const existingService = await prisma.service.findUnique({
      where: { id },
      include: {
        institute: true,
      },
    });

    if (!existingService) {
      return res.status(404).json({ msg: "Service not found" });
    }
    if (req.user.role !== 'ADMIN' && existingService.institute.userId !== req.user.id) {
      return res.status(403).json({ msg: "Forbidden: Not authorized to update this service" });
    }

    const updatedService = await prisma.service.update({
      where: { id },
      data: {
        name,
        category,
        description,
        price,
        duration,
      },
    });
    res.json(updatedService);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete Service
exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const existingService = await prisma.service.findUnique({
      where: { id },
      include: {
        institute: true,
      },
    });

    if (!existingService) {
      return res.status(404).json({ msg: "Service not found" });
    }
    if (req.user.role !== 'ADMIN' && existingService.institute.userId !== req.user.id) {
      return res.status(403).json({ msg: "Forbidden: Not authorized to delete this service" });
    }

    await prisma.service.delete({ where: { id } });
    res.json({ msg: "Service supprimé" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
