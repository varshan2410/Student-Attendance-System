const router = require('express').Router();
const { authRequired } = require('../utils/auth');
the_db = require('../db/init');
const { getDb } = the_db;

router.use(authRequired);

router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT s.id, s.name, s.roll_no, s.class_id, c.name as class_name
    FROM students s
    LEFT JOIN classes c ON c.id = s.class_id
    ORDER BY s.name
  `).all();
  res.json(rows);
});

router.post('/', (req, res) => {
  const { name, rollNo, classId } = req.body || {};
  if (!name || !rollNo) return res.status(400).json({ error: 'name and rollNo required' });
  const db = getDb();
  try {
    const info = db.prepare('INSERT INTO students (name, roll_no, class_id) VALUES (?, ?, ?)')
      .run(name, rollNo, classId || null);
    const row = db.prepare('SELECT * FROM students WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(row);
  } catch (e) {
    if (String(e).includes('UNIQUE constraint failed: students.roll_no')) {
      return res.status(400).json({ error: 'rollNo already exists' });
    }
    throw e;
  }
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, rollNo, classId } = req.body || {};
  const db = getDb();
  const cur = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  if (!cur) return res.status(404).json({ error: 'not found' });
  const n = name ?? cur.name;
  const r = rollNo ?? cur.roll_no;
  const c = (classId === undefined) ? cur.class_id : classId;
  try {
    db.prepare('UPDATE students SET name = ?, roll_no = ?, class_id = ? WHERE id = ?')
      .run(n, r, c, id);
    const row = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
    res.json(row);
  } catch (e) {
    if (String(e).includes('UNIQUE constraint failed: students.roll_no')) {
      return res.status(400).json({ error: 'rollNo already exists' });
    }
    throw e;
  }
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare('DELETE FROM students WHERE id = ?').run(id);
  res.json({ ok: true });
});

module.exports = router;
