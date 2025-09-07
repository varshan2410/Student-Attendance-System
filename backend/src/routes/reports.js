const router = require('express').Router();
const { authRequired } = require('../utils/auth');
const { getDb } = require('../db/init');

router.use(authRequired);

router.get('/student/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const total = db.prepare('SELECT COUNT(*) AS c FROM attendance WHERE student_id = ?').get(id).c;
  const present = db.prepare("SELECT COUNT(*) AS c FROM attendance WHERE student_id = ? AND status = 'Present'").get(id).c;
  const percent = total ? Math.round((present / total) * 100) : 0;
  res.json({ total, present, percent });
});

module.exports = router;
