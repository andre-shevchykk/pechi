const tb = document.getElementById('tb');
const el = (tag, text) => { const n = document.createElement(tag); if (text != null) n.textContent = text; return n; };
function showPw(email, pw) {
  const p = document.getElementById('newpw');
  p.hidden = false; p.textContent = `Дані для входу: ${email} / ${pw}. Надішліть учню і не зберігайте пароль ніде ще.`;
}
async function load() {
  let d;
  try { d = await api('/api/admin/users'); } catch (e) { location.href = '/login?why=' + (e.code || ''); return; }
  tb.innerHTML = '';
  for (const u of d.users) {
    const tr = el('tr');
    const c1 = el('td', u.email); c1.append(el('div', u.name)); if (u.blocked) c1.append(el('b', '⛔ заблоковано'));
    const hrs = el('td');
    const inp = el('input'); inp.type = 'number'; inp.min = 0; inp.value = u.consultHoursLeft; inp.style.width = '80px';
    inp.onchange = () => api(`/api/admin/users/${u.id}/hours`, { hours: inp.value }).then(load);
    hrs.append(inp);
    const dev = el('td', u.device ? `${u.device.ua.slice(0, 60)}… (${new Date(u.device.lastSeen).toLocaleString('uk-UA')})` : '—');
    dev.className = 'small';
    const act = el('td');
    const ub = el('button', 'Розблокувати / скинути пристрої'); ub.className = 'btn ghost';
    ub.onclick = () => api(`/api/admin/users/${u.id}/unblock`, {}).then(load);
    const rp = el('button', 'Новий пароль'); rp.className = 'btn ghost';
    rp.onclick = async () => { const r = await api(`/api/admin/users/${u.id}/reset-password`, {}); showPw(u.email, r.password); load(); };
    act.append(ub, rp);
    tr.append(c1, el('td', u.planTitle), hrs, dev, el('td', u.deviceSwitches30d), act);
    tb.append(tr);
  }
}
api('/api/plans').then(d => {
  for (const [k, p] of Object.entries(d.plans)) { const o = el('option', p.title); o.value = k; pl.append(o); }
});
document.getElementById('add').addEventListener('submit', async e => {
  e.preventDefault();
  try { const r = await api('/api/admin/users', { email: em.value, name: nm.value, plan: pl.value }); showPw(r.user.email, r.password); em.value = nm.value = ''; load(); }
  catch (x) { alert(x.code || 'Помилка'); }
});
document.getElementById('out').onclick = async e => { e.preventDefault(); await api('/api/logout', {}).catch(() => {}); location.href = '/login'; };
load();
