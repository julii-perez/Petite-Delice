const express = require('express');
const bcrypt = require('bcryptjs');
const { queryOne, runStmt } = require('../db');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(u) {
  if (!u) return null;
  const { passwordHash, ...safe } = u;
  return safe;
}

router.post('/register', (req, res) => {
  const { fullName, email, username, password } = req.body || {};
  if (!fullName || !email || !username || !password) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanUser = String(username).trim().toLowerCase();

  const existing = queryOne('SELECT id FROM users WHERE lower(email) = ? OR lower(username) = ?', [cleanEmail, cleanUser]);
  if (existing) {
    return res.status(409).json({ message: 'Ya existe una cuenta con ese correo o nombre de usuario.' });
  }

  const id = `user-${Date.now()}`;
  const now = new Date().toISOString();
  const passwordHash = bcrypt.hashSync(password, 10);

  runStmt(
    `INSERT INTO users (id, fullName, email, username, passwordHash, role, avatarUrl, bio, createdAt)
     VALUES (?, ?, ?, ?, ?, 'user', 'assets/images/avatar-default.svg', 'Apasionada por la cocina y la repostería.', ?)`,
    [id, String(fullName).trim(), cleanEmail, cleanUser, passwordHash, now]
  );

  runStmt(
    `INSERT INTO notifications (id, userId, title, message, type, read, createdAt) VALUES (?, ?, ?, ?, 'success', 0, ?)`,
    [`notif-${Date.now()}`, id, 'Bienvenida a Petite Délice', 'Tu cuenta ha sido creada. Explora nuestras recetas y organiza tu despensa.', now]
  );

  const user = queryOne('SELECT * FROM users WHERE id = ?', [id]);
  const token = signToken(user);
  return res.status(201).json({ token, user: sanitizeUser(user) });
});

router.post('/login', (req, res) => {
  const { identifier, password } = req.body || {};
  if (!identifier || !password) {
    return res.status(400).json({ message: 'Ingresa tu usuario o correo y tu contraseña.' });
  }
  const iden = String(identifier).trim().toLowerCase();
  const user = queryOne('SELECT * FROM users WHERE lower(email) = ? OR lower(username) = ?', [iden, iden]);

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ message: 'Credenciales incorrectas. Verifica tus datos.' });
  }

  const token = signToken(user);
  return res.json({ token, user: sanitizeUser(user) });
});

router.post('/reset-password', (req, res) => {
  const { email, username, newPassword } = req.body || {};
  if (!email || !username || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ message: 'Completa todos los campos (contraseña mín. 8 caracteres).' });
  }
  const user = queryOne(
    'SELECT * FROM users WHERE lower(email) = ? AND lower(username) = ?',
    [String(email).trim().toLowerCase(), String(username).trim().toLowerCase()]
  );
  if (!user) {
    return res.status(404).json({ message: 'No encontramos una cuenta que coincida con esos datos.' });
  }
  const passwordHash = bcrypt.hashSync(newPassword, 10);
  runStmt('UPDATE users SET passwordHash = ? WHERE id = ?', [passwordHash, user.id]);
  return res.json({ message: 'Contraseña actualizada correctamente.' });
});

router.get('/me', requireAuth, (req, res) => {
  const user = queryOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado.' });
  return res.json({ user: sanitizeUser(user) });
});

router.put('/profile', requireAuth, (req, res) => {
  const { fullName, email, bio, avatarUrl } = req.body || {};
  const current = queryOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!current) return res.status(404).json({ message: 'Usuario no encontrado.' });

  const nextEmail = email ? String(email).trim().toLowerCase() : current.email;
  if (nextEmail !== current.email) {
    const dup = queryOne('SELECT id FROM users WHERE lower(email) = ? AND id != ?', [nextEmail, current.id]);
    if (dup) return res.status(409).json({ message: 'Ese correo ya está en uso por otra cuenta.' });
  }

  runStmt(
    `UPDATE users SET fullName = ?, email = ?, bio = ?, avatarUrl = ? WHERE id = ?`,
    [
      fullName ? String(fullName).trim() : current.fullName,
      nextEmail,
      bio !== undefined ? String(bio) : current.bio,
      avatarUrl || current.avatarUrl,
      current.id
    ]
  );

  const updated = queryOne('SELECT * FROM users WHERE id = ?', [current.id]);
  return res.json({ user: sanitizeUser(updated) });
});

module.exports = router;
