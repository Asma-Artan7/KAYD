const jwt = require('jsonwebtoken');
const { q } = require('../config/db');
exports.protect = async (req, res, next) => {
  try {
    const h = req.headers.authorization || '';
    const t = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (!t) return res.status(401).json({ message: 'Please sign in to continue.' });
    const d = jwt.verify(t, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const [u] = await q('SELECT * FROM Users WHERE id=@id', { id: parseInt(d.id, 10) || 0 });
    if (!u || u.status !== 'active') return res.status(401).json({ message: 'Your account is unavailable. Contact an administrator.' });
    req.user = u; next();
  } catch { res.status(401).json({ message: 'Your session has expired. Please sign in again.' }); }
};
exports.adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ message: 'This area is for administrators only.' });
