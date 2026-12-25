(async () => {
  const el = shell('users', 'Members'); if (!el) return;
  if (KAYD.user().role !== 'admin') { el.innerHTML = '<p class="empty">This area is for administrators only.</p>'; return; }
  const load = async () => {
    const us = await api('/users'); $('#t')?.remove();
    el.insertAdjacentHTML('beforeend', `<div class="card tablewrap" id="t" style="margin-top:16px"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr></thead><tbody>
    ${us.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.role)}</td><td><span class="tag ${u.status === 'active' ? 'ok' : 'bad'}">${u.status}</span></td><td>${fmt(u.createdAt)}</td>
    <td class="row"><button class="btn ghost sm" data-h="${u._id}" data-n="${esc(u.name)}">View history</button><button class="btn ${u.status === 'active' ? 'danger' : ''} sm" data-s="${u._id}" data-to="${u.status === 'active' ? 'inactive' : 'active'}">${u.status === 'active' ? 'Deactivate' : 'Activate'}</button></td></tr>`).join('')}</tbody></table></div>`);
  };
  el.onclick = async e => {
    const d = e.target.dataset;
    if (d.s) { try { await api(`/users/${d.s}/status`, { method: 'PUT', body: { status: d.to } }); toast('User updated.'); load(); } catch {} }
    if (d.h) { const h = await api(`/users/${d.h}/history`);
      modal(`<div class="row sp"><h3>${esc(d.n)}\u2019s borrowing history</h3><button class="btn ghost sm" data-close>Close</button></div><div class="tablewrap"><table><tbody>${h.map(r => `<tr><td>${esc(r.book?.title || 'Deleted book')}</td><td>${fmt(r.borrowDate)}</td><td><span class="tag">${r.status}</span></td></tr>`).join('') || '<tr><td class="empty">No borrowing yet.</td></tr>'}</tbody></table></div>`); }
  };
  load();
})();
