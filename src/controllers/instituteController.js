const prisma = require('../utils/prismaClient');

// RECUPERER TOUS LES INSTITUTS
exports.getAllInstitutes = async (req, res) => {
  try {
    const { category, city } = req.query;
    const whereClause = {};

    if (city) {
      whereClause.city = {
        contains: city,
        mode: 'insensitive',
      };
    }

    if (category) {
      whereClause.services = {
        some: {
          category: {
            equals: category,
            mode: 'insensitive',
          },
        },
      };
    }

    const institutes = await prisma.institute.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        apprentis: true,
        services: true,
      },
    });

    res.json(institutes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// RECUPERER UN SEUL INSTITUT
exports.getInstituteById = async (req, res) => {
  try {
    const institute = await prisma.institute.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        apprentis: true,
        services: true,
      },
    });

    if (!institute) return res.status(404).json({ msg: 'Institut non trouve' });
    res.json(institute);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREER UN INSTITUT
exports.createInstitute = async (req, res) => {
  try {
    const { name, description, address, city, logo } = req.body;
    const newInstitute = await prisma.institute.create({
      data: {
        name,
        description,
        address,
        city,
        logo,
        userId: req.user.id,
        status: 'PENDING',
      },
    });

    res.status(201).json(newInstitute);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// AJOUTER UN SERVICE SUR UN INSTITUT
exports.addService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, description, price, duration } = req.body;

    const institute = await prisma.institute.findUnique({ where: { id } });
    if (!institute) return res.status(404).json({ msg: 'Institut non trouve' });

    if (req.user.role !== 'ADMIN' && institute.userId !== req.user.id) {
      return res.status(403).json({ msg: 'Forbidden: Not authorized to add services to this institute' });
    }

    const newService = await prisma.service.create({
      data: {
        name,
        category,
        description,
        price,
        duration,
        institutId: institute.id,
      },
    });

    res.status(201).json(newService);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// AJOUTER UN APPRENTI SUR UN INSTITUT
exports.addApprentice = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, specialty, bio, photo, experienceYears } = req.body;

    const institute = await prisma.institute.findUnique({ where: { id } });
    if (!institute) return res.status(404).json({ msg: 'Institut non trouve' });

    if (req.user.role !== 'ADMIN' && institute.userId !== req.user.id) {
      return res.status(403).json({ msg: 'Forbidden: Not authorized to add apprentices to this institute' });
    }

    const newApprenti = await prisma.apprenti.create({
      data: {
        name,
        specialty,
        bio,
        photo,
        experienceYears,
        institutId: institute.id,
      },
    });

    res.status(201).json(newApprenti);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE UN INSTITUT
exports.updateInstitute = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, address, city, logo } = req.body;

    const institute = await prisma.institute.findUnique({ where: { id } });
    if (!institute) {
      return res.status(404).json({ msg: 'Institut non trouve' });
    }
    if (req.user.role !== 'ADMIN' && institute.userId !== req.user.id) {
      return res.status(403).json({ msg: 'Forbidden: Not authorized to update this institute' });
    }

    const updatedInstitute = await prisma.institute.update({
      where: { id },
      data: {
        name,
        description,
        address,
        city,
        logo,
      },
    });

    res.json(updatedInstitute);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE UN INSTITUT
exports.deleteInstitute = async (req, res) => {
  try {
    const { id } = req.params;

    const institute = await prisma.institute.findUnique({ where: { id } });
    if (!institute) {
      return res.status(404).json({ msg: 'Institut non trouve' });
    }
    if (req.user.role !== 'ADMIN' && institute.userId !== req.user.id) {
      return res.status(403).json({ msg: 'Forbidden: Not authorized to delete this institute' });
    }

    const services = await prisma.service.findMany({ where: { institutId: id }, select: { id: true } });
    const apprentis = await prisma.apprenti.findMany({ where: { institutId: id }, select: { id: true } });

    const serviceIds = services.map((s) => s.id);
    const apprentiIds = apprentis.map((a) => a.id);

    await prisma.reservation.deleteMany({
      where: {
        OR: [
          { serviceId: { in: serviceIds } },
          { apprentiId: { in: apprentiIds } },
        ],
      },
    });

    await prisma.apprenti.deleteMany({ where: { institutId: id } });
    await prisma.service.deleteMany({ where: { institutId: id } });

    const deletedInstitute = await prisma.institute.delete({ where: { id } });

    res.json({ msg: 'Institut supprime', institute: deletedInstitute });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
