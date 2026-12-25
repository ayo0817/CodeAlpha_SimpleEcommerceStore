const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('./db');

const router = express.Router();

router.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' },
}));

function logIn(req, res, user) {
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: 'Could not log you in' });
    req.session.userId = user.id;
    res.json({ name: user.name });
  });
}

router.post('/api/register', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!name || !email.includes('@') || password.length < 8) {
    return res.status(400).json({ error: 'Enter a name, a valid email and a password of 8+ characters' });
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    const result = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
      .run(name, email, hash);
    logIn(req, res, { id: result.lastInsertRowid, name });
  } catch {
    res.status(409).json({ error: 'That email is already registered' });
  }
});

router.post('/api/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const ok = user && await bcrypt.compare(String(req.body.password || ''), user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Wrong email or password' });
  logIn(req, res, user);
});

router.get('/api/me', (req, res) => {
  const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.session.userId ?? null);
  res.json({ user: user || null });
});

router.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

module.exports = router;
