const jwt = require('jsonwebtoken');

function getTokenFromCookie(req) {
  const rawCookie = req.headers.cookie;
  if (!rawCookie) return null;

  const tokenCookie = rawCookie
    .split(';')
    .map((chunk) => chunk.trim())
    .find((chunk) => chunk.startsWith('token='));

  if (!tokenCookie) return null;
  return decodeURIComponent(tokenCookie.slice('token='.length));
}

module.exports = function (req, res, next) {
  const authHeader = req.header('authorization');
  const bearerToken = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length)
    : null;

  const headerToken = req.header('x-auth-token');
  const cookieToken = getTokenFromCookie(req);
  const token = bearerToken || headerToken || cookieToken;

  if (!token) {
    return res.status(401).json({ msg: 'Pas de token, autorisation refusee' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token non valide' });
  }
};
