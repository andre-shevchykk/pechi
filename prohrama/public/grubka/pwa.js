/* Грубка як програма на телефоні: іконка, робота без інтернету, повернення в «Наш бізнес». */
(()=>{
navigator.serviceWorker?.register('/sw.js').catch(()=>{});
const main=document.querySelector('main'),solo=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(new URLSearchParams(location.search).has('z')){const a=document.createElement('a');a.href='/';a.className='home';a.textContent='‹ Наш бізнес';document.querySelector('header').prepend(a);return}
if(solo)return;
const ios=/iPhone|iPad/.test(navigator.userAgent),d=document.createElement('details');d.className='inst';
d.innerHTML='<summary>Поставити іконкою на телефон</summary><p>'+(ios?'Відкрий цю сторінку в Safari. Натисни «Поділитися» (квадрат зі стрілкою), потім «На початковий екран».':'Відкрий цю сторінку в Chrome. Натисни ⋮ вгорі справа, потім «Додати на головний екран».')+'</p><p>Один раз відкрий іконку з інтернетом, далі працює і без нього.</p>';
main.append(d);
let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;d.replaceWith(Object.assign(document.createElement('div'),{className:'inst',id:'inst'}));const b=document.createElement('button');b.className='go';b.textContent='Поставити іконкою на телефон';b.onclick=()=>ask.prompt();document.getElementById('inst').append(b)});
addEventListener('appinstalled',()=>document.getElementById('inst')?.remove());
})();
