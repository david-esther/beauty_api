const Institute = require('../models/institutes'); // Vérifie bien le nom du fichier model

// 1. RECUPERER TOUS LES INSTITUTS (Déjà fait par toi)
exports.getAllInstitutes = async (req, res) => {
  try {
    const { category } = req.query;
    let query = {};
    if (category) { query.category = category; }
    const institutes = await Institute.find(query).populate('owner', 'name');
    res.json(institutes);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// 2. RECUPERER UN SEUL INSTITUT (MANQUANT DANS TON CODE)
exports.getInstituteById = async (req, res) => {
  try {
    const institute = await Institute.findById(req.params.id);
    if (!institute) return res.status(404).json({ msg: "Institut non trouvé" });
    res.json(institute);
  } catch (err) { res.status(500).json({ error: "ID invalide" }); }
};

// 3. CREER UN INSTITUT (MANQUANT DANS TON CODE)
exports.createInstitute = async (req, res) => {
  try {
    const { name, category, address, image } = req.body;
    const newInst = new Institute({
      name,
      category,
      address,
      image,
      owner: req.user.id
    });
    await newInst.save();
    res.status(201).json(newInst);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// 4. AJOUTER UN SERVICE (Déjà fait par toi)
exports.addService = async (req, res) => {
  try {
    const { name, price, duration } = req.body;
    const institute = await Institute.findOne({ owner: req.user.id });
    if (!institute) return res.status(404).json({ msg: "Institut non trouvé" });
    institute.services.push({ name, price, duration });
    await institute.save();
    res.json(institute.services);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// 5. AJOUTER UN APPRENTI (Déjà fait par toi)
exports.addApprentice = async (req, res) => {
  try {
    const { name, age} = req.body;
    const institute = await Institute.findOne({ owner: req.user.id });
    if (!institute) return res.status(404).json({ msg: "Institut non trouvé" });
    institute.apprentices.push({ name, age });
    await institute.save();
    res.json(institute.apprentices);
  } catch (err) { res.status(500).json({ error: err.message }); }
};