function clearFilters(){query='';filter='Все';catalogPage=0;sort='default'}
function render(scroll=true){
 onExit();onExit=()=>{};
 const p=hero(id);
 const routes={home,author:workshop,delivery,catalog,map:mapView,orbit:mapView,object:mapView,cart,checkout,receipt,library,friends,my,studio:panel,orders:panel,settings:panel,backup:panel,edit:editor,
 saved:()=>wrap('Избранное',me.fav.some(hero)?cards(me.fav.map(hero).filter(Boolean)):empty('Нажми на сердечко у понравившейся звезды')),
 bookmarks:()=>wrap('Закладки',books(me.book.map(hero).filter(Boolean))),
 chat:()=>chat(p),item:()=>product(p),story:()=>story(p),passport:()=>passport(star(id))};
 if(scroll){shown=0;if(dlg.open)dlg.close()}
 nav();document.body.className=(screen==='home'?'home ':['map','orbit','object'].includes(screen)?'inSky ':screen==='author'?'authorPage ':'')+(screen==='story'&&me.night?'night ':'');
 root.innerHTML=Object.hasOwn(routes,screen)?routes[screen]():missing();
 document.title=esc(data.brand)+' · '+(screen==='home'?'Вселенная глиняных звёзд':$('main h1')?.textContent||'Звёзды');
 if(screen==='catalog')results();
 if(screen==='edit'&&$('#editing'))countChars();
 if(screen==='chat')messages();
 if(screen==='passport'&&star(id))drawCard(star(id)).catch(()=>notify('Не удалось создать паспорт'));
 if(scroll){
   window.scrollTo(0,0);
   if(screen==='story'&&p&&!me.read.includes(id)&&me.progress?.[id]){
     const para=$$('.prose p')[me.progress[id]];
     if(para)window.scrollTo(0,Math.max(0,para.getBoundingClientRect().top-54))
   }
 }
 if(screen==='home')initScenes();if(screen==='author')initMaker();if($('.atlas'))initSky();watchReading();
}
let readingObserver,almostThere;
function watchReading(){
 readingObserver?.disconnect();clearTimeout(almostThere);
 if(screen!=='story'||!window.IntersectionObserver||!$('.prose'))return;
 const blocks=$$('.prose p'),key=id,reader=me;
 readingObserver=new IntersectionObserver(()=>{
  clearTimeout(almostThere);
  almostThere=setTimeout(()=>{
   if(screen!=='story'||id!==key||reader!==me)return;
   const index=blocks.findIndex(p=>p.getBoundingClientRect().bottom>90);
   reader.progress??={};if(index>=0&&reader.progress[key]!==index){reader.progress[key]=index;save()}
  },300)
 },{rootMargin:'-90px 0px 0px 0px'});
 blocks.forEach(p=>readingObserver.observe(p))
}
function route(){
 [screen,id]=location.hash.slice(1).split('-');screen=screen||'home';id=Number(id)||0;
 render()
}
function toggle(k,n){const i=me[k].indexOf(n);if(i<0)me[k].unshift(n);else me[k].splice(i,1);save();return i<0}
function action(b){
 let [a,v]=b.dataset.a.split(':'),k=+v,p=star(k);
 switch(a){
 case 'skySearch':if($('#skyQuery'))$('#skyQuery').focus();else{focusSearch=true;go('map')}break;
 case 'process':$('#atelier').scrollIntoView({behavior:reduces()?'instant':'smooth'});break;
 case 'menu':pop('<h2>Меню</h2><div class="stack">'+navLinks.concat([['home','Главная'],['my','Моя галактика'],['delivery','Доставка'],['studio','Панель автора']]).map(([a,s])=>A(a,s,'link')).join('')+B('audio',I('tune')+'<span>Звук '+(music?'вкл.':'выкл.')+'</span>','sound')+'</div>','mobileMenu');break;
 case 'close':dlg.close();break;
 case 'audio':audio();break;
 case 'guide':guide();break;
 case 'quiz':answers=[];quiz();break;
 case 'answer':answers.push(k);quiz();break;
 case 'previous':answers.pop();quiz();break;
 case 'scroll':$('#shelf').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});break;
 case 'fav':{const yes=toggle('fav',k);notify(yes?'В избранном':'Убрано из избранного');if(screen==='saved')render(false);else {nav();b.outerHTML=fav(p)}break}
 case 'add':case 'more':changeQ(k,1);break;
 case 'less':changeQ(k,-1);break;
 case 'remove':changeQ(k,-1e9);break;
 case 'filter':filter=b.textContent;catalogPage=0;$$('.chips button').forEach(x=>x.classList.toggle('sel',x===b));results();break;
 case 'resetFilter':clearFilters();render(false);break;
 case 'cat':catalogPage=k;render();break;
 case 'sky':skyPage=k;render(false);break;
 case 'zoom':zoom();break;
 case 'slide':shown=k;if(dlg.open){$('#preview').innerHTML=product(previewItem,true)}else render(false);break;
 case 'font':me.scale=Math.min(30,Math.max(16,me.scale+k*2));$('.prose').style.fontSize=me.scale+'px';save();break;
 case 'night':me.night=!me.night;document.body.classList.toggle('night',me.night);save();break;
 case 'mark':{let yes=toggle('book',k);notify(yes?'Сказка в закладках':'Закладка снята');if(screen==='bookmarks')render(false);else b.outerHTML=bookmark(p);break}
 case 'read':{if(me.progress)delete me.progress[k];let done=toggle('read',k);b.innerHTML=I('check')+(done?'Прочитано':'Отметить прочитанной');break}
 case 'random':{const stars=list().filter(x=>x.id!==id);if(!stars.length)return notify('Других сказок пока нет');go('story-'+stars[Math.floor(Math.random()*stars.length)].id);break}
 case 'profile':data.mode=v;profile();save();render(false);break;
 case 'clearChat':confirmBox('Очистить этот чат?','Реплики и выбор планеты исчезнут только у этого героя в текущем профиле.','clearYes','Очистить');break;
 case 'clearYes':delete me.chats[id];delete me.memory[id];save();messages();dlg.close();break;
 case 'reply':say(b.textContent);break;
 case 'download':{const c=$('#certificate');if(c.dataset.ready)download(c.toDataURL('image/png'),'Lumira-'+num(id)+'.png');else notify('Паспорт готовится');break}
 case 'print':window.print();break;
 case 'mail':mail(data.orders.find(x=>x.id===k));break;
 case 'advance':status(k);break;
 case 'cancel':confirmBox('Отменить заказ?','Фигурки снова появятся в наличии.','cancelYes:'+k,'Да, отменить');break;
 case 'cancelYes':status(k,true);break;
 case 'hide':if(!p.visible&&p.story.trim().length<1500)return notify('Сначала дополни сказку до 1 500 символов');p.visible=!p.visible;save(true);render(false);break;
 case 'drop':{const obj=v==='portrait'?authorDraft:draft;obj[v]='';$('#u-'+v).outerHTML=picture(v,picNames[v],obj);break}
 case 'draft':if($('[name=story]').value)confirmBox('Заменить текст примером?','Этот пример собран из готовой истории. Его можно переписать вручную.','sample','Заменить');else templateText();break;
 case 'sample':dlg.close();templateText();break;
 case 'preview':previewItem=prep();shown=0;if(previewItem)pop('<div id="preview">'+product(previewItem,true)+'</div>','wide');break;
 case 'export':exportCatalog();break;
 case 'restoreYes':restoreYes();break;
 case 'reset':confirmBox('Стереть изменения?','Удалятся все локальные профили, заказы, изменения героев, фото и переписки макета. Вернутся десять начальных звёзд.','resetYes','Стереть');break;
 case 'resetYes':data=seed();profile();clearFilters();save(true);go('studio');break;
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){if(dlg.open)dlg.close();if(a.hash===location.hash){e.preventDefault();render()}return}
 const b=e.target.closest('[data-a]');if(b)action(b);
 if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}
});
document.addEventListener('input',e=>{
 const t=e.target;if(t.id==='search'){query=t.value;catalogPage=0;results()}
 if(t.name==='story')countChars()
});
document.addEventListener('change',e=>{
 const t=e.target;if(t.id==='sort'){sort=t.value;catalogPage=0;results()}
 if(t.dataset.pic)setPicture(t.dataset.pic,t.files[0]);
 if(t.id==='restore'){restore(t.files[0]);t.value=''}
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;
 if(f.id==='say'){const input=f.querySelector('input');say(input.value.trim());input.value='';input.focus()}
 if(f.id==='checkout')submitOrder(f);
 if(f.id==='editing')editSave();
 if(f.id==='settings'){if(uploading)return notify('Подожди загрузку фото');{const v=Object.fromEntries(new FormData(f));const process=craftSteps.map((step,i)=>v['stage'+i]||step[1]);for(let i=0;i<4;i++)delete v['stage'+i];Object.assign(data,authorDraft,v,{process})};save(true);go('author');notify('Изменения сохранены')}
});
let x0;
root.addEventListener('touchstart',e=>{x0=e.touches.length===1&&e.target.closest('.bigart')?e.touches[0]:null},{passive:true});
root.addEventListener('touchcancel',()=>x0=null);
root.addEventListener('touchend',e=>{if(!x0)return;const x=x0.clientX-e.changedTouches[0].clientX,y=x0.clientY-e.changedTouches[0].clientY;x0=null;if(Math.abs(x)<48||Math.abs(x)<1.6*Math.abs(y))return;
 if(screen==='item'){const n=$$('.tabs button').length;shown=(shown+(x>0?1:-1)+n)%n;render(false)}
},{passive:true});
loadData().then(()=>{route();addEventListener('hashchange',route)});
