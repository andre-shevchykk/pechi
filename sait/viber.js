/* Viber: якщо програми немає на телефоні, посилання viber:// показує в Safari помилку
   «адреса недійсна» замість сайту. Тому спершу показуємо вікно з номером. */
(function(){
 const N='+380678014880',T='067 801 48 80',U='viber://chat?number=%2B380678014880';
 let d;
 function make(){
  const s=document.createElement('style');
  s.textContent='.vbx{border:0;padding:24px 20px;border-radius:18px;width:min(92vw,400px);box-sizing:border-box;background:#fff;color:#1d1916;font:18px/1.45 Rubik,system-ui,sans-serif;text-align:center}.vbx::backdrop{background:#000a}.vbx b{display:block;font-size:28px;margin:4px 0 8px}.vbx p{margin:0 0 16px;color:#5c534d;font-size:17px}.vbx a,.vbx button{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;box-sizing:border-box;margin-top:10px;border:0;border-radius:12px;font:700 18px Rubik,system-ui,sans-serif;text-decoration:none;cursor:pointer}.vbx .o{background:#7360f2;color:#fff}.vbx .c{background:#ff7a2f;color:#1b0f08}.vbx .k{background:#f0e9e3;color:#1d1916}.vbx .x{background:none;color:#5c534d;min-height:44px}';
  document.head.append(s);
  d=document.createElement('dialog');d.className='vbx';d.setAttribute('aria-label','Написати у Viber');
  d.innerHTML='Наш номер у Viber<b>'+T+'</b><p>Якщо Viber немає на телефоні, просто подзвоніть.</p><a class="o" data-go href="'+U+'">Відкрити Viber</a><a class="c" href="tel:'+N+'">Подзвонити</a><button class="k" type="button">Скопіювати номер</button><button class="x" type="button">Закрити</button>';
  document.body.append(d);
  const k=d.querySelector('.k');
  k.onclick=async()=>{try{await navigator.clipboard.writeText(N);k.textContent='Номер скопійовано'}catch(e){k.textContent=N}};
  d.querySelector('.x').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d)d.close()};
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="viber:"]');
  if(!a||a.hasAttribute('data-go')||!window.HTMLDialogElement)return;
  e.preventDefault();if(!d)make();d.querySelector('.k').textContent='Скопіювати номер';d.showModal();
 });
})();
