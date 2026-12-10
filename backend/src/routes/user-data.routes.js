const express = require('express');
const { queryAll, queryOne, runStmt } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// --- FAVORITES ---
router.get('/favorites', (req, res) => {
  const rows = queryAll('SELECT recipeId FROM favorites WHERE userId = ?', [req.user.id]);
  res.json(rows.map(r => r.recipeId));
});

router.post('/favorites/toggle', (req, res) => {
  const { recipeId } = req.body || {};
  if (!recipeId) return res.status(400).json({ message: 'recipeId requerido.' });
  const existing = queryOne('SELECT * FROM favorites WHERE userId = ? AND recipeId = ?', [req.user.id, recipeId]);
  if (existing) {
    runStmt('DELETE FROM favorites WHERE userId = ? AND recipeId = ?', [req.user.id, recipeId]);
    return res.json({ saved: false });
  }
  runStmt('INSERT INTO favorites (userId, recipeId, createdAt) VALUES (?, ?, ?)', [req.user.id, recipeId, new Date().toISOString()]);
  return res.json({ saved: true });
});

// --- PANTRY ---
router.get('/pantry', (req, res) => {
  res.json(queryAll('SELECT * FROM pantry_items WHERE userId = ? ORDER BY updatedAt DESC', [req.user.id]));
});

router.post('/pantry', (req, res) => {
  const { name, quantity, unit } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ message: 'Nombre requerido.' });
  const cleanName = String(name).trim();
  const existing = queryOne('SELECT * FROM pantry_items WHERE userId = ? AND lower(name) = ?', [req.user.id, cleanName.toLowerCase()]);
  const now = new Date().toISOString();

  if (existing) {
    runStmt('UPDATE pantry_items SET quantity = ?, unit = ?, updatedAt = ? WHERE id = ?', [quantity || '1', unit || 'unidad', now, existing.id]);
    return res.json(queryOne('SELECT * FROM pantry_items WHERE id = ?', [existing.id]));
  }

  const id = `pan-${Date.now()}`;
  runStmt('INSERT INTO pantry_items (id, userId, name, quantity, unit, updatedAt) VALUES (?, ?, ?, ?, ?, ?)', [id, req.user.id, cleanName, quantity || '1', unit || 'unidad', now]);
  return res.status(201).json(queryOne('SELECT * FROM pantry_items WHERE id = ?', [id]));
});

router.put('/pantry/:id', (req, res) => {
  const { quantity, unit } = req.body || {};
  runStmt('UPDATE pantry_items SET quantity = ?, unit = ?, updatedAt = ? WHERE id = ? AND userId = ?', [quantity || '1', unit || 'unidad', new Date().toISOString(), req.params.id, req.user.id]);
  res.json(queryOne('SELECT * FROM pantry_items WHERE id = ?', [req.params.id]));
});

router.delete('/pantry/:id', (req, res) => {
  runStmt('DELETE FROM pantry_items WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
  res.json({ deleted: true });
});

// --- SHOPPING LIST ---
router.get('/shopping', (req, res) => {
  const rows = queryAll('SELECT * FROM shopping_items WHERE userId = ? ORDER BY createdAt DESC', [req.user.id]);
  res.json(rows.map(r => ({ ...r, purchased: Boolean(r.purchased) })));
});

router.post('/shopping', (req, res) => {
  const { name, quantity, unit, category } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ message: 'Nombre requerido.' });
  const id = `shop-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const now = new Date().toISOString();
  runStmt(
    'INSERT INTO shopping_items (id, userId, name, quantity, unit, category, purchased, createdAt) VALUES (?, ?, ?, ?, ?, ?, 0, ?)',
    [id, req.user.id, String(name).trim(), quantity || '1', unit || 'unidad', category || 'Despensa', now]
  );
  const created = queryOne('SELECT * FROM shopping_items WHERE id = ?', [id]);
  res.status(201).json({ ...created, purchased: Boolean(created.purchased) });
});

router.post('/shopping/bulk', (req, res) => {
  const { names } = req.body || {};
  if (!Array.isArray(names)) return res.status(400).json({ message: 'Lista inválida.' });
  const existing = new Set(queryAll('SELECT name FROM shopping_items WHERE userId = ?', [req.user.id]).map(i => i.name.toLowerCase()));
  const now = new Date().toISOString();
  let added = 0;
  for (const n of names) {
    const clean = String(n).trim();
    if (clean && !existing.has(clean.toLowerCase())) {
      const id = `shop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      runStmt('INSERT INTO shopping_items (id, userId, name, quantity, unit, category, purchased, createdAt) VALUES (?, ?, ?, ?, ?, ?, 0, ?)',
        [id, req.user.id, clean, '1', 'unidad', 'Ingredientes faltantes', now]);
      added++;
    }
  }
  res.json({ added });
});

router.patch('/shopping/:id/toggle', (req, res) => {
  const item = queryOne('SELECT * FROM shopping_items WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
  if (!item) return res.status(404).json({ message: 'Elemento no encontrado.' });
  const next = item.purchased ? 0 : 1;
  runStmt('UPDATE shopping_items SET purchased = ? WHERE id = ?', [next, item.id]);
  res.json({ ...item, purchased: Boolean(next) });
});

router.delete('/shopping/purchased/clear', (req, res) => {
  runStmt('DELETE FROM shopping_items WHERE userId = ? AND purchased = 1', [req.user.id]);
  res.json({ cleared: true });
});

router.delete('/shopping/:id', (req, res) => {
  runStmt('DELETE FROM shopping_items WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
  res.json({ deleted: true });
});

// --- NOTIFICATIONS ---
router.get('/notifications', (req, res) => {
  const rows = queryAll('SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC LIMIT 15', [req.user.id]);
  res.json(rows.map(r => ({ ...r, read: Boolean(r.read) })));
});

router.post('/notifications/read-all', (req, res) => {
  runStmt('UPDATE notifications SET read = 1 WHERE userId = ?', [req.user.id]);
  res.json({ ok: true });
});

// --- BACKUP ---
router.get('/backup/export', (req, res) => {
  const favoriteIds = queryAll('SELECT recipeId FROM favorites WHERE userId = ?', [req.user.id]).map(r => r.recipeId);
  const pantryItems = queryAll('SELECT * FROM pantry_items WHERE userId = ?', [req.user.id]);
  const shoppingItems = queryAll('SELECT * FROM shopping_items WHERE userId = ?', [req.user.id]);
  const myRecipes = queryAll('SELECT * FROM recipes WHERE authorId = ?', [req.user.id]);
  res.json({
    app: 'Petite Délice',
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    favoriteIds,
    pantryItems,
    shoppingItems,
    myRecipes
  });
});

module.exports = router;
