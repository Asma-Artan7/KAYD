(async () => {
  const admin = KAYD.user()?.role === 'admin', el = shell('borrowing', admin ? 'All loans' : 'My loans'); if (!el) return;
  const load = async () => {
    const rows = await api(admin ? '/borrows' : '/borrows/mine');
    $('#t')?.remove();
    el.insertAdjacentHTML('beforeend', `<div class="card tablewrap" id="t" style="margin-top:16px"><table><thead><tr>${admin ? '<th>Member</th>' : ''}<th>Book</th><th>Borrowed</th><th>Due</th><th>Status</th><th>Fine</th><th></th></tr></thead><tbody>
    ${rows.map(r => `<tr class="${r.overdue ? 'late' : ''}">${admin ? `<td>${esc(r.user?.name)}</td>` : ''}<td>${esc(r.book?.title || 'Deleted book')}</td><td>${fmt(r.borrowDate)}</td><td>${fmt(r.dueDate)}</td>
    <td><span class="tag ${r.overdue ? 'bad' : r.status === 'returned' ? 'ok' : ''}">${r.overdue ? 'Overdue' : r.status}</span></td><td>${r.fine ? '$' + r.fine : '\u2013'}</td>
    <td>${r.status === 'borrowed' ? `<button class="btn sm" data-ret="${r._id}">Return</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="7" class="empty">No loans yet. Browse the <a href="books.html">Library</a> to borrow your first book.</td></tr>`}</tbody></table></div>`);
  };
  el.onclick = async e => { const id = e.target.dataset.ret; if (!id) return; const r = await api(`/borrows/${id}/return`, { method: 'PUT' }); toast(r.message); load(); };
  load();
})();
