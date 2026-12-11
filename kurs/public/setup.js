api('/api/setup').then(d => { document.getElementById(d.needed ? 'f' : 'done').hidden = false; });
document.getElementById('f').addEventListener('submit', async e => {
  e.preventDefault();
  const err = document.getElementById('err'); err.textContent = '';
  try {
    await api('/api/setup', { email: email.value, password: pw.value });
    await api('/api/login', { email: email.value, password: pw.value, deviceId: deviceId() });
    location.href = '/admin';
  } catch (x) { err.textContent = x.code || 'Помилка'; }
});
