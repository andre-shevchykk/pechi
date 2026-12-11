fetch('/api/plans').then(r => r.json()).then(d => {
  const ol = document.getElementById('lessons');
  for (const l of d.lessons) {
    const li = document.createElement('li');
    const b = document.createElement('b'); b.textContent = `Урок ${l.id}. ${l.title}`;
    li.append(b, l.about);
    ol.append(li);
  }
});
