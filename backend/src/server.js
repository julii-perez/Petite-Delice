const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDb } = require('./db');
const { seedIfEmpty } = require('./seed');

const authRoutes = require('./routes/auth.routes');
const recipesRoutes = require('./routes/recipes.routes');
const userDataRoutes = require('./routes/user-data.routes');
const adminRoutes = require('./routes/admin.routes');
const uploadRoutes = require('./routes/upload.routes');

const PORT = process.env.PORT || 3000;

async function start() {
  await getDb();
  seedIfEmpty();

  const app = express();
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '5mb' }));
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'Petite Délice API' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api', recipesRoutes);
  app.use('/api', userDataRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', uploadRoutes);

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: 'Error interno del servidor.' });
  });

  app.listen(PORT, () => {
    console.log(`Petite Délice Backend escuchando en http://localhost:${PORT}`);
  });
}

start().catch(err => {
  console.error('Error al iniciar el servidor:', err);
  process.exit(1);
});
