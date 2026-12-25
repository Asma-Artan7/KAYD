const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KAYD = { token: () => localStorage.getItem('kayd_token'), user: () => JSON.parse(localStorage.getItem('kayd_user') || 'null') };

function toast(msg, err) {
  let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.textContent = msg; box.append(t); setTimeout(() => t.remove(), 4500);
}
async function api(path, { method = 'GET', body, raw } = {}) {
  const h = {}; if (KAYD.token()) h.Authorization = 'Bearer ' + KAYD.token();
  if (body && !(body instanceof FormData)) { h['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
  let res;
  try { res = await fetch('/api' + path, { method, headers: h, body }); }
  catch { toast('Can\u2019t reach the server. Check your connection and try again.', true); throw new Error('network'); }
  if (res.status === 401 && !location.pathname.endsWith('index.html') && location.pathname !== '/') { localStorage.clear(); location.href = 'index.html'; throw new Error('auth'); }
  if (raw && res.ok) return res;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { toast(data.message || 'Something went wrong.', true); throw new Error(data.message); }
  return data;
}
const fmt = d => d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '\u2013';
const hue = s => [...String(s)].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360;
// Jeldadka buugaagta: naqshad u gaar ah buug kasta (marka aan sawir cover la soo gelin)
const COVERS = [ // [title, midab 1, midab 2, midab qurux, qoraalka, sawirka]
  ['The Silent Orbit', '#0b1035', '#3b1d6e', '#ffcf5c', '#fff', a => `<circle cx="100" cy="185" r="34" fill="${a}"/><ellipse cx="100" cy="185" rx="80" ry="24" fill="none" stroke="#7ee8fa" stroke-width="3" transform="rotate(-18 100 185)"/><circle cx="170" cy="155" r="7" fill="#fff"/><g fill="#fff"><circle cx="30" cy="125" r="2"/><circle cx="160" cy="245" r="2"/><circle cx="45" cy="240" r="1.5"/><circle cx="178" cy="112" r="1.5"/></g>`],
  ['Atlas of Stars', '#012a4a', '#01497c', '#ffe66d', '#fff', a => `<g stroke="#89c2d9" fill="none" opacity=".6"><circle cx="100" cy="185" r="70"/><circle cx="100" cy="185" r="45"/><path d="M30 185H170M100 115V255"/></g><path d="M52 210L80 160L112 178L140 138L158 200" stroke="${a}" stroke-width="2" fill="none"/><g fill="${a}"><circle cx="52" cy="210" r="5"/><circle cx="80" cy="160" r="7"/><circle cx="112" cy="178" r="4"/><circle cx="140" cy="138" r="8"/><circle cx="158" cy="200" r="5"/></g>`],
  ['Empires of Salt', '#f4e3c1', '#d9a066', '#7a2e0e', '#3b1606', a => `<circle cx="100" cy="150" r="30" fill="#e4572e"/><path d="M20 245L75 165L130 245Z" fill="${a}"/><path d="M80 245L135 180L190 245Z" fill="#a8461f"/><path d="M0 245H200V264H0Z" fill="#fff8ea"/>`],
  ['Clean Systems', '#f7f7f2', '#e4e4dc', '#ff4d00', '#111', a => `<g stroke="#111" stroke-width="3" fill="none"><path d="M60 140H140V190H60V240H140"/></g><rect x="38" y="118" width="44" height="44" fill="${a}"/><circle cx="140" cy="140" r="22" fill="#111"/><circle cx="60" cy="240" r="18" fill="#111"/><rect x="118" y="218" width="44" height="44" fill="${a}"/>`],
  ['Verses of the Horn', '#7b0d1e', '#3d0814', '#f2b134', '#fff4dc', a => `<g fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"><path d="M55 250C30 170 70 120 150 125C110 140 85 180 90 250Z"/><path d="M115 180q20 -12 40 0M110 205q25 -14 52 0M112 230q22 -12 46 0"/></g>`],
  ['The Examined Day', '#ffd6a5', '#ff8fab', '#5a189a', '#2b0a4d', a => `<circle cx="100" cy="200" r="55" fill="#fff3b0"/><path d="M0 200H200V300H0Z" fill="${a}"/><g stroke="#ffd6a5" stroke-width="3"><path d="M45 215H155M62 230H138M80 245H120"/></g>`],
  ['Night Library', '#14213d', '#000814', '#fca311', '#fff', a => `<circle cx="155" cy="125" r="18" fill="#fff1c1"/><circle cx="147" cy="119" r="16" fill="#101b33"/><g fill="${a}"><path d="M35 160h18v75H35zM78 150h14v85H78zM126 175h20v60h-20z"/></g><g fill="#e5e5e5"><path d="M57 172h16v63H57zM97 168h24v67H97zM151 158h15v77h-15z"/></g><path d="M22 236H178V243H22Z" fill="#8d5524"/>`],
  ['Quantum Gardens', '#003d2e', '#00151a', '#39ffb6', '#fff', a => `<g fill="none" stroke="${a}" stroke-width="2"><ellipse cx="100" cy="170" rx="55" ry="18"/><ellipse cx="100" cy="170" rx="55" ry="18" transform="rotate(60 100 170)"/><ellipse cx="100" cy="170" rx="55" ry="18" transform="rotate(120 100 170)"/><path d="M100 188V262M100 240q-30 0 -38 -25q30 0 38 25q8 -28 40 -28q-8 30 -40 28"/></g><circle cx="100" cy="170" r="11" fill="#ff5da2"/>`],
  ['Trade Winds', '#90e0ef', '#0077b6', '#d62828', '#03045e', a => `<path d="M103 120V225H45Z" fill="#fff"/><path d="M110 140V225H158Z" fill="${a}"/><path d="M40 232H165L145 255H60Z" fill="#5c2e0b"/><g fill="none" stroke="#caf0f8" stroke-width="4"><path d="M0 262q25 -14 50 0t50 0t50 0t50 0"/></g>`],
  ['JavaScript Deeply', '#f7df1e', '#f2b705', '#111', '#111', a => `<rect x="25" y="130" width="150" height="120" rx="10" fill="${a}"/><g fill="#f7df1e" font-family="monospace" font-weight="bold"><text x="100" y="208" font-size="54" text-anchor="middle">{ }</text></g><g fill="#ff5f56"><circle cx="42" cy="146" r="5"/></g><circle cx="58" cy="146" r="5" fill="#ffbd2e"/><circle cx="74" cy="146" r="5" fill="#27c93f"/>`],
  ['Desert Rain', '#5e2b97', '#f08a4b', '#8ecdf7', '#fff', a => `<g stroke="${a}" stroke-width="4" stroke-linecap="round"><path d="M40 125l-8 22M75 140l-8 22M115 122l-8 22M150 145l-8 22M178 118l-8 22M55 180l-8 22M135 185l-8 22"/></g><path d="M0 240Q55 195 110 235T200 228V264H0Z" fill="#7f2f1d"/><path d="M98 236V180M98 210H82V192M98 200H114V184" stroke="#1b4332" stroke-width="9" fill="none" stroke-linecap="round"/>`],
  ['On Reading Slowly', '#e8f1e4', '#b7d3b0', '#1b4332', '#10261c', a => `<path d="M100 165C75 145 45 148 25 158V240C50 230 78 232 100 248C122 232 150 230 175 240V158C155 148 125 145 100 165Z" fill="#fffdf5" stroke="${a}" stroke-width="4"/><path d="M100 165V248M40 178q22 -7 45 3M40 196q22 -7 45 3M40 214q22 -7 45 3M115 181q22 -10 45 -3M115 199q22 -10 45 -3M115 217q22 -10 45 -3" fill="none" stroke="${a}" stroke-width="2"/>`]
];
const xml = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function coverArt(b) {
  const title = String(b.title || ''), [, c1, c2, accent, ink, draw] = COVERS.find(c => c[0] === title) || COVERS[hue(title) % COVERS.length];
  const lines = [''];
  title.split(/\s+/).forEach(w => { const i = lines.length - 1; if (!lines[i]) lines[i] = w; else if ((lines[i] + ' ' + w).length <= 13) lines[i] += ' ' + w; else lines.push(w); });
  const size = Math.min(24, Math.floor(290 / Math.max(...lines.map(l => l.length), 1)));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="200" height="300" fill="url(#g)"/>${draw(accent)}<g font-family="Georgia,serif" font-weight="bold" fill="${ink}" text-anchor="middle">${lines.slice(0, 4).map((l, i) => `<text x="100" y="${36 + i * 26}" font-size="${size}">${xml(l)}</text>`).join('')}</g><text x="100" y="286" font-family="Verdana,sans-serif" font-size="12" fill="${['Desert Rain', 'The Examined Day', 'Trade Winds'].includes(title) ? '#fff' : ink}" text-anchor="middle">${xml(b.author)}</text><path d="M9 0V300" stroke="#000" stroke-opacity=".25" stroke-width="3"/></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27');
}
const cover = (b, big) => `<div class="cover" role="img" aria-label="${esc(b.title)}" style="background-image:url('${b.cover ? esc(b.cover) : coverArt(b)}')"></div>`;
const bookCard = b => `<div class="book" data-id="${esc(b._id)}" tabindex="0">${cover(b)}<div class="t">${esc(b.title)}</div><div class="muted">${esc(b.author)}</div></div>`;

function setTheme(t) { document.documentElement.dataset.theme = t; localStorage.setItem('kayd_theme', t); }
setTheme(localStorage.getItem('kayd_theme') || 'dark');

function modal(html, wide) {
  const m = document.createElement('div'); m.className = 'modal' + (wide ? ' wide' : ''); m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) { m.remove(); m.onclose?.(); } });
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { m.remove(); m.onclose?.(); document.removeEventListener('keydown', k); } });
  document.body.append(m); return m;
}

