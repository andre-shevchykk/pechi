const why = new URLSearchParams(location.search).get('why');
if (why && REASONS[why]) document.getElementById('why').textContent = REASONS[why];
document.getElementById('f').addEventListener('submit', async e => {
  e.preventDefault();
  const err = document.getElementById('err'); err.textContent = '';
  try {
    const { user } = await api('/api/login', { email: email.value, password: pw.value, deviceId: deviceId() });
    location.href = user.role === 'admin' ? '/admin' : '/kurs';
  } catch (x) { err.textContent = REASONS[x.code] || 'Помилка входу'; }
});
