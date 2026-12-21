'use strict';
let onExit=()=>{},sceneIndex=0,focusSearch=false;
const reduces=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const photos={model:'model.webp',craft:'craft.webp',cosmos:'cosmos.webp',orion:'orion.webp',pleiades:'pleiades.webp'};
const scenes=[
 {title:'Галактика Андромеды',number:31,pic:photos.cosmos,note:'Тёмные полосы пыли огибают светлое ядро. Проведи взглядом вдоль рукавов и попробуй найти соседние галактики M32 и M110.',adj:[32,110]},
 {title:'Туманность Ориона',number:42,pic:photos.orion,note:'Если пройти от трёх звёзд пояса Ориона к его мечу, в середине проступит туманное пятно. Здесь из газа и пыли рождаются звёзды.',adj:[43,78]},
 {title:'Скопление Плеяды',number:45,pic:photos.pleiades,note:'На первый взгляд это маленький ковш. На деле каждая точка в нём окружена соседями. Приблизь карту и рассмотри звёзды по отдельности.',adj:[1,42]}
];
Object.assign(paths,{
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4L16 8Z" fill="currentColor"/><path d="M12 1v2m11 9h-2M12 23v-2M1 12h2"/>',
 orbital:'<circle cx="12" cy="12" r="6.9"/><ellipse cx="12" cy="12" rx="11.5" ry="3.1" transform="rotate(-32 12 12)"/>',
 target:'<circle cx="12" cy="12" r="8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="1"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>',
 shuffle:'<path d="M3 6h3c5 0 7 12 12 12h3M3 18h3c2 0 3-1.6 4-3m4-6c1-2 2-3 4-3h3"/><circle cx="20" cy="6" r="1.5"/><circle cx="20" cy="18" r="1.5"/>'
});
const emblem=`<svg class="sigil" viewBox="0 0 52 52" aria-hidden="true"><g stroke="currentColor" stroke-width="1" fill="none"><circle cx="26" cy="26" r="16.8"/><path d="m10 10 32 32M10 42l32-32"/><ellipse cx="26" cy="26" rx="24.8" ry="8" transform="rotate(-34 26 26)" opacity=".8"/></g><path fill="currentColor" stroke="none" d="M26 0C27.5 22 30 24.5 49 26 30 27.5 27.5 30 26 52 24.5 30 22 27.5 3 26 22 24.5 24.5 22 26 0"/><circle cx="43" cy="8" r="1.6" fill="currentColor" stroke="none"/></svg>`;
const jewel=`<svg viewBox="0 0 100 80" class="jewel" aria-hidden="true"><path d="M50 0C52 35 55 38 87 40 55 42 52 45 50 80 48 45 45 42 13 40 45 38 48 35 50 0Z"/><path d="M79 0Q80 16 93 17Q80 18 79 34Q78 18 65 17Q78 16 79 0M19 48Q20 59 30 60Q20 61 19 72Q18 61 8 60Q18 59 19 48"/></svg>`;
const kicker=t=>`<div class="kicker"><i></i>${t}</div>`;
const sceneInfo=s=>`<div class="photoNote"><b>${s.title}</b><span>M ${s.number} &nbsp; / &nbsp; На карте неба</span></div>`;
const authorStory=()=>data.about==='Здесь звёзды делают из глины. Сначала появляется силуэт, потом мастер намечает черты лица, расписывает лучики и добавляет последние золотые точки. В завершение у каждой фигурки появляется имя и собственная сказка.'?'Я леплю звёзды из глины. Больше всего люблю момент, когда у фигурки появляется взгляд. Чуть приподнимешь бровь — и вот уже вместо сонного мечтателя на ладони сидит озорник.\nПока сохнет глина, я придумываю для него короткую сказку. А потом открываю карту неба и ищу звезду, с которой он мог бы прилететь.':data.about;
function summaryAbout(){
 const line=authorStory().trim().split('\n')[0];
 if(line.length<=235)return line;
 const text=line.slice(0,227),dot=text.lastIndexOf('.');
 return dot>112?text.slice(0,dot+1):text.slice(0,text.lastIndexOf(' '))+'…'
}
function home(){
 const s=scenes[sceneIndex];
 return `<section class="cosmicHero" id="observatory" aria-label="Вселенная мастерской">
 <div class="spacePlate"><img fetchpriority="high" id="deepImage" alt="" src="${s.pic}" draggable="false"></div>
 ${dust()}<div class="heroShade"></div>
 <div class="welcome">${kicker('Мастерская керамики')}
 <h1>Найди свою<br><em>звезду</em>${jewel}</h1>
 <p>Коллекционные фигурки из глины ручной работы. У каждой — своя сказка и место на карте неба.</p>
 <div class="choices">${A('map',I('compass')+'Исследовать небо','btn gold')}${A('catalog','Коллекция','btn outline')}</div></div>
 <a href="#object-${s.number}" class="coreTarget" title="Открыть объект на карте"><span class="probe"><i></i></span><i class="leader"></i>${sceneInfo(s)}</a>
 <div class="cosmicFoot">
 ${B('audio',I('tune')+'<span>Звук '+(music?'вкл.':'выкл.')+'</span>','sound '+(music?'on':''))}
 ${B('scroll','<i></i><span>Листать ниже</span>','down')}
 <div class="skyTabs" aria-label="Космические пейзажи">${scenes.map((o,i)=>`<button class="skyThumb" data-switch="${i}" aria-label="${o.title}" aria-pressed="${i===sceneIndex}"><img alt="" src="${o.pic}"></button>`).join('')}</div></div></section>
 <section class="block newShelf" id="shelf"><div class="spread"><div>${kicker('Коллекция')}<h2>Звёзды мастерской</h2></div>${A('catalog','Все фигурки · '+list().length,'link')}</div>
 ${list().length?cards(list().slice(0,4)):empty('Коллекция готовится','author','Об авторе')}
 <div class="matchline">${jewel}<div><h3>Какая звезда тебе ближе?</h3><p>Три вопроса, чтобы найти своего героя.</p></div>${B('quiz','Подобрать героя','btn')}</div></section>
 <section class="readingBreak"><div>${kicker('Библиотека')}<h2>Истории для тех,<br>кто смотрит <em>вверх</em></h2>
 <p>Вечерние сказки для детей и взрослых. Открой любую или продолжи с того места, где остановился.</p>
 <div class="row">${A('library','Выбрать сказку','btn gold')}${B('random',I('shuffle')+'Случайная сказка','link')}</div></div></section>
 <section class="block homeMaker"><a href="#author" class="studioFrame"><img loading="lazy" src="${data.portrait||photos.craft}" alt="Лепка звезды из глины"></a><div>${kicker('Об авторе')}<h2>Кто создаёт<br>эти <em>звёзды</em></h2><p>${esc(summaryAbout())}</p>${A('author','В мастерскую','btn')}</div></section>`
}
function initScenes(){
 const h=$('#observatory'),plate=$('.spacePlate'),point=$('.coreTarget'),ui=$('.skyTabs');
 const change=i=>{
 i=(i+3)%3;if(i===sceneIndex)return;
 sceneIndex=i;const s=scenes[i],prev=plate.lastElementChild,im=new Image();
 im.src=s.pic;im.draggable=false;im.alt='';plate.appendChild(im);
 im.className='enterSpace scene'+i;
 const remove=()=>prev.remove();im.addEventListener('animationend',remove,{once:true});setTimeout(remove,1400);
 ui.querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-pressed',k===i));
 point.href='#object-'+s.number;point.querySelector('.photoNote').outerHTML=sceneInfo(s);
 if(!reduces())point.animate([{opacity:.1},{opacity:1}],{duration:900})
 };
 ui.onclick=e=>{const btn=e.target.closest('[data-switch]');if(btn)change(+btn.dataset.switch)};
 let origin;
 h.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
 h.addEventListener('touchend',e=>{if(!origin)return;const x=origin.clientX-e.changedTouches[0].clientX,y=origin.clientY-e.changedTouches[0].clientY;origin=null;if(Math.abs(x)>62&&Math.abs(x)>Math.abs(y)*1.8)change(sceneIndex+(x>0?1:-1))},{passive:true});
 if(!reduces()&&matchMedia('(pointer:fine)').matches){
 let frame;
 h.onpointermove=e=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const xx=e.clientX/innerWidth-.5,yy=e.clientY/innerHeight-.5;
 plate.style.translate=(-xx*13)+'px '+(-yy*10)+'px';h.querySelector('.dust').style.translate=(xx*23)+'px '+(yy*19)+'px'})};
 onExit=()=>cancelAnimationFrame(frame)
 }
}
const craftSteps=[
 ['Форма','Сначала я работаю с цельным куском глины. Намечаю лучи и вытягиваю каждый пальцами. В этот момент уже видно, кто получится — спокойный наблюдатель или непоседа.'],
 ['Характер','Две маленькие впадины для глаз, дуга улыбки, линия над бровью. Иногда достаточно сдвинуть её на миллиметр, и задумчивое лицо становится хитрым.'],
 ['Роспись','Подбираю оттенки для каждого луча. Тонкой кистью оставляю светлые точки и отмечаю рельеф. Если поворачивать звезду в руках, мелкие детали поочерёдно выходят из тени.'],
 ['История','Последней появляется сказка. Я даю звезде имя и выбираю для неё точку на карте. Номер героя, название сказки и QR-код собираются в паспорте.']
];
function workshop(){
 return `<section class="page makerPage"><div class="artist"><div class="introArtist">
 ${kicker('Об авторе')}<h1>${esc(data.artist||'Мастерская «'+data.brand+'»')}</h1>
 <div class="artistText">${textLines(authorStory())}</div><div class="row">${A('catalog','Смотреть коллекцию','btn gold')}${B('process','Как рождается звезда','link')}</div>
 </div><figure><div class="studioFrame"><img src="${data.portrait||photos.craft}" alt="Мастерская"></div>
 <figcaption>${data.portrait?'Мастерская · '+esc(data.brand):'Иллюстрация к процессу лепки'}</figcaption></figure></div>
 <div class="atelier" id="atelier">${kicker('Из мастерской')}<h2>От глины до <em>сказки</em></h2>
 <div class="atelierSplit"><div class="workpiece"><img alt="Эскиз керамической звезды" src="${photos.model}"></div><div class="craftNotes">${craftSteps.map(([t,d],i)=>`<details ${i===0?'open':''}><summary><small>0${i+1}</small>${t}${I('plus')}</summary><p>${esc(data.process?.[i]||d)}</p></details>`).join('')}</div></div>
 </div><div class="artistFoot">${jewel}<h2>Выбрать свою звезду</h2><div class="row center">${A('map',I('compass')+'Карта неба','btn gold')}${A('catalog','Коллекция')}</div></div></section>`
}
function initMaker(){
 $$('.craftNotes details').forEach((el,i)=>el.ontoggle=()=>{
 if(!el.open||!el.isConnected)return;
 $$('.craftNotes details').forEach(o=>{if(o!==el)o.open=false});
 $('.workpiece').dataset.focus=i
 })
}