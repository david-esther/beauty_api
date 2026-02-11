require("dotenv").config();
const bcrypt = require("bcryptjs");
const prisma = require("../src/utils/prismaClient");

const shouldReset = process.argv.includes("--reset");

const usersSeed = [
  {
    email: "admin@beauty.com",
    name: "Super Admin",
    role: "ADMIN",
    status: "ACTIVE",
    phone: "+22890000001",
    password: "Admin1234!",
  },
  {
    email: "client1@beauty.com",
    name: "Afi Mensah",
    role: "CLIENT",
    status: "ACTIVE",
    phone: "+22890111111",
    password: "Client1234!",
  },
  {
    email: "client2@beauty.com",
    name: "Kossi Lawson",
    role: "CLIENT",
    status: "ACTIVE",
    phone: "+22890222222",
    password: "Client1234!",
  },
  {
    email: "client3@beauty.com",
    name: "Sika Amavi",
    role: "CLIENT",
    status: "SUSPENDED",
    phone: "+22890333333",
    password: "Client1234!",
  },
  {
    email: "institut1@beauty.com",
    name: "Abla Azia",
    role: "INSTITUT",
    status: "ACTIVE",
    phone: "+22890444444",
    password: "Institut1234!",
  },
  {
    email: "institut2@beauty.com",
    name: "Koffi Mensah",
    role: "INSTITUT",
    status: "ACTIVE",
    phone: "+22890555555",
    password: "Institut1234!",
  },
  {
    email: "institut3@beauty.com",
    name: "Yao Dovi",
    role: "INSTITUT",
    status: "ACTIVE",
    phone: "+22890666666",
    password: "Institut1234!",
  },
];

async function upsertUser(user) {
  const passwordHash = await bcrypt.hash(user.password, 10);

  return prisma.user.upsert({
    where: { email: user.email },
    update: {
      name: user.name,
      role: user.role,
      status: user.status,
      phone: user.phone,
      password: passwordHash,
    },
    create: {
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      phone: user.phone,
      password: passwordHash,
    },
  });
}

async function ensureInstitute(userId, data) {
  const existing = await prisma.institute.findUnique({ where: { userId } });
  if (existing) {
    return prisma.institute.update({
      where: { id: existing.id },
      data,
    });
  }
  return prisma.institute.create({
    data: {
      ...data,
      userId,
    },
  });
}

async function clearInstituteData(instituteId) {
  const services = await prisma.service.findMany({
    where: { institutId: instituteId },
    select: { id: true },
  });
  const apprentis = await prisma.apprenti.findMany({
    where: { institutId: instituteId },
    select: { id: true },
  });

  const serviceIds = services.map((s) => s.id);
  const apprentiIds = apprentis.map((a) => a.id);

  if (serviceIds.length > 0 || apprentiIds.length > 0) {
    await prisma.reservation.deleteMany({
      where: {
        OR: [{ serviceId: { in: serviceIds } }, { apprentiId: { in: apprentiIds } }],
      },
    });
  }

  await prisma.service.deleteMany({ where: { institutId: instituteId } });
  await prisma.apprenti.deleteMany({ where: { institutId: instituteId } });
}

