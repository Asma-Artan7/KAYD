(async () => {
  const el = shell('dashboard', 'Welcome back, ' + (KAYD.user()?.name.split(' ')[0] || 'reader')); if (!el) return;
  const d = await api('/dashboard');
  if (d.unread) $('#bell').insertAdjacentHTML('beforeend', `<span class="dot">${d.unread}</span>`);
  const pct = Math.min(d.goal.done / d.goal.target, 1), C = 2 * Math.PI * 48;
  const r = d.reading[0];
  el.insertAdjacentHTML('beforeend', `
  <div class="grid g3" style="margin-top:18px">
    <div class="card"><div class="muted">Reading streak</div><div class="stat"><b>${d.streak} day${d.streak === 1 ? '' : 's'}</b></div><div class="muted">${d.streak ? 'Keep it going \u2013 open a book today.' : 'Open a book today to start a streak.'}</div></div>
    <div class="card"><div class="muted">Currently reading</div>${r ? `<div class="row" style="flex-wrap:nowrap;margin-top:8px"><div style="width:56px;flex:none">${cover(r.book)}</div><div><b>${esc(r.book.title)}</b><div class="muted">${esc(r.book.author)}</div><div class="muted">Due ${fmt(r.dueDate)}</div></div></div>` : '<p class="muted">Nothing borrowed yet. Pick a title from Discover below.</p>'}</div>
    <div class="card row" style="flex-wrap:nowrap"><svg class="radial" viewBox="0 0 120 120" role="img" aria-label="${d.goal.done} of ${d.goal.target} books"><circle cx="60" cy="60" r="48" fill="none" stroke="var(--panel2)" stroke-width="10"/><circle cx="60" cy="60" r="48" fill="none" stroke="var(--gold)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle">${d.goal.done}/${d.goal.target}</text></svg>
    <div><b>Reading goal</b><div class="muted">${d.goal.target - d.goal.done > 0 ? (d.goal.target - d.goal.done) + ' books to go this year' : 'Goal reached \u2013 well read!'}</div></div></div>
  </div>
  ${d.admin ? `<div class="sec"><h2>Library at a glance</h2></div><div class="grid g4">${Object.entries({ Books: d.admin.stats.books, Users: d.admin.stats.users, Borrowed: d.admin.stats.borrowed, Overdue: d.admin.stats.overdue, Categories: d.admin.stats.categories }).map(([k, v]) => `<div class="card stat"><b>${v}</b><span class="muted">${k}</span></div>`).join('')}</div>
  <div class="grid g2" style="margin-top:16px"><div class="card"><h3>Monthly borrowing</h3><canvas id="c1" height="150"></canvas></div><div class="card"><h3>Popular categories</h3><canvas id="c2" height="150"></canvas></div></div>
  <div class="card" style="margin-top:16px"><h3>Recent activity</h3><div class="tablewrap"><table><tbody>${d.admin.logs.map(l => `<tr><td>${esc(l.user?.name || 'System')}</td><td>${esc(l.action)}</td><td class="muted">${esc(l.detail)}</td><td class="muted">${fmt(l.createdAt)}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
  <div class="sec"><h2>Discover something new</h2></div><div class="shelf" id="disc">${d.discover.map(bookCard).join('') || '<p class="empty">No books yet.</p>'}</div>
  <div class="sec"><h2>Recently added</h2></div><div class="books" id="rec">${d.recent.map(bookCard).join('')}</div>`);
  el.onclick = e => { const b = e.target.closest('.book'); if (b) location.href = 'books.html?open=' + b.dataset.id; };
  if (d.admin && window.Chart) {
    const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], gold = '#e0b04a', grid = { color: 'rgba(128,140,180,.2)' };
    new Chart($('#c1'), { type: 'line', data: { labels: d.admin.monthly.map(m => M[m._id.m - 1]), datasets: [{ data: d.admin.monthly.map(m => m.n), borderColor: gold, backgroundColor: 'rgba(224,176,74,.15)', fill: true, tension: .3 }] }, options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid }, x: { grid: { display: false } } } } });
    new Chart($('#c2'), { type: 'bar', data: { labels: d.admin.popular.map(p => p._id), datasets: [{ data: d.admin.popular.map(p => p.n), backgroundColor: gold, borderRadius: 6 }] }, options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid }, x: { grid: { display: false } } } } });
  }
})();
