const express = require('express');
const { queryAll, runStmt } = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { restoreDemoCatalog } = require('../seed');

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/users', (_req, res) => {
  const users = queryAll('SELECT id, fullName, email, username, role, avatarUrl, bio, createdAt FROM users ORDER BY createdAt DESC');
  res.json(users);
});

router.patch('/users/:id/role', (req, res) => {
  const { role } = req.body || {};
  if (role !== 'user' && role !== 'admin') return res.status(400).json({ message: 'Rol inválido.' });
  runStmt('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
  res.json({ updated: true });
});

router.delete('/users/:id', (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: 'No puedes eliminar tu propia cuenta activa.' });
  }
  runStmt('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ deleted: true });
});

router.post('/restore-demo', (_req, res) => {
  restoreDemoCatalog();
  res.json({ restored: true });
});

module.exports = router;
