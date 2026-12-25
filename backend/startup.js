// Si toos ah ayuu u shaqeeyaa marka server-ku kaco. Waxba ma tirtirayo.
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('./models/User'), Borrow = require('./models/Borrow'), Book = require('./models/Book');
const { BOOKS, makePdf } = require('./bookContent');

async function names() {
  const asma = await User.findOneAndUpdate({ email: 'reader@kayd.com' }, { name: 'Asma Mahamed' }, { new: true });
  if (!asma) return;
  const others = [];
  for (const m of require('./members')) {
    others.push(await User.findOne({ email: m.email }) ||
      await User.create({ ...m, password: await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 12) }));
  }
  // Mar kaliya: taariikhda amaahda u qaybi dadka kale
  if (await Borrow.exists({ user: { $in: others.map(u => u._id) } })) return;
  const old = await Borrow.find({ user: asma._id, status: 'returned' }).sort('-createdAt');
  for (const [i, b] of old.entries()) await Borrow.updateOne({ _id: b._id }, { user: others[i % others.length]._id });
}

async function pdfs() {
  const dir = path.join(__dirname, 'uploads', 'pdfs'); fs.mkdirSync(dir, { recursive: true });
  for (const b of await Book.find({ title: { $in: Object.keys(BOOKS) } }).select('+pdf')) {
    const name = b.pdf ? path.basename(b.pdf) : crypto.randomBytes(8).toString('hex') + '.pdf';
    const file = path.join(dir, name);
    // Kaliya beddel faylka maqan ama tusaalaha yar; PDF-ga aad soo gelisay lama taabanayo
    if (fs.existsSync(file) && fs.statSync(file).size > 1500) continue;
    fs.writeFileSync(file, makePdf(b.title, b.author));
    await Book.updateOne({ _id: b._id }, { pdf: name, hasPdf: true });
  }
}
module.exports = async () => { await names(); await pdfs(); };
