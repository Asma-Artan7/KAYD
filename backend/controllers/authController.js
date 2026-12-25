const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { q, log } = require('../config/db');
const sign = u => jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '7d' });
const pub = u => ({ id: String(u.id), name: u.name, email: u.email, role: u.role, status: u.status, readingGoal: u.readingGoal });
const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !emailOk(email) || !password || password.length < 8)
    return res.status(400).json({ message: 'Enter your name, a valid email and a password of at least 8 characters.' });
  const mail = String(email).trim().toLowerCase();
  if ((await q('SELECT id FROM Users WHERE email=@mail', { mail })).length)
    return res.status(409).json({ message: 'That email is already registered. Try signing in instead.' });
  const [u] = await q('INSERT Users(name,email,password) OUTPUT INSERTED.* VALUES(@name,@mail,@hash)', { name: String(name).trim().slice(0, 80), mail, hash: await bcrypt.hash(password, 12) });
  await log(u.id, 'register', u.email);
  res.status(201).json({ token: sign(u), user: pub(u) });
};
exports.login = async (req, res) => {
  const { email, password } = req.body;
  const [u] = await q('SELECT * FROM Users WHERE email=@mail', { mail: String(email || '').trim().toLowerCase() });
  if (!u || !(await bcrypt.compare(String(password || ''), u.password)))
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  if (u.status !== 'active') return res.status(403).json({ message: 'This account is deactivated. Contact an administrator.' });
  await log(u.id, 'login', u.email);
  res.json({ token: sign(u), user: pub(u) });
};
exports.me = (req, res) => res.json({ user: pub(req.user) });
exports.updateProfile = async (req, res) => {
  const { name, password, readingGoal } = req.body;
  if (name) req.user.name = String(name).trim();
  if (readingGoal) req.user.readingGoal = Math.min(Math.max(+readingGoal || 12, 1), 365);
  if (password) {
    if (password.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters.' });
    req.user.password = await bcrypt.hash(password, 12);
  }
  await q('UPDATE Users SET name=@name, readingGoal=@goal, password=@hash WHERE id=@id', { id: req.user.id, name: req.user.name.slice(0, 80), goal: req.user.readingGoal, hash: req.user.password });
  res.json({ user: pub(req.user) });
};