async function seed() {
  console.log("Seeding started...");

  if (shouldReset) {
    console.log("Reset mode enabled: deleting existing reservations/institute data...");
    await prisma.reservation.deleteMany({});
    await prisma.service.deleteMany({});
    await prisma.apprenti.deleteMany({});
    await prisma.institute.deleteMany({});
  }

  const usersByEmail = {};
  for (const user of usersSeed) {
    usersByEmail[user.email] = await upsertUser(user);
  }

  const institute1 = await ensureInstitute(usersByEmail["institut1@beauty.com"].id, {
    name: "Lome Beauty Palace",
    description: "Salon premium coiffure et esthetique.",
    address: "Boulevard de la Paix",
    city: "Lome",
    logo: null,
    status: "APPROVED",
  });

  const institute2 = await ensureInstitute(usersByEmail["institut2@beauty.com"].id, {
    name: "Le Ciseau d'Or",
    description: "Barbier moderne et soins visage.",
    address: "Rue du Marche",
    city: "Lome",
    logo: null,
    status: "APPROVED",
  });

  const institute3 = await ensureInstitute(usersByEmail["institut3@beauty.com"].id, {
    name: "Akouma Beauty Studio",
    description: "Nouveau salon en attente de validation.",
    address: "Avenue de la Liberation",
    city: "Kara",
    logo: null,
    status: "PENDING",
  });

  await clearInstituteData(institute1.id);
  await clearInstituteData(institute2.id);
  await clearInstituteData(institute3.id);

  const [i1S1, i1S2, i1S3] = await Promise.all([
    prisma.service.create({
      data: {
        institutId: institute1.id,
        name: "Tresse Africaine",
        category: "Coiffure",
        description: "Tresses avec finition premium.",
        price: 12000,
        duration: "02:00",
      },
    }),
    prisma.service.create({
      data: {
        institutId: institute1.id,
        name: "Manucure Complete",
        category: "Onglerie",
        description: "Soin complet mains et ongles.",
        price: 8000,
        duration: "01:00",
      },
    }),
    prisma.service.create({
      data: {
        institutId: institute1.id,
        name: "Soin Visage",
        category: "Esthetique",
        description: "Nettoyage et hydratation profonde.",
        price: 10000,
        duration: "00:50",
      },
    }),
  ]);

  const [i2S1, i2S2] = await Promise.all([
    prisma.service.create({
      data: {
        institutId: institute2.id,
        name: "Coupe Homme",
        category: "Barbier",
        description: "Coupe moderne et precise.",
        price: 5000,
        duration: "00:30",
      },
    }),
    prisma.service.create({
      data: {
        institutId: institute2.id,
        name: "Rasage Premium",
        category: "Barbier",
        description: "Rasage complet et soin apres-rasage.",
        price: 6000,
        duration: "00:35",
      },
    }),
  ]);

  const [i1A1, i1A2, i2A1, i2A2] = await Promise.all([
    prisma.apprenti.create({
      data: {
        institutId: institute1.id,
        name: "Nadia",
        specialty: "Tresses",
        bio: "Specialiste des tresses creatives.",
        experienceYears: 4,
      },
    }),
    prisma.apprenti.create({
      data: {
        institutId: institute1.id,
        name: "Mireille",
        specialty: "Esthetique",
        bio: "Experte en soin du visage.",
        experienceYears: 3,
      },
    }),
    prisma.apprenti.create({
      data: {
        institutId: institute2.id,
        name: "Junior",
        specialty: "Coupe Homme",
        bio: "Barbier meticuleux et rapide.",
        experienceYears: 5,
      },
    }),
    prisma.apprenti.create({
      data: {
        institutId: institute2.id,
        name: "Komlan",
        specialty: "Rasage",
        bio: "Maîtrise des finitions premium.",
        experienceYears: 2,
      },
    }),
  ]);

  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;

  await prisma.reservation.createMany({
    data: [
      {
        clientId: usersByEmail["client1@beauty.com"].id,
        serviceId: i1S1.id,
        apprentiId: i1A1.id,
        dateTime: new Date(now.getTime() + dayMs),
        status: "PENDING",
      },
      {
        clientId: usersByEmail["client1@beauty.com"].id,
        serviceId: i1S2.id,
        apprentiId: i1A2.id,
        dateTime: new Date(now.getTime() + 2 * dayMs),
        status: "ACCEPTED",
      },
      {
        clientId: usersByEmail["client2@beauty.com"].id,
        serviceId: i2S1.id,
        apprentiId: i2A1.id,
        dateTime: new Date(now.getTime() - 5 * dayMs),
        status: "COMPLETED",
      },
      {
        clientId: usersByEmail["client2@beauty.com"].id,
        serviceId: i2S2.id,
        apprentiId: i2A2.id,
        dateTime: new Date(now.getTime() - 2 * dayMs),
        status: "REFUSED",
      },
      {
        clientId: usersByEmail["client3@beauty.com"].id,
        serviceId: i1S3.id,
        apprentiId: i1A2.id,
        dateTime: new Date(now.getTime() + 3 * dayMs),
        status: "CANCELLED",
      },
    ],
  });

  console.log("");
  console.log("Seed completed.");
  console.log("");
  console.log("Test accounts:");
  console.log("ADMIN    -> admin@beauty.com / Admin1234!");
  console.log("INSTITUT -> institut1@beauty.com / Institut1234!");
  console.log("INSTITUT -> institut2@beauty.com / Institut1234!");
  console.log("INSTITUT -> institut3@beauty.com / Institut1234! (pending institute)");
  console.log("CLIENT   -> client1@beauty.com / Client1234!");
  console.log("CLIENT   -> client2@beauty.com / Client1234!");
  console.log("CLIENT   -> client3@beauty.com / Client1234! (suspended)");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
