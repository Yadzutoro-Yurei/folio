'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)], root=$('#stage'),dlg=$('#dialog');
const paths={
 heart:'<path d="M12 21S2 15 2 8.6c0-5.8 7-7.5 10-2.2 3-5.3 10-3.6 10 2.2C22 15 12 21 12 21Z"/>',
 bag:'<path d="M4.6 8h14.8L21 21H3ZM8 10V6a4 4 0 0 1 8 0v4"/>',
 user:'<circle cx="12" cy="7.5" r="4.3"/><path d="M3.7 21c.7-8.5 16-8.5 16.6 0"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
 chat:'<path d="M3.8 16A9 8.5 0 1 1 9 20l-6 1Z"/><path d="M8 11.6h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',menu:'<path d="M3 8h18M3 16h18"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 sky:'<path d="m4 15 6-10 6 13 4-11"/><circle cx="4" cy="15" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="16" cy="18" r="2"/><circle cx="20" cy="7" r="2"/>',
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 star:'<path d="m12 2 3.2 6.4 7 1-5.1 5 1.2 7.1L12 18l-6.3 3.5 1.2-7.1-5.1-5 7-1Z"/>',
 spark:'<path d="M9 4c.5 5 2 7.5 7 8-5 .6-6.5 3-7 8-.5-5-2-7.4-7-8 5-.5 6.5-3 7-8Zm10-2v6m-3-3h6m-3 11v5m-2.5-2.5h5"/>',
 tune:'<path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/>',
 pin:'<path d="M5 21V4q0-2 2-2h10q2 0 2 2v17l-7-5Z"/>',
 truck:'<path d="M4 17H2V5h12v12H8m6-9h4l4 5v4h-1m-7 0h3"/><circle cx="6" cy="17" r="2"/><circle cx="19" cy="17" r="2"/>',
 moon:'<path d="M20.5 14.5A9 9 0 0 1 9.5 3.4a9 9 0 1 0 11 11.1Z"/>',
 pen:'<path d="m4 16 13-13 4 4L8 20l-5 1ZM14 6l4 4"/>',
 trash:'<path d="M3 6h18m-12 0V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7"/>',
 check:'<path d="M3 12l6 6L21 5"/>',send:'<path d="m3 10 18-7-7 18-3-8Zm8 3 10-10"/>',
 parcel:'<path d="m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10m-5-17 9 5"/>',
 pass:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M6 16q3-5 6 0m3-6h3m-3 4h3"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7v.3"/>'
};
const I=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[k]||''}</svg>`;
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const rub=n=>Number(n).toLocaleString('ru-RU')+' ₽', num=n=>String(n).padStart(3,'0');
const A=(href,t,cl='btn')=>`<a class="${cl}" href="#${href}">${t}</a>`;
const B=(a,t,cl='btn',label='')=>`<button type="button" class="${cl}" data-a="${a}" ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''}>${t}</button>`;
const label=(s,k='spark')=>`<div class="over">${I(k)}${s}</div>`;
const empty=(msg,href='catalog',link='В каталог')=>`<div class="empty">${I('spark')}<h3>${msg}</h3>${A(href,link,'btn gold')}</div>`;
const wrap=(title,body,sup='',cls='')=>`<section class="page ${cls}">${sup}<h1>${title}</h1>${body}</section>`;
const seed=()=>({stars:initialStars(),orders:[],last:10,mode:'family',people:{},about:'Я леплю звёзды из глины. Больше всего люблю момент, когда у фигурки появляется взгляд. Чуть приподнимешь бровь — и вот уже вместо сонного мечтателя на ладони сидит озорник.\nПока сохнет глина, я придумываю для него короткую сказку. А потом открываю карту неба и ищу звезду, с которой он мог бы прилететь.',portrait:'',brand:'Лумира',shipping:'Доставка только по Москве. Время и стоимость согласуются при подтверждении заказа.'});
const person=()=>({fav:[],book:[],read:[],cart:{},chats:{},memory:{},scale:19});
let data=seed(),db=null,me,screen='',id=0,toast,previewItem=null,query='',sort='default',filter='Все',catalogPage=0,skyPage=0,session=0,shown=0;
const star=n=>data.stars.find(x=>x.id===+n),list=()=>data.stars.filter(x=>x.visible),hero=n=>list().find(x=>x.id===+n),talkers=()=>list().filter(x=>x.id<=3);
const art=p=>p.art||photos.model,face=(p,cl='')=>`<img draggable="false" class="face ${cl}" src="${art(p)}" alt="${esc(p.name)}">`;
const price=p=>rub(p.price), name=p=>esc(p.name);
const textLines=s=>String(s).split(/\n+/).filter(Boolean).map(l=>`<p>${esc(l)}</p>`).join('');
function notify(t){clearTimeout(toast);$('#notice').textContent=t;$('#notice').classList.add('on');toast=setTimeout(()=>$('#notice').classList.remove('on'),3000)}
function save(catalog=false){
 if(!db){notify('Память браузера недоступна. Данные сохранятся только до закрытия страницы.');return}
 try{const tx=db.transaction('app','readwrite'),store=tx.objectStore('app');
 const {stars,portrait,...history}=data;
 store.put(history,'lumira');
 if(catalog)store.put({stars,portrait},'collection');
 tx.onabort=()=>notify('Не удалось сохранить. Проверь свободное место.')}catch{notify('Не удалось сохранить изменения')}
}
async function loadData(){
 try{await new Promise((ok,fail)=>{
 const r=indexedDB.open('LumiraModel',1);r.onupgradeneeded=()=>r.result.createObjectStore('app');r.onerror=fail;
 r.onsuccess=()=>{db=r.result;const tx=db.transaction('app'),store=tx.objectStore('app'),g=store.get('lumira'),catalog=store.get('collection');tx.oncomplete=()=>{if(g.result)Object.assign(data,g.result,catalog.result||{});if(!catalog.result)save(true);ok()};tx.onabort=fail}
 })}catch{db=null}
 profile()
}
function profile(){me=data.people[data.mode]??=person()}
function pop(html,cls=''){dlg.className=cls;dlg.innerHTML=B('close',I('close'),'round exit','Закрыть')+html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function confirmBox(title,body,act,yes='Подтвердить'){pop(`<h2>${title}</h2><p>${body}</p><div class="row">${B(act,yes,'btn gold')}${B('close','Отмена')}</div>`)}
function go(to){if(dlg.open)dlg.close();if(location.hash==='#'+to)render();else location.hash=to}
const brand=()=>`<a class="brand" href="#home" title="${esc(data.brand)}">${emblem}<span>${esc(data.brand)}</span></a>`;
const navLinks=[['map','Карта неба'],['catalog','Коллекция'],['library','Сказки'],['friends','Диалоги'],['author','Об авторе']];
function nav(){
 const section=({object:'map',orbit:'map',item:'catalog',story:'library',chat:'friends',passport:'catalog'})[screen]||screen;
 const count=Object.values(me.cart).reduce((a,b)=>a+b,0);
 const direct=(h,k,t,n)=>`<a class="tool" aria-label="${t}" title="${t}" href="#${h}">${I(k)}${n?'<b>'+n+'</b>':''}</a>`;
 $('#top').innerHTML=brand()+'<nav>'+navLinks.map(([a,t])=>A(a,t,a===section?'active':'')).join('')+'</nav><div class="tools">'+B('skySearch',I('search'),'tool searchTool','Найти на карте')+direct('saved','heart','Избранное',me.fav.length)+direct('my','user','Моя галактика',0)+direct('cart','bag','Корзина',count)+B('menu',I('menu'),'tool menu','Меню')+'</div>';
 $('#bottom').innerHTML=`<div>${brand()}<small>Тестовая версия · Данные в этом браузере</small></div><div>${A('catalog','Каталог','')}${A('library','Библиотека','')}${A('friends','Общение','')}</div><div>${A('author','Об авторе','')}${A('delivery','Доставка по Москве','')}${A('my','Моя галактика','')}</div><div>${A('studio',I('pen')+'Панель автора','btn compact')}${B('guide','О макете','link')}</div>`
}
const fav=p=>B('fav:'+p.id,I('heart'),'round like '+(me.fav.includes(p.id)?'yes':''),me.fav.includes(p.id)?'Убрать из избранного':'В избранное');
const addBtn=p=>!p.stock?'<span class="btn muted">Нет в наличии</span>':me.cart[p.id]?A('cart',I('check')+'В корзине','btn gold'):B('add:'+p.id,I('bag')+'В корзину','btn gold');
const placeholder=(small=false)=>`<div class="placeholder"><img alt="Временная серая иллюстрация" loading="lazy" decoding="async" src="${small?'model-small.webp':photos.model}"></div>`;
const photo=(p,small=false)=>p.photo?`<img class="product" decoding="async" loading="lazy" src="${p.photo}" alt="${name(p)} · фото фигурки">`:placeholder(small);
function card(p){return `<article class="card" style="--glow:${p.color}"><div class="visual"><a href="#item-${p.id}" aria-label="${name(p)}">${photo(p,true)}</a>${fav(p)}${p.id<=3?A('chat-'+p.id,I('chat')+'Диалог','chip talk'):''}</div><div class="cardbody"><a href="#item-${p.id}"><h3>${name(p)}</h3><span>${esc(p.role)}</span></a><div class="spread"><strong>${price(p)}</strong>${!p.stock?'<small>Нет в наличии</small>':me.cart[p.id]?A('cart',I('check')+'В корзине','link'):B('add:'+p.id,I('bag'),'round basket','В корзину · '+p.name)}</div></div></article>`}
function cards(a){return `<div class="cards">${a.map(card).join('')}</div>`}
function dust(){
 return `<div class="dust" aria-hidden="true">${Array.from({length:matchMedia('(max-width:760px), (pointer:coarse)').matches?9:24},(_,i)=>`<i style="left:${(i*173.7)%100}%;top:${(i*i*31.21+49)%99}%;width:${i%4?2+i%3:9+i%9}px;animation-delay:-${i*.73}s"></i>`).join('')}<b></b><b></b></div>`
}
function pager(key,n,pages){return pages>1?'<div class="row pages">'+Array.from({length:pages},(_,i)=>B(key+':'+i,i+1,'round '+(i===n?'gold':''))).join('')+'</div>':''}
function catalog(){
 let categories=['Все','С чатом','В наличии',...new Set(list().map(x=>x.sky))];
 return wrap('Коллекция',`<div class="spread filters"><label class="find">${I('search')}<input type="search" placeholder="Найти звёздочку" aria-label="Найти звёздочку" value="${esc(query)}" id="search"></label><select id="sort" aria-label="Сортировка">${[['default','По умолчанию'],['low','Сначала дешевле'],['high','Сначала дороже'],['name','По имени']].map(([v,n])=>`<option value="${v}" ${sort===v?'selected':''}>${n}</option>`).join('')}</select>${A('map',I('sky')+'Карта неба','btn compact')}</div><div class="row chips">${categories.map((s,i)=>B('filter:'+i,esc(s),'chip '+(filter===s?'sel':''))).join('')}</div><div id="results"></div>`)
}
function results(){
 if(!$('#results'))return;
 const term=query.trim().toLowerCase().replaceAll('ё','е');
 let a=list().filter(x=>(x.name+' '+x.role+' '+x.title+' '+x.sky).toLowerCase().replaceAll('ё','е').includes(term)&&(filter==='Все'||filter===x.sky||filter==='С чатом'&&x.id<=3||filter==='В наличии'&&x.stock));
 if(sort==='name')a.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 if(sort==='low'||sort==='high')a.sort((a,b)=>(a.price-b.price)*(sort==='low'?1:-1));
 catalogPage=Math.max(0,Math.min(catalogPage,Math.ceil(a.length/12)-1));
 $('#results').innerHTML=a.length?cards(a.slice(12*catalogPage,12*catalogPage+12))+pager('cat',catalogPage,Math.ceil(a.length/12)):`<div class="empty"><h3>Совпадений нет</h3>${B('resetFilter','Сбросить фильтры')}</div>`
}
function product(p,pre=false){
 if(!p)return missing();
 const slides=[['Фото',photo(p)],...(p.photo2?[['Деталь',`<img class="product" src="${p.photo2}" alt="Деталь">`]]:[]),['Герой',face(p,'float')]];
 shown=Math.min(shown,slides.length-1);
 return `<section class="page"><div class="row crumb">${pre?'Предпросмотр':A('catalog','Каталог','link')+' / '+name(p)}</div><div class="pair"><div><div class="bigart" style="--glow:${p.color}">${slides[shown][1]}${pre?'':fav(p)+B('zoom',I('search'),'round zoom','Рассмотреть крупнее')}</div><div class="row center tabs">${slides.map(([k],i)=>B('slide:'+i,k,'chip '+(shown===i?'sel':''))).join('')}</div></div>
 <div class="info">${label(esc(p.sky))}<h1>${name(p)}</h1><h3>${esc(p.role)}</h3><p>${esc(p.bio)}</p>
 <div class="line spread"><strong class="bigprice">${price(p)}</strong><small>${p.stock?'В наличии · '+p.stock+' шт.':'Нет в наличии'}</small></div>
 ${pre?'<p>Демо · Изменения не сохраняются.</p><h3>'+esc(p.title)+'</h3>'+textLines(p.story||''):`<div class="row">${addBtn(p)}${A('story-'+p.id,I('book')+'Сказка')}${p.id<=3?A('chat-'+p.id,I('chat')+'Общение'):''}</div><div class="line links">${A('orbit-'+p.id,I('target')+'Найти на карте','link')}${A('passport-'+p.id,I('pass')+'Паспорт звезды','link')}${A('delivery',I('truck')+'Доставка по Москве','link')}</div>`}
 </div></div></section>`
}
function zoom(){
 const source=$('.bigart img');if(!source)return;
 const image=source.cloneNode(false);image.classList.remove('float');
 pop('<figure class="lightbox"></figure>','wide');
 $('.lightbox').append(image)
}
function missing(){return wrap('Звезда скрыта',empty('Этот герой пока недоступен'))}
function coverArt(p,cls=''){
 const img=p.cover||(!p.art&&p.photo);
 return img?'<img class="'+cls+'" src="'+img+'" alt="">':face(p,cls?'float':'')
}
function books(a){
 return a.length?'<div class="books">'+a.map(p=>`<article style="--glow:${p.color}"><a href="#story-${p.id}"><div class="cover">${coverArt(p)}</div><div><small>${name(p)} · ${Math.ceil(p.story.length/900)} мин</small><h3>${esc(p.title)}</h3><span class="link">${me.read.includes(p.id)?'Читать ещё раз':'Читать сказку'}</span></div></a>${bookmark(p)}</article>`).join('')+'</div>':empty('Историй пока нет','library','В библиотеку')
}
const bookmark=p=>B('mark:'+p.id,I('pin'),'round '+(me.book.includes(p.id)?'yes':''),me.book.includes(p.id)?'Снять закладку':'В закладки');
function library(){
 const cur=hero(me.last);
 return wrap('Библиотека сказок',`<div class="row margin">${B('random',I('spark')+'Случайная сказка','btn gold')}${A('bookmarks',I('pin')+'Закладки · '+me.book.length)}${cur&&!me.read.includes(cur.id)?A('story-'+cur.id,'Продолжить · '+name(cur),'link'):''}</div>${books(list())}`)
}
function story(p){
 if(!p||!p.story)return missing();
 me.last=p.id;save();
 return `<article class="reader page"><div class="spread">${A('library',I('book')+'Все сказки','link')}<div class="row">${B('font:-1','А−','round','Уменьшить шрифт')}${B('font:1','А+','round','Увеличить шрифт')}${B('night',I('moon'),'round','Сменить фон')}${bookmark(p)}</div></div>
 <div class="chap">${coverArt(p,"storypic")}<div>${label(name(p),'spark')}<h1>${esc(p.title)}</h1></div></div>
 <div class="prose" data-reading="${p.id}" style="font-size:${me.scale}px">${textLines(p.story)}</div><div class="row line">${B('read:'+p.id,I('check')+(me.read.includes(p.id)?'Прочитано':'Отметить прочитанной'),'btn gold')}${A('item-'+p.id,'К герою')}${B('random','Другая сказка')}</div></article>`
}
const tests=[
 ['Где хочется оказаться?',['На лунном берегу','В саду на рассвете','На борту ракеты']],
 ['Что возьмёшь с собой?',['Книгу сказок','Тёплый фонарик','Карту звёзд']],
 ['Что бы ты выбрал?',['Тихий вечер','Весёлый праздник','Далёкий полёт']]
];
let answers=[];
function quiz(){
 const j=answers.length;
 if(!list().length)return pop(empty('Звёзды пока скрыты','home','На главную'));
 if(j===tests.length){
 const scores=['Сумерки','Рассвет','Орбита'].map((sky,i)=>[sky,answers.filter(a=>a===i).length]).sort((a,b)=>b[1]-a[1]);
 const match=list().filter(x=>x.sky===scores[0][0]&&x.stock);
 const p=match[(answers[0]*2+answers[1]+answers[2])%match.length]||list().find(p=>p.stock)||list()[0];
 return pop(`<div class="match">${face(p,'float')}${label('Твоя звезда')}<h2>${name(p)}</h2><p>${esc(p.bio)}</p>${A('item-'+p.id,'Познакомиться','btn gold')}${B('quiz','Пройти заново','link')}</div>`)
 }
 pop(`${label('Вопрос '+(j+1)+' из 3')}<h2>${tests[j][0]}</h2><div class="stack">${tests[j][1].map((s,i)=>B('answer:'+i,s)).join('')}${j?B('previous','Назад','link'):''}</div>`)
}
function delivery(){return wrap('Доставка по Москве',`<div class="box slim">${I('truck')}<h2>Как получить фигурку</h2><p>${esc(data.shipping)}</p><p>Добавь звёздочки в корзину и укажи удобное время. В макете для проверки есть только тестовые контакты. Сумма заказа включает только фигурки.</p><details><summary>Когда оплачивать?</summary><p>Порядок оплаты уточняется. Макет не принимает платежи и не отправляет заказы.</p></details><details><summary>Где найти заказ?</summary><p>Открой «Мою галактику». Там сохраняются тестовые заказы текущего профиля и их статусы.</p></details>${A('catalog','В каталог','btn gold')}</div>`)}
function guide(){pop(`<h2>Как проверить макет</h2><p>Выбери звезду на карте, сравни фото и героя, открой сказку и паспорт. Нажми на звезду с чатом, чтобы попробовать диалог по сценарию.</p><p>Сделай тестовый заказ. В панели автора появится макет письма. Смени статус на «Передан» и загляни в «Мою галактику».</p><p>Имена, цены, фото, рассказ об авторе и остатки условные. Здесь нет оплаты, отправки писем, ИИ и серверных аккаунтов. Данные и изменения доступны только в этом браузере. Не вводи настоящие контакты.</p>${A('studio','В панель автора','btn gold')}`)}
let ac,music=false,beat,volume,mel=0;
async function audio(){
 try{
 if(!ac){ac=new AudioContext();volume=ac.createGain();volume.gain.value=0;volume.connect(ac.destination)}
 if(!music)await ac.resume();
 music=!music;clearInterval(beat);volume.gain.setTargetAtTime(music?.36:0,ac.currentTime,.25);
 const tick=()=>{if(document.hidden)return;let tone=[293.66,440,587.33,659.26,493.88,440,329.63,392,293.66,493.88,659.26,880,739.99,587.33,440,392][mel++%16];
 [1,.5,1.501].forEach((ratio,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.16;
 o.frequency.value=tone*ratio;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.14/(i+1),t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+4);o.connect(g);g.connect(volume);o.start(t);o.stop(t+4.1)})};
 if(music){tick();beat=setInterval(tick,1600)}else setTimeout(()=>{if(!music)ac.suspend()},1300);
 $$('.sound').forEach(el=>{el.classList.toggle('on',music);el.querySelector('span').textContent=music?'Звук вкл.':'Звук выкл.'});
 }catch{notify('В этом браузере звук недоступен')}
}
document.addEventListener('visibilitychange',()=>{if(music)document.hidden?ac.suspend():ac.resume()});
