const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', '.data', 'app.db');
let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
  }
  return db;
}

async function ensureDb() {
  const db = getDb();
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin'
    );
    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      roll_no TEXT UNIQUE NOT NULL,
      class_id INTEGER REFERENCES classes(id) ON DELETE SET NULL
    );
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Present','Absent')),
      UNIQUE(student_id, date)
    );
  `);

  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (userCount === 0) {
    const username = process.env.ADMIN_USER || 'admin';
    const pass = process.env.ADMIN_PASS || 'admin123';
    const hash = bcrypt.hashSync(pass, 10);
    db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
      .run(username, hash, 'admin');
    console.log(`Seeded admin user → ${username} / ${pass}`);
  }

  const classCount = db.prepare('SELECT COUNT(*) AS c FROM classes').get().c;
  if (classCount === 0) {
    const info = db.prepare('INSERT INTO classes (name) VALUES (?)').run('EE-2025');
    const classId = info.lastInsertRowid;
    db.prepare('INSERT INTO students (name, roll_no, class_id) VALUES (?, ?, ?)').run('Sara', 'E/21/036', classId);
    db.prepare('INSERT INTO students (name, roll_no, class_id) VALUES (?, ?, ?)').run('Nimal', 'E/21/041', classId);
  }
}

module.exports = { getDb, ensureDb };
