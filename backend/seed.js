// Wuxuu abuuraa tables-ka iyo xog tijaabo ah. Waxba ma tirtiro.
require('dotenv').config();
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { q, log, connect } = require('./config/db');
const { makePdf } = require('./bookContent');

(async () => {
  await q(fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8'));
  if ((await q('SELECT TOP 1 id FROM Users')).length) console.log('Tables ready. Data already exists.');
  else {
    const user = async (name, email, pass, role = 'user') => (await q('INSERT Users(name,email,password,role) OUTPUT INSERTED.id VALUES(@name,@email,@hash,@role)',
      { name, email, role, hash: await bcrypt.hash(pass, 12) }))[0].id;
    const admin = await user('KAYD Admin', 'admin@kayd.com', process.env.ADMIN_PASSWORD || 'Admin@12345', 'admin');
    const reader = await user('Asma Mahamed', 'reader@kayd.com', 'Reader@12345');
    const members = [reader];
    for (const m of require('./members')) members.push(await user(m.name, m.email, crypto.randomBytes(16).toString('hex')));
    const cats = {};
    for (const name of ['Fiction', 'Science', 'History', 'Technology', 'Poetry', 'Philosophy'])
      cats[name] = (await q('INSERT Categories(name,description) OUTPUT INSERTED.id VALUES(@name,@d)', { name, d: name + ' collection' }))[0].id;
    const data = [
      ['The Silent Orbit', 'Layla Hassan', 'Fiction'], ['Atlas of Stars', 'Omar Farah', 'Science'], ['Empires of Salt', 'Idil Warsame', 'History'],
      ['Clean Systems', 'Hodan Ali', 'Technology'], ['Verses of the Horn', 'Abdi Nur', 'Poetry'], ['The Examined Day', 'Samira Yusuf', 'Philosophy'],
      ['Night Library', 'Yasin Jama', 'Fiction'], ['Quantum Gardens', 'Mariam Ahmed', 'Science'], ['Trade Winds', 'Khadar Dahir', 'History'],
      ['JavaScript Deeply', 'Nasra Mohamed', 'Technology'], ['Desert Rain', 'Faduma Abdi', 'Poetry'], ['On Reading Slowly', 'Ismail Geele', 'Philosophy']];
    const books = [];
    for (const [i, [title, author, cat]] of data.entries()) {
      books.push((await q(`INSERT Books(title,author,isbn,categoryId,publisher,year,description,pdf,quantity,availableQuantity)
        OUTPUT INSERTED.id VALUES(@title,@author,@isbn,@cat,'KAYD Press',@year,@d,@pdf,@n,@n)`, {
        title, author, isbn: `978-1-000${String(i).padStart(2, '0')}-${1000 + i}`, cat: cats[cat], year: 2015 + (i % 10),
        d: `${title} by ${author}: a sample title from the KAYD catalog.`, pdf: Buffer.from(makePdf(title, author), 'latin1'), n: 2 + (i % 3) }))[0].id);
    }
    let n = 0;
    for (let m = 5; m >= 0; m--) for (let k = 0; k < 3 + (5 - m); k++) {
      const d = new Date(Date.now() - m * 30 * 864e5 - k * 864e5);
      await q("INSERT Borrows(userId,bookId,borrowDate,dueDate,returnDate,status) VALUES(@u,@b,@d,@due,@ret,'returned')",
        { u: members[n++ % members.length], b: books[(m * 3 + k) % books.length], d, due: new Date(+d + 14 * 864e5), ret: new Date(+d + 9 * 864e5) });
    }
    await q('UPDATE Books SET availableQuantity=availableQuantity-1 WHERE id=@b; INSERT Borrows(userId,bookId,dueDate) VALUES(@u,@b,@due)',
      { u: reader, b: books[0], due: new Date(Date.now() + 9 * 864e5) });
    await log(admin, 'seed', 'Database seeded');
    console.log('Seeded. admin@kayd.com and reader@kayd.com are ready.');
  }
  await (await connect()).close();
})().catch(e => { console.error(e.message); process.exit(1); });