// Shared page shell: sidebar + top bar. Returns the content element.
function shell(page, title) {
  const u = KAYD.user();
  if (!KAYD.token() || !u) { location.href = 'index.html'; return; }
  const nav = [['dashboard', 'Dashboard', '\u25A6'], ['books', 'Library', '\uD83D\uDCDA'], ['borrowing', 'Borrowing', '\u21C4']];
  if (u.role === 'admin') nav.push(['users', 'Users', '\uD83D\uDC65']);
  document.body.innerHTML = `<div class="shell"><nav class="side" aria-label="Main"><div class="brand">KAYD</div>
    ${nav.map(n => `<a href="${n[0]}.html" class="${n[0] === page ? 'on' : ''}"><span>${n[2]}</span>${n[1]}</a>`).join('')}
    <a href="books.html?pdf=1"><span>\uD83D\uDCC4</span>PDFs</a></nav>
    <div class="main"><header class="top"><form id="gs" role="search"><input id="gq" type="search" placeholder="Search title, author or ISBN" aria-label="Search books"></form>
    <button class="icon" id="bell" aria-label="Notifications">\uD83D\uDD14</button><button class="icon" id="theme" aria-label="Toggle light or dark theme">\u25D0</button>
    <button class="icon" id="me" title="Sign out">${esc(u.name.split(' ')[0])} \u00B7 Sign out</button></header>
    <main class="content" id="page"><h1 style="margin-bottom:6px">${esc(title)}</h1></main></div></div>`;
  $('#gs').onsubmit = e => { e.preventDefault(); location.href = 'books.html?q=' + encodeURIComponent($('#gq').value); };
  $('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  $('#me').onclick = () => { localStorage.clear(); location.href = 'index.html'; };
  $('#bell').onclick = async () => { const n = await api('/notifications'); $('#bell .dot')?.remove(); n.length ? n.slice(0, 4).forEach(x => toast(x.message)) : toast('You\u2019re all caught up.'); };
  return $('#page');
}

// Secure PDF reader: fetches with the JWT, shows from a blob URL.
async function openReader(id, title) {
  const m = modal(`<div class="row sp"><h3>${esc(title)}</h3><button class="btn ghost sm" data-close>Close</button></div><p class="muted" id="rl">Opening your book\u2026</p><iframe title="${esc(title)}" hidden></iframe>`, true);
  try {
    const r = await api(`/books/${id}/read`, { raw: true }); const url = URL.createObjectURL(await r.blob());
    const f = $('iframe', m); f.src = url; f.hidden = false; $('#rl', m).remove(); m.onclose = () => URL.revokeObjectURL(url);
  } catch { m.remove(); }
}
async function downloadPdf(id, title) {
  const r = await api(`/books/${id}/download`, { raw: true }); const a = document.createElement('a');
  a.href = URL.createObjectURL(await r.blob()); a.download = title + '.pdf'; a.click(); URL.revokeObjectURL(a.href);
}
async function borrowBook(id) { const b = await api('/borrows/' + id, { method: 'POST' }); toast('Borrowed! Due ' + fmt(b.dueDate)); return b; }
