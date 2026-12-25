(async () => {
  const el = shell('books', 'Library'); if (!el) return;
  const admin = KAYD.user().role === 'admin', qs = new URLSearchParams(location.search);
  const cats = await api('/categories');
  el.insertAdjacentHTML('beforeend', `<div class="row" style="margin:16px 0"><input id="q" class="grow" style="max-width:340px" type="search" placeholder="Search books" value="${esc(qs.get('q') || '')}">
    <select id="cat" style="max-width:200px"><option value="">All categories</option>${cats.map(c => `<option value="${c._id}">${esc(c.name)}</option>`).join('')}</select>
    <label style="margin:0"><input type="checkbox" id="pdf" style="width:auto" ${qs.get('pdf') ? 'checked' : ''}> Digital only</label>
    ${admin ? '<button class="btn" id="add">Add book</button>' : ''}</div><div class="books" id="list"></div>`);
  let timer; const load = async () => {
    const p = new URLSearchParams({ q: $('#q').value, category: $('#cat').value, limit: 60 }); if ($('#pdf').checked) p.set('pdf', 1);
    const r = await api('/books?' + p); $('#list').innerHTML = r.items.map(bookCard).join('') || '<p class="empty" style="grid-column:1/-1">No books match. Try a different search.</p>';
  };
  $('#q').oninput = () => { clearTimeout(timer); timer = setTimeout(load, 250); }; $('#cat').onchange = $('#pdf').onchange = load;
  const open = async id => {
    const b = await api('/books/' + id);
    const m = modal(`<div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="width:130px;flex:none">${cover(b)}</div><div class="grow"><h2>${esc(b.title)}</h2><p class="muted">${esc(b.author)} \u00B7 ${esc(b.category?.name || 'Uncategorised')} \u00B7 ${esc(b.year || '')}</p>
    <p>${esc(b.description) || 'No description yet.'}</p><p><span class="tag ${b.available ? 'ok' : 'bad'}">${b.available ? b.availableQuantity + ' of ' + b.quantity + ' available' : 'All copies borrowed'}</span> <span class="tag">ISBN ${esc(b.isbn)}</span></p></div></div>
    <div class="row" style="margin-top:16px"><button class="btn" id="bw" ${b.available ? '' : 'disabled'}>Borrow</button>${b.hasPdf ? '<button class="btn ghost" id="rd">Read online</button><button class="btn ghost" id="dl">Download</button>' : ''}
    ${admin ? '<button class="btn ghost" id="ed">Edit</button><button class="btn danger" id="rm">Delete</button>' : ''}<button class="btn ghost" data-close style="margin-left:auto">Close</button></div>`);
    $('#bw', m).onclick = async () => { await borrowBook(id); m.remove(); load(); };
    $('#rd', m)?.addEventListener('click', () => openReader(id, b.title)); $('#dl', m)?.addEventListener('click', () => downloadPdf(id, b.title).catch(() => {}));
    $('#ed', m)?.addEventListener('click', () => { m.remove(); form(b); });
    $('#rm', m)?.addEventListener('click', async () => { if (confirm(`Delete "${b.title}"? This also removes its files.`)) { await api('/books/' + id, { method: 'DELETE' }); toast('Book deleted.'); m.remove(); load(); } });
  };
  const form = (b = {}) => {
    const f = (id, lbl, v = '', t = 'text') => `<div><label for="${id}">${lbl}</label><input id="${id}" type="${t}" value="${esc(v)}"></div>`;
    const m = modal(`<h2>${b._id ? 'Edit book' : 'Add a book'}</h2><form id="bf" class="grid g3" style="gap:0 14px">${f('title', 'Title', b.title)}${f('author', 'Author', b.author)}${f('isbn', 'ISBN', b.isbn)}
    <div><label for="category">Category</label><select id="category">${cats.map(c => `<option value="${c._id}" ${b.category?._id === c._id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
    ${f('publisher', 'Publisher', b.publisher)}${f('year', 'Year', b.year, 'number')}${f('quantity', 'Copies', b.quantity ?? 1, 'number')}
    <div><label for="cv">Cover (JPG, PNG, WebP)</label><input id="cv" type="file" accept="image/*"></div><div><label for="pf">PDF file</label><input id="pf" type="file" accept="application/pdf"></div>
    <div style="grid-column:1/-1"><label for="description">Description</label><textarea id="description" rows="3">${esc(b.description)}</textarea></div>
    <div class="row" style="grid-column:1/-1;margin-top:14px"><button class="btn">Save book</button><button type="button" class="btn ghost" data-close>Cancel</button></div></form>`);
    $('#bf', m).onsubmit = async e => { e.preventDefault(); const fd = new FormData();
      ['title', 'author', 'isbn', 'category', 'publisher', 'year', 'quantity', 'description'].forEach(k => fd.append(k, $('#' + k, m).value));
      if ($('#cv', m).files[0]) fd.append('cover', $('#cv', m).files[0]); if ($('#pf', m).files[0]) fd.append('pdf', $('#pf', m).files[0]);
      try { await api(b._id ? '/books/' + b._id : '/books', { method: b._id ? 'PUT' : 'POST', body: fd }); toast('Book saved.'); m.remove(); load(); } catch {} };
  };
  el.onclick = e => { const c = e.target.closest('.book'); if (c) open(c.dataset.id); };
  $('#add')?.addEventListener('click', () => form());
  await load(); if (qs.get('open')) open(qs.get('open'));
})();
