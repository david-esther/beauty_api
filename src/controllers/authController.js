const prisma = require('../utils/prismaClient');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const buildAuthCookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 24 * 60 * 60 * 1000,
});

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  role: user.role,
});

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    const normalizedRole = typeof role === 'string' ? role.toUpperCase() : 'CLIENT';
    const safeRole = ['CLIENT', 'INSTITUT'].includes(normalizedRole) ? normalizedRole : 'CLIENT';

    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) return res.status(400).json({ msg: 'Cet utilisateur existe deja' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: safeRole,
        phone,
      },
    });

    const token = jwt.sign(
      { id: newUser.id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.cookie('token', token, buildAuthCookieOptions());
    res.status(201).json({ user: sanitizeUser(newUser) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ msg: 'Utilisateur non trouve' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Mot de passe incorrect' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.cookie('token', token, buildAuthCookieOptions());
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, role: true },
    });

    if (!user) {
      return res.status(404).json({ msg: 'Utilisateur non trouve' });
    }

    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.logout = async (req, res) => {
  res.clearCookie('token', buildAuthCookieOptions());
  res.json({ msg: 'Deconnecte' });
};
