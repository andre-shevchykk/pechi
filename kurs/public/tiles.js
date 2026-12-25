const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
// Плитка курсу з фото: img/<код курсу>.webp. Немає фото: лишається цегляне тло.
function courseTile(c, tag) {
  const t = el(tag, 'tile'), pic = el('div', 'pic'), body = el('div', 'body'), img = el('img');
  img.src = `/img/${c.id}.webp`; img.alt = ''; img.onerror = () => img.remove();
  pic.append(img); body.append(el('b', null, c.title), el('p', null, c.about)); t.append(pic, body);
  return t;
}
