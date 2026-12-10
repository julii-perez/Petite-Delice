const express = require('express');
const { queryAll, queryOne, runStmt } = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

function formatRecipe(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    categoryId: row.categoryId,
    categoryName: row.categoryName,
    difficulty: row.difficulty,
    prepTimeMinutes: Number(row.prepTimeMinutes),
    servings: Number(row.servings),
    imageUrl: row.imageUrl,
    ingredients: JSON.parse(row.ingredientsJson || '[]'),
    steps: JSON.parse(row.stepsJson || '[]'),
    authorId: row.authorId,
    authorName: row.authorName,
    isFeatured: Boolean(row.isFeatured),
    isPopular: Boolean(row.isPopular),
    isSeed: Boolean(row.isSeed),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

router.get('/categories', (_req, res) => {
  const rows = queryAll('SELECT * FROM categories');
  res.json(rows.map(c => ({ ...c, isSystem: Boolean(c.isSystem) })));
});

router.post('/categories', requireAuth, requireAdmin, (req, res) => {
  const { name, description, icon } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ message: 'El nombre de la categoría es obligatorio.' });
  }
  const clean = String(name).trim();
  const dup = queryOne('SELECT id FROM categories WHERE lower(name) = ?', [clean.toLowerCase()]);
  if (dup) return res.status(409).json({ message: 'Ya existe una categoría con ese nombre.' });

  const cat = {
    id: `cat-${Date.now()}`,
    name: clean,
    description: description ? String(description).trim() : 'Categoría gastronómica.',
    icon: icon || '✨',
    accentColor: '#F8DDE4',
    isSystem: 0
  };
  runStmt(
    `INSERT INTO categories (id, name, description, icon, accentColor, isSystem) VALUES (?, ?, ?, ?, ?, 0)`,
    [cat.id, cat.name, cat.description, cat.icon, cat.accentColor]
  );
  return res.status(201).json({ ...cat, isSystem: false });
});

router.delete('/categories/:id', requireAuth, requireAdmin, (req, res) => {
  runStmt('DELETE FROM categories WHERE id = ? AND isSystem = 0', [req.params.id]);
  res.json({ deleted: true });
});

router.get('/recipes', (_req, res) => {
  const rows = queryAll('SELECT * FROM recipes ORDER BY createdAt DESC');
  res.json(rows.map(formatRecipe));
});

router.get('/recipes/:id', (req, res) => {
  const row = queryOne('SELECT * FROM recipes WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ message: 'Receta no encontrada.' });
  res.json(formatRecipe(row));
});

router.post('/recipes', requireAuth, (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.description || !b.categoryId) {
    return res.status(400).json({ message: 'Faltan campos obligatorios de la receta.' });
  }
  const author = queryOne('SELECT id, fullName FROM users WHERE id = ?', [req.user.id]);
  const now = new Date().toISOString();
  const id = `rec-${Date.now()}`;

  runStmt(
    `INSERT INTO recipes (id, title, description, categoryId, categoryName, difficulty, prepTimeMinutes, servings, imageUrl, ingredientsJson, stepsJson, authorId, authorName, isFeatured, isPopular, isSeed, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?)`,
    [
      id,
      String(b.title).trim(),
      String(b.description).trim(),
      b.categoryId,
      b.categoryName || 'Repostería',
      b.difficulty || 'Fácil',
      Number(b.prepTimeMinutes) || 30,
      Number(b.servings) || 4,
      b.imageUrl || 'assets/images/recipe-fallback.svg',
      JSON.stringify(b.ingredients || []),
      JSON.stringify(b.steps || []),
      req.user.id,
      author ? author.fullName : req.user.username,
      now,
      now
    ]
  );

  const created = queryOne('SELECT * FROM recipes WHERE id = ?', [id]);
  res.status(201).json(formatRecipe(created));
});

router.put('/recipes/:id', requireAuth, (req, res) => {
  const existing = queryOne('SELECT * FROM recipes WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ message: 'Receta no encontrada.' });
  if (existing.authorId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'No tienes permiso para editar esta receta.' });
  }

  const b = req.body || {};
  const now = new Date().toISOString();
  runStmt(
    `UPDATE recipes SET title=?, description=?, categoryId=?, categoryName=?, difficulty=?, prepTimeMinutes=?, servings=?, imageUrl=?, ingredientsJson=?, stepsJson=?, updatedAt=? WHERE id=?`,
    [
      b.title ?? existing.title,
      b.description ?? existing.description,
      b.categoryId ?? existing.categoryId,
      b.categoryName ?? existing.categoryName,
      b.difficulty ?? existing.difficulty,
      b.prepTimeMinutes !== undefined ? Number(b.prepTimeMinutes) : existing.prepTimeMinutes,
      b.servings !== undefined ? Number(b.servings) : existing.servings,
      b.imageUrl ?? existing.imageUrl,
      b.ingredients ? JSON.stringify(b.ingredients) : existing.ingredientsJson,
      b.steps ? JSON.stringify(b.steps) : existing.stepsJson,
      now,
      existing.id
    ]
  );

  const updated = queryOne('SELECT * FROM recipes WHERE id = ?', [existing.id]);
  res.json(formatRecipe(updated));
});

router.delete('/recipes/:id', requireAuth, (req, res) => {
  const existing = queryOne('SELECT * FROM recipes WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ message: 'Receta no encontrada.' });
  if (existing.authorId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'No tienes permiso para eliminar esta receta.' });
  }
  runStmt('DELETE FROM recipes WHERE id = ?', [existing.id]);
  runStmt('DELETE FROM favorites WHERE recipeId = ?', [existing.id]);
  res.json({ deleted: true });
});

module.exports = router;
