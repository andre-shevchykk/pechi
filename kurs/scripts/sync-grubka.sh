#!/bin/bash
# 3D-грубка для учнів курсу: ті самі файли, що в «Нашому бізнесі» (prohrama/public/grubka), лише сторінка в режимі курсу.
# Запускати після кожної зміни грубки: bash kurs/scripts/sync-grubka.sh
set -e
cd "$(dirname "$0")/../.."
S=prohrama/public/grubka D=kurs/public/grubka
mkdir -p $D
cp $S/{model.js,grubka.js,grubka.css,three.min.js} $D/
python3 - "$S/index.html" "$D/index.html" <<'P'
import re,sys
h=open(sys.argv[1]).read()
def r(a,b):
    global h
    assert h.count(a)==1,a
    h=h.replace(a,b)
h=re.sub(r'<!--pwa-->.*?<!--/pwa-->','',h,flags=re.S)
h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h)
r('<html lang="uk">','<html lang="uk" data-kurs>')
r('<header>','<header><a class="home" href="/kurs">‹ До курсу</a>')
r('href="grubka.css"','href="/grubka/grubka.css"')
for f in ('three.min.js','model.js','grubka.js'): r(f'src="{f}"',f'src="/grubka/{f}"')
r('<section id="t-rows" hidden>','<section id="t-rows" hidden>\n<div id="ur" aria-label="Уроки"></div>')
r('<section id="t-pick">','<section id="t-pick">\n<button id="film">↺ Грубка, як у відео</button>')
r('Переслати людині','Переслати список'); r('Так побачить людина. Текст можна змінити прямо тут.','Собі, у магазин або замовнику. Текст можна змінити прямо тут.')
open(sys.argv[2],'w').write(h)
P
