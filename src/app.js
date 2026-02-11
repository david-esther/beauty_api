const express = require('express');
const cors = require('cors');
require('dotenv').config();

// 1. IMPORT DES ROUTES
const authRoutes = require('./routes/auth');
const instituteRoutes = require('./routes/institutes');
const apprentisRoutes = require('./routes/apprentis');
const servicesRoutes = require('./routes/services');
const reservationRoutes = require('./routes/reservations');
const adminRoutes = require('./routes/admin');

const app = express();

const allowedOrigins = (
  process.env.FRONTEND_URLS ||
  process.env.FRONTEND_URL ||
  'http://localhost:3000,http://localhost:3001'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// 2. MIDDLEWARES
app.use(cors({
  origin: (origin, callback) => {
    const isLocalhostDev =
      !!origin &&
      /^http:\/\/localhost:\d+$/.test(origin) &&
      process.env.NODE_ENV !== 'production';

    if (!origin || isLocalhostDev || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    // Do not throw here, otherwise browser receives opaque CORS/500 errors.
    callback(null, false);
  },
  credentials: true,
}));
app.use(express.json());

// 3. UTILISATION DES ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/institutes', instituteRoutes);
app.use('/api/apprentis', apprentisRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/admin', adminRoutes);

// 4. ROUTE DE TEST
app.get('/', (req, res) => {
    res.send("Le serveur BeautyCenter fonctionne parfaitement !");
});

module.exports = app;
