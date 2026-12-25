const { q, log } = require('../config/db');
const { list } = require('./borrowController');
const ids = rows => rows.map(({ id, ...r }) => ({ _id: String(id), ...r }));
const USER = 'id,name,email,role,status,downloads,readingGoal,createdAt';
const BOOK = `b.id,b.title,b.author,b.cover,b.availableQuantity,b.quantity,b.description,b.isbn,c.id catId,c.name catName,
 CAST(CASE WHEN b.pdf IS NULL THEN 0 ELSE 1 END AS BIT) hasPdf FROM Books b LEFT JOIN Categories c ON c.id=b.categoryId`;
const books = async (top, order) => ids(await q(`SELECT TOP ${top} ${BOOK} ORDER BY ${order}`)).map(({ catId, catName, ...b }) =>
  ({ ...b, available: b.availableQuantity > 0, category: catId ? { _id: String(catId), name: catName } : null }));

exports.dashboard = async (req, res) => {
  const user = req.user.id, now = new Date(), year = new Date(now.getFullYear(), 0, 1);
  const reading = await list("WHERE r.userId=@user AND r.status='borrowed'", { user });
  const [{ done }] = await q("SELECT COUNT(*) done FROM Borrows WHERE userId=@user AND status='returned' AND returnDate>=@year", { user, year });
  const days = new Set((await q('SELECT createdAt FROM ActivityLogs WHERE userId=@user AND createdAt>=DATEADD(day,-60,SYSUTCDATETIME())', { user })).map(l => l.createdAt.toISOString().slice(0, 10)));
  let streak = 0; for (let i = 0; i < 60; i++) { if (days.has(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10))) streak++; else if (i > 0) break; }
  const [{ unread }] = await q('SELECT COUNT(*) unread FROM Notifications WHERE userId=@user AND [read]=0', { user });
  const out = { streak, goal: { done: done + reading.length, target: req.user.readingGoal }, reading,
    recent: await books(12, 'b.createdAt DESC'), discover: await books(10, 'NEWID()'), unread };
  if (req.user.role === 'admin') {
    const [stats] = await q(`SELECT (SELECT COUNT(*) FROM Books) books, (SELECT COUNT(*) FROM Users) users,
      (SELECT COUNT(*) FROM Borrows WHERE status='borrowed') borrowed,
      (SELECT COUNT(*) FROM Borrows WHERE status='borrowed' AND dueDate<SYSUTCDATETIME()) overdue,
      (SELECT COUNT(*) FROM Categories) categories`);
    const logs = ids(await q('SELECT TOP 10 l.id,l.action,l.detail,l.createdAt,u.name FROM ActivityLogs l JOIN Users u ON u.id=l.userId ORDER BY l.createdAt DESC'))
      .map(({ name, ...l }) => ({ ...l, user: { name } }));
    const monthly = (await q('SELECT YEAR(borrowDate) y, MONTH(borrowDate) m, COUNT(*) n FROM Borrows WHERE borrowDate>=@from GROUP BY YEAR(borrowDate),MONTH(borrowDate) ORDER BY y,m',
      { from: new Date(now.getFullYear(), now.getMonth() - 5, 1) })).map(x => ({ _id: { y: x.y, m: x.m }, n: x.n }));
    const popular = await q('SELECT TOP 6 c.name _id, COUNT(*) n FROM Borrows r JOIN Books b ON b.id=r.bookId JOIN Categories c ON c.id=b.categoryId GROUP BY c.name ORDER BY n DESC');
    out.admin = { stats, logs, monthly, popular };
  }
  res.json(out);
};
exports.users = async (req, res) => res.json(ids(await q(`SELECT TOP 500 ${USER} FROM Users ORDER BY createdAt DESC`)));
exports.setStatus = async (req, res) => {
  const id = +req.params.id;
  if (id === req.user.id) return res.status(400).json({ message: 'You can\u2019t deactivate your own account.' });
  const [u] = ids(await q(`UPDATE Users SET status=@status OUTPUT ${USER.replace(/\w+/g, 'INSERTED.$&')} WHERE id=@id`, { id, status: req.body.status === 'inactive' ? 'inactive' : 'active' }));
  if (!u) return res.status(404).json({ message: 'User not found.' });
  await log(req.user.id, 'user.' + u.status, u.email);
  res.json(u);
};
exports.history = async (req, res) => res.json(await list('WHERE r.userId=@user', { user: +req.params.id }));
exports.categories = async (req, res) => res.json(ids(await q('SELECT * FROM Categories ORDER BY name')));
exports.addCategory = async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: 'Category name is required.' });
  try { res.status(201).json(ids(await q('INSERT Categories(name,description) OUTPUT INSERTED.* VALUES(@name,@d)', { name: String(name).trim(), d: String(description || '') }))[0]); }
  catch (e) { if (![2627, 2601].includes(e.number)) throw e; res.status(409).json({ message: 'That category already exists.' }); }
};
exports.notifications = async (req, res) => {
  const user = req.user.id;
  const n = ids(await q('SELECT TOP 10 * FROM Notifications WHERE userId=@user ORDER BY createdAt DESC', { user }));
  await q('UPDATE Notifications SET [read]=1 WHERE userId=@user', { user });
  res.json(n);
};
