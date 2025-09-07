const router = require('express').Router();
const { authRequired } = require('../utils/auth');
const { getDb } = require('../db/init');

router.use(authRequired);

router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM classes ORDER BY name').all();
  res.json(rows);
});

router.post('/', (req, res) => {
  const { name } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name required' });
  const db = getDb();
  try {
    const info = db.prepare('INSERT INTO classes (name) VALUES (?)').run(name);
    const row = db.prepare('SELECT * FROM classes WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(row);
  } catch (e) {
    if (String(e).includes('UNIQUE constraint failed: classes.name')) {
      return res.status(400).json({ error: 'class name already exists' });
    }
    throw e;
  }
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const cur = db.prepare('SELECT * FROM classes WHERE id = ?').get(id);
  if (!cur) return res.status(404).json({ error: 'not found' });
  const name = req.body?.name ?? cur.name;
  try {
    db.prepare('UPDATE classes SET name = ? WHERE id = ?').run(name, id);
    const row = db.prepare('SELECT * FROM classes WHERE id = ?').get(id);
    res.json(row);
  } catch (e) {
    if (String(e).includes('UNIQUE constraint failed: classes.name')) {
      return res.status(400).json({ error: 'class name already exists' });
    }
    throw e;
  }
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare('DELETE FROM classes WHERE id = ?').run(id);
  res.json({ ok: true });
});

module.exports = router;
