const { q, log } = require('../config/db');
const SELECT = `SELECT b.id,b.title,b.author,b.isbn,b.categoryId,c.name categoryName,b.publisher,b.year,b.description,b.cover,
 b.quantity,b.availableQuantity,b.createdAt, CAST(CASE WHEN b.pdf IS NULL THEN 0 ELSE 1 END AS BIT) hasPdf
 FROM Books b LEFT JOIN Categories c ON c.id=b.categoryId`;
const shape = ({ id, categoryId, categoryName, ...b }) => ({ ...b, _id: String(id), available: b.availableQuantity > 0,
  category: categoryId ? { _id: String(categoryId), name: categoryName } : null });
const find = async id => (await q(`${SELECT} WHERE b.id=@id`, { id: +id })).map(shape)[0];
const missing = res => res.status(404).json({ message: 'We couldn\u2019t find that book.' });

exports.list = async (req, res) => {
  const { q: term, category, pdf, sort } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1), limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 24, 1), 100);
  const w = [], p = {};
  if (term) { w.push('(b.title LIKE @like OR b.author LIKE @like OR b.isbn LIKE @like)'); p.like = '%' + String(term).replace(/[[%_]/g, '[$&]') + '%'; }
  if (category) { w.push('b.categoryId=@cat'); p.cat = parseInt(category, 10) || 0; }
  if (pdf) w.push('b.pdf IS NOT NULL');
  const where = w.length ? ' WHERE ' + w.join(' AND ') : '';
  const [{ total }] = await q(`SELECT COUNT(*) total FROM Books b${where}`, p);
  const rows = await q(`${SELECT}${where} ORDER BY ${sort === 'title' ? 'b.title' : 'b.createdAt DESC'}, b.id OFFSET ${(page - 1) * limit} ROWS FETCH NEXT ${limit} ROWS ONLY`, p);
  res.json({ items: rows.map(shape), total, page, pages: Math.ceil(total / limit) });
};
exports.get = async (req, res) => { const b = await find(req.params.id); b ? res.json(b) : missing(res); };

const save = async (req, res, old) => {
  const d = { ...old }, body = req.body;
  for (const k of ['title', 'author', 'isbn', 'publisher', 'description']) if (body[k]) d[k] = String(body[k]).trim();
  if (body.year) d.year = parseInt(body.year, 10) || null;
  if (body.category) {
    d.categoryId = parseInt(body.category, 10) || 0;
    if (!(await q('SELECT id FROM Categories WHERE id=@id', { id: d.categoryId })).length) return res.status(400).json({ message: 'Choose a valid category.' });
  }
  if (!d.title || !d.author || !d.isbn) return res.status(400).json({ message: 'Title, author and ISBN are required.' });
  const qty = body.quantity !== undefined ? Math.max(parseInt(body.quantity, 10) || 0, 0) : old.quantity;
  const p = { title: d.title, author: d.author, isbn: d.isbn, cat: d.categoryId, publisher: d.publisher || '', year: d.year, description: d.description || '', qty };
  let id = old.id;
  if (id) await q(`UPDATE Books SET title=@title,author=@author,isbn=@isbn,categoryId=@cat,publisher=@publisher,year=@year,description=@description,
    availableQuantity=CASE WHEN availableQuantity+@qty-quantity<0 THEN 0 ELSE availableQuantity+@qty-quantity END, quantity=@qty WHERE id=@id`, { ...p, id });
  else [{ id }] = await q(`INSERT Books(title,author,isbn,categoryId,publisher,year,description,quantity,availableQuantity) OUTPUT INSERTED.id
    VALUES(@title,@author,@isbn,@cat,@publisher,@year,@description,@qty,@qty)`, p);
  const pdf = req.files?.pdf?.[0], cover = req.files?.cover?.[0];
  if (pdf) await q('UPDATE Books SET pdf=@pdf WHERE id=@id', { id, pdf: pdf.buffer });
  if (cover) await q('UPDATE Books SET coverData=@coverData, coverType=@type, cover=@url WHERE id=@id',
    { id, coverData: cover.buffer, type: cover.mimetype, url: `/uploads/covers/${id}?v=${Date.now()}` });
  await log(req.user.id, old.id ? 'book.update' : 'book.create', d.title);
  res.status(old.id ? 200 : 201).json(await find(id));
};
exports.create = (req, res) => save(req, res, { quantity: 1 });
exports.update = async (req, res) => {
  const [b] = await q('SELECT id,title,author,isbn,categoryId,publisher,year,description,quantity FROM Books WHERE id=@id', { id: +req.params.id });
  return b ? save(req, res, b) : missing(res);
};
exports.remove = async (req, res) => {
  const [b] = await q('DELETE Books OUTPUT DELETED.title WHERE id=@id', { id: +req.params.id });
  if (!b) return missing(res);
  await log(req.user.id, 'book.delete', b.title);
  res.json({ message: 'Book deleted.' });
};
const sendPdf = disposition => async (req, res) => {
  const [b] = await q('SELECT title,pdf FROM Books WHERE id=@id', { id: +req.params.id });
  if (!b?.pdf) return res.status(404).json({ message: 'This book has no digital copy yet.' });
  if (disposition === 'attachment' && req.user.role !== 'admin') {
    const lim = +process.env.USER_DOWNLOAD_LIMIT || 10;
    const ok = await q('UPDATE Users SET downloads=downloads+1 OUTPUT INSERTED.id WHERE id=@id AND downloads<@lim', { id: req.user.id, lim });
    if (!ok.length) return res.status(403).json({ message: `You\u2019ve reached your download limit (${lim}). You can still read online.` });
  }
  await log(req.user.id, disposition === 'inline' ? 'pdf.read' : 'pdf.download', b.title);
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `${disposition}; filename="${b.title.replace(/[^\w\- ]/g, '')}.pdf"`, 'Cache-Control': 'private, no-store' });
  res.send(b.pdf);
};
exports.read = sendPdf('inline');
exports.download = sendPdf('attachment');
