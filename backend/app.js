require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { q } = require('./config/db');

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 50, message: { message: 'Too many attempts. Please wait a few minutes.' } }));
app.use('/api', rateLimit({ windowMs: 60 * 1000, max: 300 }));
app.get('/api/health', async (req, res, next) => { try { await q('SELECT 1 ok'); res.json({ ok: true }); } catch (e) { next(e); } });
app.get('/uploads/covers/:n', async (req, res, next) => {
  try {
    const [b] = await q('SELECT coverData, coverType FROM Books WHERE id=@id', { id: parseInt(req.params.n, 10) || 0 });
    if (!b?.coverData) return res.sendStatus(404);
    res.set('Cache-Control', 'public, max-age=86400').type(b.coverType).send(b.coverData);
  } catch (e) { next(e); }
});
app.use('/api', (req, res, next) => (process.env.JWT_SECRET || '').length >= 32 ? next() : res.status(500).json({ message: 'Set JWT_SECRET (32+ characters).' }));
app.use('/api', require('./routes'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.use((err, req, res, next) => {
  if (err.number === 2627 || err.number === 2601) return res.status(409).json({ message: 'A record with that unique value (e.g. ISBN) already exists.' });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Files must be smaller than 4 MB.' });
  if (err.name === 'MulterError' || /Only PDF|Covers must/.test(err.message)) return res.status(400).json({ message: err.message });
  console.error(err); res.status(500).json({ message: 'Something went wrong on our side. Please try again.' });
});
module.exports = app;
