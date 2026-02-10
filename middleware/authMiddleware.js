const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  // 1. Récupérer le token dans l'en-tête (header)
  const token = req.header('x-auth-token');

  // 2. Vérifier s'il n'y a pas de token
  if (!token) {
    return res.status(401).json({ msg: 'Pas de token, autorisation refusée' });
  }

  // 3. Valider le token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // On ajoute l'utilisateur à la requête
    next(); // On passe à la suite
  } catch (err) {
    res.status(401).json({ msg: 'Token non valide' });
  }
};