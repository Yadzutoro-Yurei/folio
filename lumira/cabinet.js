const modes={family:'Основной',kid:'Детский',guest:'Гостевой'};
const states=['Новый','Подтверждён','В пути','Передан','Отменён'];
const orders=()=>data.orders.filter(x=>x.profile===data.mode);
const owned=()=>new Set(orders().filter(x=>x.status===3).flatMap(o=>o.items.map(p=>p.id)));
function my(){
 const mine=orders(),mineIds=owned();
 return wrap('Моя галактика',`<div class="box slim"><h3>Профиль на этом устройстве</h3><div class="row margin">${Object.entries(modes).map(([v,n])=>B('profile:'+v,n,'chip '+(data.mode===v?'sel':''))).join('')}</div>
 <small>Локальные профили для проверки макета. Это не защищённый вход. В детском режиме только готовые реплики, без оформления заказов и правки каталога.</small></div>
 <div class="row margin">${A('saved',I('heart')+'Избранное · '+me.fav.length)}${A('bookmarks',I('pin')+'Закладки · '+me.book.length)}${A('friends',I('chat')+'Чаты')}${A('library',I('book')+'Прочитано · '+me.read.length)}${data.mode==='family'?A('studio',I('pen')+'Панель автора'):''}</div>
 <h2>Мои звёзды</h2>${mineIds.size?'<div class="row margin">'+Array.from(mineIds).map(k=>A('passport-'+k,I('pass')+'Паспорт · '+name(star(k)))).join('')+'</div>':'<p>Здесь появятся паспорта, когда автор отметит заказ как переданный.</p>'}
 <h2>Мои заказы</h2>${mine.length?mine.map(o=>orderRow(o)).join(''):empty('Пока нет заказов')}`)
}
function cleanCart(){for(const [k,q] of Object.entries(me.cart)){const p=hero(k);if(!p?.stock||q<1)delete me.cart[k];else me.cart[k]=Math.min(p.stock,q)}}
function items(){return Object.keys(me.cart).map(k=>{const p=hero(k);return {id:p.id,name:p.name,price:p.price,q:me.cart[k]}})}
const total=a=>a.reduce((s,p)=>s+p.price*p.q,0);
function changeQ(k,d){
 const p=hero(k),v=(me.cart[k]||0)+d;
 if(!p||v<=0)delete me.cart[k];else if(v>p.stock)return notify('Больше фигурок нет в наличии');else me.cart[k]=v;
 save();if(screen==='cart')render(false);else {nav();notify('Добавлено в корзину');if(screen==='catalog')results();else render(false)}
}
const summary=a=>`<div class="bill box"><h3>Твой заказ</h3>${a.map(p=>`<div class="spread"><span>${name(p)} × ${p.q}</span><b>${rub(p.price*p.q)}</b></div>`).join('')}<div class="spread line">За фигурки<strong>${rub(total(a))}</strong></div><small>Доставка по Москве рассчитывается отдельно.</small></div>`;
function cart(){
 cleanCart();const a=items();if(!a.length)return wrap('Корзина',empty('В корзине пока нет звёзд'));
 return wrap('Корзина',`<div class="checkout"><div>${a.map(({id:k,q,price})=>{
 const p=hero(k);return `<div class="item"><a href="#item-${k}">${photo(p)}</a><div>${A('item-'+k,name(p),'itemname')}<small>${rub(price)} за штуку</small></div><div class="row count">${B('less:'+k,I('minus'),'round','Убрать одну')}${q}${B('more:'+k,I('plus'),'round','Добавить одну')}</div><strong>${rub(q*price)}</strong>${B('remove:'+k,I('trash'),'round','Удалить '+name(p))}</div>`
 }).join('')}${A('catalog','Продолжить выбор','link')}</div>
 <aside>${summary(a)}${data.mode==='kid'?A('my','К выбору профиля','btn gold'):A('checkout','Оформить заказ','btn gold')}<p>${data.mode==='kid'?'Для оформления нужен взрослый.':'Тестовый заказ без оплаты.'}</p></aside></div>`)
}
function checkout(){
 cleanCart();if(!items().length||data.mode==='kid')return cart();
 return wrap('Оформление заказа',`<div class="checkout"><form id="checkout" class="box stack">
 <h3>Контакты для примера</h3><small>Используй вымышленные данные. Письмо останется в панели автора.</small>
 <label>Получатель<select name="person"><option>Покупатель А</option><option>Покупатель Б</option></select></label>
 <div class="fields"><label>Телефон<input readonly value="+7 (000) 000-00-00"></label><label>Почта<input readonly value="demo@example.invalid"></label></div>
 <h3>Доставка по Москве</h3><label>Адрес для теста<select name="address"><option>Москва, Звёздный переулок, д. 0</option><option>Москва, улица Туманностей, д. 0</option></select></label>
 <label>Удобное время<select name="slot"><option>10:00 – 14:00</option><option>14:00 – 18:00</option><option>18:00 – 21:00</option><option>По договорённости</option></select></label>
 <label>Комментарий<select name="note"><option>Без комментария</option><option>Позвонить за час</option><option>Подарочная упаковка</option></select></label>
 <button class="btn gold">Создать тестовый заказ</button>${A('cart','Вернуться к корзине','link')}</form><aside>${summary(items())}<p>${esc(data.shipping)}</p></aside></div>`)
}
function submitOrder(form){
 if(data.mode==='kid'||!items().length)return;
 const a=items();if(a.some(p=>!hero(p.id)||hero(p.id).stock<p.q))return notify('Состав корзины изменился');
 const o={id:data.orders.length+1,items:a,profile:data.mode,date:new Date().toLocaleString('ru-RU'),status:0,...Object.fromEntries(new FormData(form))};
 data.orders.unshift(o);a.forEach(p=>star(p.id).stock-=p.q);me.cart={};save(true);go('receipt-'+o.id)
}
function orderRow(o,admin=false){
 return `<article class="box order"><div class="spread"><h3>Заказ № ${num(o.id)}</h3><b>${states[o.status]}</b></div><small>${o.date}</small><p>${o.items.map(p=>name(p)+' × '+p.q).join(', ')} · ${rub(total(o.items))}</p><div class="row">${B('mail:'+o.id,'Копия письма','btn compact')}${admin&&o.status<3?B('advance:'+o.id,'Статус «'+states[o.status+1]+'»','btn gold compact'):''}${o.status===0||admin&&o.status<3?B('cancel:'+o.id,'Отменить заказ','link'):''}</div></article>`
}
function receipt(){
 const o=orders().find(o=>o.id===id);if(!o)return my();
 return wrap('Заказ № '+num(o.id),`<div class="box slim"><h2>Тестовый заказ сохранён</h2><p>Настоящее письмо не отправлялось. Копия доступна в кабинете и в панели автора.</p>${summary(o.items)}<div class="row margin">${B('mail:'+o.id,'Посмотреть письмо')}${A('my','Мои заказы','btn gold')}</div></div>`)
}
function mail(o){pop(`${label('Тестовое письмо','parcel')}<h2>Новый заказ № ${num(o.id)}</h2><p>${o.date}</p>${summary(o.items)}<p>${esc(o.person)}<br>+7 (000) 000-00-00<br>demo@example.invalid</p><p>${esc(o.address)}<br>${esc(o.slot)} · ${esc(o.note)}</p><small>Только предпросмотр. За пределы браузера данные не отправлены.</small>`)}
function status(k,cancel=false){
 const o=data.orders.find(x=>x.id===k);if(!o||o.status>=3)return;
 if(cancel){if(data.mode!=='family'&&(data.mode!==o.profile||o.status!==0))return;
 o.status=4;o.items.forEach(p=>{star(p.id).stock+=p.q})
 }else if(data.mode==='family')o.status++;
 save(true);dlg.close();render(false);notify('Статус обновлён')
}
function friends(){return wrap('Звёздные чаты',`<p>Пока герои отвечают по сценарию. У каждого своя история разговора в этом профиле.</p><div class="pals">${talkers().map(p=>`<a href="#chat-${p.id}" style="--glow:${p.color}">${face(p,'float')}<h2>${name(p)}</h2><b>${esc(p.role)}</b><p>${esc(p.bio)}</p><span class="btn gold">${I('chat')}${me.chats[p.id]?.length?'Продолжить':'Познакомиться'}</span></a>`).join('')||'<p>Все герои с чатами пока скрыты.</p>'}</div>`)}
const lines=[
 ['Покажу тебе вокзал, на который приезжают сны. С чего начнём?', 'Я храню сны в чемоданах. Самый маленький сегодня тихонько мурлычет.', 'Беру билет до твоей любимой планеты. Поезд уже на пути!'],
 ['Зажжём фонарик? У меня есть золотой и ещё один, с запахом корицы!', 'Я только что поймала огонёк. Представляешь, он чихнул и рассыпался на десять искорок!', 'Зажгла все фонари на нашем пути. Видишь, как далеко светят?'],
 ['Добро пожаловать на борт! У нас три ракеты и последняя банка варенья.', 'У меня в кармане прячется планета. Если прислушаться, там свистит поезд.', 'Заношу маршрут в бортовой журнал. Пять, четыре, три, два, один…']
];
function chat(p){
 if(!p||p.id>3)return missing();
 return `<section class="page chatpage"><div class="spread">${A('friends',I('chat')+'Все чаты','link')}${B('clearChat',I('trash')+'Очистить','link')}</div>
 <div class="pair chatbox" style="--glow:${p.color}"><div class="avatar">${face(p,'float')}<div><h1>${name(p)}</h1>${A('story-'+p.id,I('book')+'Моя сказка','link')}</div></div><div class="thread"><small>Демо без ИИ · ${modes[data.mode]} профиль · Только на этом устройстве</small>
 <div id="messages" role="log" aria-live="polite"></div><div class="row replies" id="replies"></div>${data.mode==='kid'?'<small>Выбери реплику, чтобы продолжить.</small>':'<form id="say"><input autocomplete="off" placeholder="Напиши без личных данных" maxlength="240" required aria-label="Сообщение"><button class="round gold" aria-label="Отправить">'+I('send')+'</button></form>'}</div></div></section>`
}
const worlds=['Луна','Марс','Сатурн'];
function messages(){
 const p=hero(id);if(!$('#messages'))return;
 const chatlog=me.chats[id]||[];
 $('#messages').innerHTML=`<div>Привет! Я ${name(p)}. ${lines[id-1][0]}</div>`+chatlog.map(t=>`<div class="mine">${esc(t.q)}</div><div>${esc(t.a)}</div>`).join('');
 $('#messages').scrollTop=$('#messages').scrollHeight;
 $('#replies').innerHTML=[...worlds,'Что ты помнишь?','Расскажи о себе'].map((s,i)=>B('reply:'+i,s,'chip')).join('')
}
function say(q){
 if(!q||!$('#messages'))return;
 const n=worlds.find(x=>q.toLowerCase().includes(x.toLowerCase())),l=lines[id-1];
 let a=l[1]+' Куда полетим? Выбери планету под чатом.';
 if(/помни|куда летим|маршрут/i.test(q))a=me.memory[id]?'Помню наш выбор! Следующая остановка — '+me.memory[id]+'.':'Пока мы не выбрали маршрут. Куда летим?';
 else if(n){me.memory[id]=n;a=n+'! '+l[2]}
 else if(/себе|истори|сказк/i.test(q))a=hero(id).bio+' Почитай мою сказку «'+hero(id).title+'».';
 else if(/привет|здравств/i.test(q))a=l[0];
 else if(/спасибо/i.test(q))a='Всегда пожалуйста! '+(me.memory[id]?'Нас ждёт '+me.memory[id]+'.':'Заглядывай ещё.');
 const entries=me.chats[id]??=[];entries.push({q,a});if(entries.length>80)entries.shift();save();messages()
}
function passport(p){
 if(!p)return missing();
 return wrap('Паспорт звезды',`<div class="passport"><canvas id="certificate" width="1360" height="860" aria-label="Паспорт героя с QR-кодом"></canvas>
 <div><h2>${name(p)}</h2><p>${esc(p.bio)}</p><p id="qrnote"></p>
 <div class="stack">${B('download',I('pass')+'Скачать PNG','btn gold')}${B('print','Распечатать')}${A('item-'+p.id,'К фигурке','link')}</div></div></div>`)
}
function download(src,file){const a=document.createElement('a');a.href=src;a.download=file;a.click()}
async function drawCard(p){
 const cv=$('#certificate');if(!cv)return;
 const isURL=/^https?:$/.test(location.protocol)&&p.id<=10&&p.visible;
 const code=isURL?location.origin+location.pathname+'#item-'+p.id:'LUMIRA-'+num(p.id)+' / '+p.name;
 $('#qrnote').textContent=isURL?'QR-код ведёт на страницу героя. Для просмотра нужен доступ к этому макету.':'В автономном макете для локального героя в коде записаны номер и имя. Для перехода по ссылке нужна общая база.';
 const q=new QRCode(document.createElement('div'),{text:code,width:220,height:220,correctLevel:QRCode.CorrectLevel.M})._oQRCode;
 const c=cv.getContext('2d'),im=new Image();im.src=art(p);await Promise.all([im.decode(),document.fonts.ready]);
 const g=c.createLinearGradient(0,0,1360,860);g.addColorStop(0,'#0b1722');g.addColorStop(1,'#243545');c.fillStyle=g;c.fillRect(0,0,1360,860);
 c.fillStyle='#ffeca5';for(let j=1;j<106;j++){c.globalAlpha=.15+.5*(j%3)/2;c.beginPath();c.arc(j*71%1360,Math.sin(j)*400+440,j%4,0,7);c.fill()}c.globalAlpha=1;
 c.strokeStyle='#d8b576';c.lineWidth=3;c.strokeRect(32,32,1296,796);
 function line(t,x,y,size,color='#ecc991',max=900){c.font='650 '+size+'px Manrope, sans-serif';c.fillStyle=color;c.fillText(t,x,y,max)}
 line(data.brand+'    /    ПАСПОРТ ЗВЕЗДЫ',88,124,39);
 line('№ '+num(p.id),1065,124,42);line(p.name,88,324,91,'white',780);line(p.role,90,405,39,'#ebe2ff',700);
 line('Созвездие · '+p.sky,90,500,40);line('Сказка',90,650,32);line(p.title,90,720,40,'white',813);
 const k=Math.min(327/im.width,327/im.height);c.drawImage(im,1080-im.width*k/2,333-im.height*k/2,im.width*k,im.height*k);
 const count=q.getModuleCount(),cell=Math.floor(280/(count+8)),side=cell*(count+8);
 const l=1080-Math.floor(side/2),top=642-Math.floor(side/2);c.fillStyle='white';c.fillRect(l,top,side,side);
 c.fillStyle='#100c24';for(let i=0;i<count;i++)for(let j=0;j<count;j++)if(q.isDark(i,j))c.fillRect(l+(j+4)*cell,top+(i+4)*cell,cell,cell);
 cv.dataset.ready='yes'
}
