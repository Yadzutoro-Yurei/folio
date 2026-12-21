let draft=null,uploading=0,authorDraft=null;
const field=(key,title,val='',type='text',rules='')=>`<label>${title}<input name="${key}" type="${type}" value="${esc(val)}" ${rules}></label>`;
const area=(key,title,val='',rules='')=>`<label>${title}<textarea name="${key}" ${rules}>${esc(val)}</textarea></label>`;
const lock=()=>wrap('Панель автора',empty('Доступна в основном профиле','my','Выбрать профиль'));
const adminNav=()=>`<div class="row margin">${[['studio','Герои'],['orders','Заказы · '+data.orders.filter(x=>x.status===0).length],['settings','Мастерская'],['backup','Копия каталога']].map(([a,b])=>A(a,b,'chip '+(screen===a?'sel':''))).join('')}</div>`;
function panel(){
 if(data.mode!=='family')return lock();
 let content='';
 if(screen==='orders')content=data.orders.map(o=>orderRow(o,true)).join('')||empty('Заказов ещё нет');
 if(screen==='studio')content=`<div class="spread margin">${A('edit',I('plus')+'Добавить героя','btn gold')}<small>Открыто ${list().length} из ${data.stars.length} · Изменения только в этом браузере</small></div>
 ${data.stars.slice().reverse().map(p=>`<div class="item manage">${face(p)}<div><h3>${name(p)}</h3><small>${price(p)} · ${p.stock} шт. · ${p.visible?'В каталоге':'Скрыт'}</small></div><div class="row">${A('edit-'+p.id,I('pen')+'Изменить','btn compact')}${B('hide:'+p.id,p.visible?'Скрыть':'Показать','chip')}${A('passport-'+p.id,'Паспорт','link')}</div></div>`).join('')}`;
 if(screen==='settings'){
 authorDraft={portrait:data.portrait};
 content=`<form class="box slim stack" id="settings">${field('brand','Рабочее название',data.brand,'text','required maxlength="22"')}${field('artist','Имя автора или название мастерской',artistName(),'text','maxlength="60"')}${picture('portrait','Портрет автора',authorDraft)}${area('bio','Короткая биография',biography(),'rows="9" required maxlength="3500"')}${area('about','О работе в мастерской',authorStory(),'rows="7" required maxlength="5000"')}<details><summary>Этапы работы на странице автора</summary><div class="stack margin">${craftSteps.map(([t,d],i)=>area('stage'+i,t,data.process?.[i]||d,'rows="4" maxlength="850"')).join('')}</div></details>${area('shipping','Условия доставки',data.shipping,'rows="4" required maxlength="1200"')}<button class="btn gold">Сохранить</button></form>`
 }
 if(screen==='backup')content=`<div class="box slim stack"><h3>Герои, сказки, фото и настройки</h3><p>Чтобы перенести каталог в другой браузер, скачай копию. На новом устройстве загрузи этот файл здесь. Чаты, избранное и заказы останутся на своём устройстве.</p>${B('export','Скачать копию','btn gold')}<label>Восстановить из копии<input id="restore" type="file" accept=".json,application/json"></label><hr>${B('reset','Сбросить весь макет','link')}</div>`;
 return wrap('Панель автора',adminNav()+content)
}
function picture(k,t,p){
 return `<div class="upload" id="u-${k}"><label>${t}<span>${p[k]?'<img alt="" src="'+p[k]+'">':I('plus')}<b>${p[k]?'Заменить':'Выбрать фото'}</b></span><input type="file" data-pic="${k}" accept="image/jpeg,image/png,image/webp"></label>${p[k]?B('drop:'+k,'Убрать','link'):''}</div>`
}
const picNames={art:'Сказочный герой',photo:'Фото фигурки',photo2:'Деталь',cover:'Обложка сказки',portrait:'Фото мастерской'};
function editor(){
 if(data.mode!=='family')return lock();
 if(id&&!star(id))return missing();
 draft=id?{...star(id)}:{id:data.last+1,name:'',role:'',bio:'',title:'',story:'',price:'',stock:1,sky:'Рассвет',color:'#b696fa',visible:true,art:'',photo:'',photo2:'',cover:''};
 const p=draft;
 return wrap(id?'Изменить героя':'Новый герой',`<form id="editing" class="stack">
 <section class="box stack">
 <h3>Фигурка</h3><div class="uploads">${['photo','photo2','art','cover'].map(k=>picture(k,picNames[k],p)).join('')}</div>
 <small>Для начала хватит одного снимка. Он станет обложкой сказки, пока не добавишь иллюстрацию. Пока нет фото, в каталоге будет серая заготовка, а на карте — жёлтая звезда. Изображения до 15 МБ, JPG, PNG или WebP.</small>
 <div class="fields">${field('name','Имя',p.name,'text','maxlength="24" required')}${field('role','Роль в сказке',p.role,'text','maxlength="60" placeholder="Например, Хранитель снов"')}</div>
 <div class="fields">${field('price','Цена, ₽',p.price,'number','min="1" max="9999999" step="1" required')}${field('stock','В наличии, шт.',p.stock,'number','min="0" max="9999" step="1" required')}</div>
 ${area('bio','Описание',p.bio,'rows="3" maxlength="1600"')}
 </section><section class="box stack"><h3>Сказка</h3>${field('title','Заголовок',p.title,'text','maxlength="85"')}${area('story','Текст',p.story,'rows="10" maxlength="40000"')}<small id="chars"></small>
 ${B('draft','Подставить пример сказки','btn compact')}
 <div class="fields"><label>Созвездие<select name="sky">${['Рассвет','Сумерки','Орбита'].map(s=>'<option '+(p.sky===s?'selected':'')+'>'+s+'</option>').join('')}</select></label>${field('color','Цвет сияния',p.color,'color')}</div>
 <label class="inline"><input name="visible" type="checkbox" ${p.visible?'checked':''}>Показывать в каталоге и на карте</label>
 <small>Для открытой карточки нужна сказка от 1 500 символов. Сними отметку, чтобы сохранить черновик. Генерация по фото не подключена.</small>
 <div class="row">${B('preview','Предпросмотр')}<button class="btn gold">Сохранить</button>${A('studio','Отмена','link')}</div>
 </section></form>`,A('studio','Панель автора','link'),'editor')
}
function countChars(){
 const n=$('[name=story]').value.trim().length;
 $('#chars').textContent=n+' символов · '+(n>=1500?'Готово':'До 1 500 осталось '+(1500-n))
}
function prep(){
 const form=$('#editing');if(uploading){notify('Дождись загрузки снимка');return}
 if(!form.reportValidity())return;
 const f=Object.fromEntries(new FormData(form));
 for(let k of Object.keys(f))f[k]=f[k].trim();
 if(!f.name){notify('Укажи имя');return}
 const p={...draft,...f,stock:+f.stock,price:+f.price,visible:!!f.visible,role:f.role||'Житель созвездия',title:f.title||'История · '+f.name};
 return p
}
function editSave(){
 const p=prep();if(!p)return;
 if(p.visible&&p.story.length<1500){notify('Добавь текст сказки или сохрани героя скрытым');$('[name=story]').focus();return}
 if(id)data.stars[data.stars.findIndex(x=>x.id===id)]=p;
 else {data.stars.push(p);data.last=p.id}
 save(true);clearFilters();go('studio');notify(p.visible?'Герой в каталоге и на карте':'Герой сохранён в черновиках')
}
function templateText(){
 const form=$('#editing'),who=form.elements.name.value.trim()||'Новая звезда';
 form.elements.title.value='Тайна пустого конверта';

 form.elements.story.value='В созвездии '+form.elements.sky.value+' появилась звезда по имени '+who+'. В первый же вечер к её порогу прибыл почтальон с рассказом о самом необычном письме в своей жизни. Вот что он рассказал.\n\n'+originals[8][5]+'\n\n«Теперь твоя очередь», — сказал почтальон. И на стол перед звездой лёг чистый лист бумаги с маленькой круглой дырочкой.';
 countChars()
}
async function setPicture(k,file){
 const p=k==='portrait'?authorDraft:draft;
 if(!p||!file)return;
 if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>15728640)return notify('Нужен JPG, PNG или WebP до 15 МБ');
 uploading++;
 try{
 const bitmap=await createImageBitmap(file),size=Math.min(1,1400/Math.max(bitmap.width,bitmap.height)),cv=document.createElement('canvas');
 cv.width=Math.max(1,Math.round(bitmap.width*size));cv.height=Math.max(1,Math.round(bitmap.height*size));
 cv.getContext('2d').drawImage(bitmap,0,0,cv.width,cv.height);bitmap.close();
 p[k]=cv.toDataURL('image/webp',.91);
 if($('#u-'+k)&&p===(k==='portrait'?authorDraft:draft))$('#u-'+k).outerHTML=picture(k,picNames[k],p)
 }catch{notify('Не удалось открыть фото. Попробуй JPG или PNG.')}finally{uploading--}
}
let restored;
function exportCatalog(){
 const {stars,brand,about,bio,portrait,shipping,artist,process}=data;
 const u=URL.createObjectURL(new Blob([JSON.stringify({version:1,stars,brand,about,bio,portrait,shipping,artist,process})],{type:'application/json'}));download(u,'Lumira-catalog.json');setTimeout(()=>URL.revokeObjectURL(u),4000)
}
async function restore(file){
 if(!file)return;
 try{
 const c=JSON.parse(await file.text());
 const image=s=>typeof s==='string'&&(!s||/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(s));
 if(c.version!==1||!Array.isArray(c.stars)||!c.stars.length||!image(c.portrait)||![c.about,c.brand,c.shipping].every(s=>typeof s==='string'))throw Error();
 if(c.bio!==undefined&&typeof c.bio!=='string'||c.artist!==undefined&&typeof c.artist!=='string'||c.process!==undefined&&(!Array.isArray(c.process)||c.process.length!==4||!c.process.every(s=>typeof s==='string')))throw Error();const keys=new Set();
 for(const p of c.stars){
 if(!Number.isSafeInteger(p.id)||p.id<1||keys.has(p.id)||typeof p.visible!=='boolean'||![p.role,p.name,p.title,p.bio,p.story,p.sky].every(s=>typeof s==='string')||!/^#[0-9a-f]{6}$/i.test(p.color)||!Number.isInteger(p.stock)||p.stock<0||!Number.isInteger(p.price)||p.price<1||![p.photo,p.photo2,p.cover,p.art].every(image)||p.name.length>24||p.visible&&p.story.length<1500)throw Error();
 keys.add(p.id)
 }
 if(data.orders.some(o=>o.items.some(p=>!keys.has(p.id))))return notify('В копии нет героев из местных заказов. Восстанови в новом профиле браузера.');
 restored=c;confirmBox('Заменить каталог?',c.stars.length+' героев в копии. Текущие фото и остатки будут заменены. Корзины очистятся.','restoreYes','Восстановить')
 }catch{notify('Файл не похож на копию каталога Лумиры')}
}
function restoreYes(){
 const {stars,brand,about,bio,portrait,shipping,artist,process}=restored;
 Object.assign(data,{stars,brand,about,bio,portrait,shipping,artist,process,last:Math.max(...stars.map(p=>p.id))});
 for(const p of Object.values(data.people)){p.cart={};p.book=p.book.filter(k=>hero(k));p.fav=p.fav.filter(k=>hero(k))}
 save(true);clearFilters();go('studio')
}
