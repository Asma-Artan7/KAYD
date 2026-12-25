const { q, log } = require('../config/db');
const DAY = 864e5;
const SELECT = `SELECT TOP 200 r.*, b.title, b.author, b.cover, u.name, u.email FROM Borrows r
 LEFT JOIN Books b ON b.id=r.bookId JOIN Users u ON u.id=r.userId`;
const view = ({ id, userId, bookId, title, author, cover, name, email, ...r }) => {
  const late = Math.max(Math.ceil(((r.returnDate || Date.now()) - r.dueDate) / DAY), 0);
  return { ...r, _id: String(id),
    user: name ? { _id: String(userId), name, email } : String(userId),
    book: title ? { _id: String(bookId), title, author, cover } : null,
    overdue: r.status === 'borrowed' && late > 0,
    fine: r.status === 'returned' ? r.fine : +(late * (+process.env.FINE_PER_DAY || 0.5)).toFixed(2) };
};
const list = async (where = '', p) => (await q(`${SELECT} ${where} ORDER BY r.borrowDate DESC`, p)).map(view);
exports.list = list;
exports.borrow = async (req, res) => {
  const limit = +process.env.BORROW_LIMIT || 3, user = req.user.id, book = +req.params.bookId;
  const active = await q("SELECT bookId FROM Borrows WHERE userId=@user AND status='borrowed'", { user });
  if (active.length >= limit) return res.status(400).json({ message: `You can borrow up to ${limit} books at a time. Return one to borrow another.` });
  if (active.some(a => a.bookId === book)) return res.status(400).json({ message: 'You already have this book.' });
  const due = new Date(Date.now() + (+process.env.BORROW_DAYS || 14) * DAY);
  const [b] = await q(`SET XACT_ABORT ON; BEGIN TRAN;
    UPDATE Books SET availableQuantity=availableQuantity-1 WHERE id=@book AND availableQuantity>0;
    IF @@ROWCOUNT=1 BEGIN
      INSERT Borrows(userId,bookId,dueDate) VALUES(@user,@book,@due);
      SELECT CAST(SCOPE_IDENTITY() AS INT) id, title FROM Books WHERE id=@book;
    END;
    COMMIT;`, { user, book, due });
  if (!b) return res.status(409).json({ message: 'All copies are currently borrowed. Try again soon.' });
  await log(user, 'borrow', b.title);
  await q('INSERT Notifications(userId,message) VALUES(@user,@msg)', { user, msg: `"${b.title}" is due on ${due.toDateString()}.` });
  res.status(201).json((await list('WHERE r.id=@id', { id: b.id }))[0]);
};
exports.giveBack = async (req, res) => {
  const p = { id: +req.params.id, user: req.user.id, admin: req.user.role === 'admin' ? 1 : 0 };
  const [old] = await list("WHERE r.id=@id AND r.status='borrowed' AND (@admin=1 OR r.userId=@user)", p);
  const gone = () => res.status(404).json({ message: 'That loan was not found or is already returned.' });
  if (!old) return gone();
  const done = await q(`SET XACT_ABORT ON; BEGIN TRAN; DECLARE @t TABLE(bookId INT);
    UPDATE Borrows SET status='returned', returnDate=SYSUTCDATETIME(), fine=@fine OUTPUT INSERTED.bookId INTO @t WHERE id=@id AND status='borrowed';
    UPDATE Books SET availableQuantity=availableQuantity+1 WHERE id IN (SELECT bookId FROM @t);
    COMMIT; SELECT bookId FROM @t;`, { id: p.id, fine: old.fine });
  if (!done.length) return gone();
  await log(p.user, 'return', old.book?.title);
  res.json({ ...old, status: 'returned', overdue: false, message: old.fine ? `Returned. A fine of $${old.fine} applies.` : 'Returned. Thank you!' });
};
exports.mine = async (req, res) => res.json(await list('WHERE r.userId=@user', { user: req.user.id }));
exports.all = async (req, res) => res.json(await list());
