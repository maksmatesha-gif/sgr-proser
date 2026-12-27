(function(){
if('serviceWorker' in navigator) addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
  // свёрнутое приложение: при возвращении проверяем обновления
  let hidden=0;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){hidden=Date.now();return}
    reg.update().catch(()=>{});
    const typing=[...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea')].some(i=>i.value);
    if(hidden&&Date.now()-hidden>30*60*1000&&navigator.onLine&&!typing)location.reload();
  });
}).catch(()=>{}));
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(app){
  const I={'./':['Главная','M4 11 12 4l8 7v9H4z'],'sgr.html':['СГР','M12 3l8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6z'],'guide.html':['Подбор','M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5'],'prices.html':['Цены','M4 5h16v14H4zM8 10h8M8 14h5'],'contacts.html':['Контакты','M4 5h16v12H10l-5 4v-4H4z']};
  const cur=location.pathname.split('/').pop().replace('index.html','')||'./';
  const n=document.createElement('nav');n.className='app-nav';
  n.innerHTML=Object.entries(I).map(([u,[t,d]])=>`<a href="${u}"${u===cur?' aria-current="page"':''}><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${t}</a>`).join('');
  document.body.append(n);document.body.classList.add('is-app');return;
}
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
let ev=null,b;
function show(){
  try{if(localStorage.getItem('pwa-hide'))return}catch(e){}
  if(b)return;
  b=document.createElement('div');b.className='pwa-bar';
  b.innerHTML=`<span>${ios?'Установить: «Поделиться» → «На экран Домой»':'ПроСерт как приложение на телефоне'}</span>${ios?'':'<button class="go">Установить</button>'}<button class="x" aria-label="Закрыть">×</button>`;
  document.body.append(b);
  b.querySelector('.x').onclick=()=>{b.remove();try{localStorage.setItem('pwa-hide','1')}catch(e){}};
  const go=b.querySelector('.go');if(go)go.onclick=async()=>{b.remove();if(ev){ev.prompt();ev=null}};
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;show()});
if(ios)addEventListener('load',show);
})();
