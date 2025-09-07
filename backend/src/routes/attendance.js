const router = require('express').Router();
const { authRequired } = require('../utils/auth');
const { getDb } = require('../db/init');

router.use(authRequired);

router.post('/mark', (req, res) => {
  const { studentId, date, status } = req.body || {};
  if (!studentId || !date || !status) return res.status(400).json({ error: 'studentId, date, status required' });
  if (!['Present', 'Absent'].includes(status)) return res.status(400).json({ error: 'status must be Present or Absent' });

  const db = getDb();
  const cur = db.prepare('SELECT id FROM attendance WHERE student_id = ? AND date = ?').get(studentId, date);
  if (cur) {
    db.prepare('UPDATE attendance SET status = ? WHERE id = ?').run(status, cur.id);
    const row = db.prepare('SELECT * FROM attendance WHERE id = ?').get(cur.id);
    return res.json(row);
  } else {
    const info = db.prepare('INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)')
      .run(studentId, date, status);
    const row = db.prepare('SELECT * FROM attendance WHERE id = ?').get(info.lastInsertRowid);
    return res.status(201).json(row);
  }
});

router.get('/by-date', (req, res) => {
  const { date, classId } = req.query;
  if (!date) return res.status(400).json({ error: 'date required (YYYY-MM-DD)' });
  const db = getDb();
  let rows;
  if (classId) {
    rows = db.prepare(`
      SELECT a.*, s.name AS student_name, s.roll_no, s.class_id
      FROM attendance a
      JOIN students s ON s.id = a.student_id
      WHERE a.date = ? AND s.class_id = ?
      ORDER BY s.name
    `).all(date, classId);
  } else {
    rows = db.prepare(`
      SELECT a.*, s.name AS student_name, s.roll_no, s.class_id
      FROM attendance a
      JOIN students s ON s.id = a.student_id
      WHERE a.date = ?
      ORDER BY s.name
    `).all(date);
  }
  res.json(rows);
});

module.exports = router;
