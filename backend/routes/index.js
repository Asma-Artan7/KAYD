const r = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const a = require('../controllers/authController');
const b = require('../controllers/bookController');
const br = require('../controllers/borrowController');
const ad = require('../controllers/adminController');
const w = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
r.param('id', (req, res, next, v) => /^\d{1,9}$/.test(v) ? next() : res.status(400).json({ message: 'That identifier is not valid.' }));
r.param('bookId', (req, res, next, v) => /^\d{1,9}$/.test(v) ? next() : res.status(400).json({ message: 'That identifier is not valid.' }));

r.post('/auth/register', w(a.register));
r.post('/auth/login', w(a.login));
r.get('/auth/me', protect, a.me);
r.put('/auth/me', protect, w(a.updateProfile));

r.get('/dashboard', protect, w(ad.dashboard));
r.get('/notifications', protect, w(ad.notifications));
r.get('/categories', protect, w(ad.categories));
r.post('/categories', protect, adminOnly, w(ad.addCategory));

r.get('/books', protect, w(b.list));
r.get('/books/:id', protect, w(b.get));
r.post('/books', protect, adminOnly, upload, w(b.create));
r.put('/books/:id', protect, adminOnly, upload, w(b.update));
r.delete('/books/:id', protect, adminOnly, w(b.remove));
r.get('/books/:id/read', protect, w(b.read));
r.get('/books/:id/download', protect, w(b.download));

r.post('/borrows/:bookId', protect, w(br.borrow));
r.put('/borrows/:id/return', protect, w(br.giveBack));
r.get('/borrows/mine', protect, w(br.mine));
r.get('/borrows', protect, adminOnly, w(br.all));

r.get('/users', protect, adminOnly, w(ad.users));
r.put('/users/:id/status', protect, adminOnly, w(ad.setStatus));
r.get('/users/:id/history', protect, adminOnly, w(ad.history));
module.exports = r;
