'use strict';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],deck=document.querySelector('.deck'),prints=all('.print'),motion=matchMedia('(prefers-reduced-motion:reduce)');
let idx=0,drag=null,suppress=false,lock=false;
function order(){
 prints.forEach((p,i)=>{const a=(i-idx+3)%3;p.dataset.place=a;p.setAttribute('aria-hidden',a?'true':'false');p.tabIndex=a?-1:0;p.setAttribute('aria-label','Открыть медиакит — '+p.querySelector('em').textContent)});
 $('count').firstChild.nodeValue='0'+(idx+1)+' ';
}
function slide(dir){
 if(lock||drag)return;
 const front=prints[idx],step=()=>{idx=(idx+dir+3)%3;order();front.style.transform='';lock=false};
 if(motion.matches)return step();
 lock=true;
 let animation=front.animate([{transform:getComputedStyle(front).transform,opacity:1},{transform:'translate('+-dir*95+'%,-6%) rotate('+-dir*22+'deg)',opacity:0}],{duration:245,easing:'ease-in',fill:'forwards'});
 animation.onfinish=()=>{animation.cancel();step();front.animate([{opacity:0},{opacity:1}],{duration:340})};
}
order();$('prev').onclick=()=>slide(-1);$('next').onclick=()=>slide(1);
deck.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){slide(e.key==='ArrowLeft'?-1:1);setTimeout(()=>prints[idx].focus({preventScroll:true}),300)}};
prints.forEach(p=>{
 p.onpointerdown=e=>{if(lock||e.button!==0||!e.isPrimary)return;suppress=false;drag={p,x:e.clientX,y:e.clientY,id:e.pointerId};p.setPointerCapture(e.pointerId)};
 p.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;let d=e.clientX-drag.x;if(Math.abs(d)<6&&!suppress)return;suppress=true;p.style.transition='none';p.style.transform='translateX('+d+'px) rotate('+(6+d/14)+'deg)'};
 p.onpointerup=p.onpointercancel=e=>{if(!drag||drag.id!==e.pointerId)return;let d=e.clientX-drag.x;drag=null;p.style.transition='';if(e.type==='pointerup'&&Math.abs(d)>40)slide(d<0?1:-1);else p.style.transform=''};
 p.onclick=e=>{if(!lock&&(!suppress||!e.detail))useExample(+p.dataset.i);suppress=false}
});
all('.pick').forEach(p=>p.onclick=()=>useExample(+p.dataset.i));
const fields=['name','genre','bio','contact','platform','fans','reach','aud','type0','price0','type1','price1','type2','price2'];
const images=['face','work','shot'];
const samples=[
 ['Мира Лис','Лайфстайл и стиль','Снимаю городские истории на мини-камеру. Показываю, как одежда и техника вписываются в мой день.','mira@example.com','VK Клипы','84 200','38 500','18–27 лет · Москва и Санкт-Петербург','Короткий ролик','45 000 ₽','Серия историй','12 000 ₽','Фотопост','18 000 ₽'],
 ['Лев Ким','Уличная фотография','Снимаю движение и ночной город. Разбираю свет, делюсь приёмами съёмки и тестирую оптику в полевых условиях.','lev@example.com','Telegram','32 400','14 700','Фотографы и дизайнеры · 20–35 лет','Фотоистория','22 000 ₽','Обзор техники','35 000 ₽','Пост в канале','11 000 ₽'],
 ['Ника Ли','Еда и город','От маленькой пиццерии до десертов в отелях. Собираю маршруты для выходных и готовлю дома вместе с подписчиками.','nika@example.com','YouTube','116 000','65 000','Любители путешествий и еды · 22–38 лет','Обзор заведения','55 000 ₽','Видеорецепт','38 000 ₽','Интеграция','25 000 ₽']];
const palette=['#ffee99','#c8bcff','#ffb8d5','#c6ebae','#fffdf5'];
const preset=i=>({values:samples[i].slice(),color:i,pics:images.map(k=>k+i+'.webp')});
let data=preset(0),saved=false,undo=null;
const storageKey='folio.draft.v1';
try{let draft=JSON.parse(localStorage.getItem(storageKey));if(draft&&draft.values?.length===fields.length&&draft.values.every(x=>typeof x==='string')&&draft.pics?.length===3&&draft.pics.every(x=>typeof x==='string'&&/^(?:$|(?:face|work|shot)[012]\.webp$|data:image\/jpeg;base64,)/.test(x))&&palette[draft.color]){data=draft;saved=true}}catch{}
let noteTimer;
function notify(msg){$('note').textContent=msg;clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('note').textContent='',3500)}
function persist(){
 try{localStorage.setItem(storageKey,JSON.stringify(data));$('status').textContent='Черновик сохранён в этом браузере. Проверь данные перед отправкой.'}
 catch{$('status').textContent='Браузер не сохранил черновик. Скачай медиакит перед закрытием.'}
}
for(let i=0;i<3;i++){
 $('offers').insertAdjacentHTML('beforeend','<div class="offer"><label>Формат '+(i+1)+'<input id="type'+i+'" maxlength="35" placeholder="Например, пост"></label><label>Цена с валютой<input id="price'+i+'" maxlength="16" placeholder="5 000 ₽"></label></div>');
 let label=['Портрет','Работа 1','Работа 2'][i];
 $('uploads').insertAdjacentHTML('beforeend','<div class="upload"><img alt="" id="img'+i+'"><label>'+label+' · Выбрать<input type="file" id="file'+i+'" accept="image/jpeg,image/png,image/webp"></label><button id="del'+i+'" aria-label="Убрать фото — '+label+'">Убрать</button></div>');
 $('del'+i).onclick=()=>{data.pics[i]='';refresh();persist()};
 $('file'+i).onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';
 if(f.size>15*1024*1024||!['image/jpeg','image/webp','image/png'].includes(f.type))return notify('Выбери JPG, PNG или WebP до 15 МБ.');
 const url=URL.createObjectURL(f),target=data;
 try{const im=await loadPhoto(url);if(target!==data)return;const tmp=document.createElement('canvas'),s=Math.min(1,1100/Math.max(im.width,im.height));tmp.width=Math.round(im.width*s);tmp.height=Math.round(im.height*s);
 let ctx=tmp.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,tmp.width,tmp.height);ctx.drawImage(im,0,0,tmp.width,tmp.height);data.pics[i]=tmp.toDataURL('image/jpeg',.85);refresh();persist()}
 catch{notify('Не удалось открыть фото. Попробуй другое изображение.')}finally{URL.revokeObjectURL(url)}
 }
}
palette.forEach((color,i)=>{const b=document.createElement('button');b.style.background=color;b.setAttribute('aria-label',['Жёлтый','Сиреневый','Розовый','Зелёный','Белый'][i]);b.onclick=()=>{data.color=i;refresh();persist()};$('colors').append(b)});
fields.forEach((key,i)=>$(key).oninput=e=>{data.values[i]=e.target.value;render();persist()});
function change(d){
 undo=data;$('undo').hidden=false;data=d;refresh();persist();
}
function useExample(i){change(preset(i));$('status').textContent='Пример с вымышленными данными. Замени их своими или верни предыдущую версию.';$('studio').scrollIntoView();document.querySelector('.form details').open=true}
$('empty').onclick=()=>{change({color:data.color,pics:['','',''],values:fields.map(()=>'')});document.querySelector('.form details').open=true;$('name').focus()};
$('undo').onclick=()=>{const old=undo;change(old);notify('Предыдущая версия восстановлена')};
function refresh(){
 fields.forEach((key,i)=>$(key).value=data.values[i]);all('#colors button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===data.color)));
 data.pics.forEach((u,i)=>{if(u)$('img'+i).src=u;else $('img'+i).removeAttribute('src');$('del'+i).hidden=!u});
 render();
}
const page=$('page'),g=page.getContext('2d'),ink='#191813';
function loadPhoto(url){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url})}
let last=[],promises=[],seq=0;
function text(s,x,y,size,width,weight=750,font='Manrope',align='left'){
 g.textAlign=align;g.fillStyle=ink;g.font=weight+' '+size+'px '+font+',sans-serif';g.fillText(s,x,y,width);g.textAlign='left'
}
function rule(y){g.fillStyle=ink;g.fillRect(64,y,1112,3)}
function photo(im,x,y,w,h){if(!im){g.fillStyle='#ffffff70';g.fillRect(x,y,w,h);return}let scale=Math.max(w/im.width,h/im.height),sw=w/scale,sh=h/scale;g.drawImage(im,(im.width-sw)/2,(im.height-sh)*.45,sw,sh,x,y,w,h)}
function paragraph(s){
 g.font='550 35px Manrope,sans-serif';let lines=[''];for(let word of s.split(/\s+/)){let line=lines[lines.length-1],next=(line+' '+word).trim();if(line&&g.measureText(next).width>1110)lines.push(word);else lines[lines.length-1]=next}
 lines.slice(0,4).forEach((l,i)=>text(i===3?lines.slice(3).join(' '):l,64,728+i*45,35,1110,550));
}
async function render(){
 const token=++seq;const pics=await Promise.all(data.pics.map((v,i)=>{if(last[i]!==v){last[i]=v;promises[i]=v?loadPhoto(v).catch(()=>null):null}return promises[i]}));if(token!==seq)return false;
 const a=data.values.map(v=>v.trim());g.fillStyle=palette[data.color];g.fillRect(0,0,1240,1754);
 text('МЕДИАКИТ',64,79,31,350);text(a[4],1176,79,32,710,800,'Manrope','right');rule(107);
 const left=pics[0]?635:1110;
 if(pics[0]){g.save();g.translate(950,390);g.rotate(.052);g.fillStyle='#fffef8';g.fillRect(-214,-240,428,486);photo(pics[0],-200,-226,400,445);g.restore()}
 text(a[0]||'Твоё имя',56,285,112,left,800);
 text(a[1],64,375,70,left,650,'Caveat');
 [[a[5],'подписчиков'],[a[6],'средний охват']].forEach(([val,label],i)=>{if(val){text(val,64+i*332,521,66,300,800);text(label,64+i*332,567,29,306,600)}});
 rule(649);paragraph(a[2]);text(a[7],64,931,36,1112,800);
 const media=pics.slice(1).filter(Boolean);media.forEach((im,i)=>photo(im,64+i*566,980,media.length===1?1112:546,268));
 const rows=[0,1,2].filter(i=>a[8+i*2]||a[9+i*2]);let pos=media.length?1320:1090;
 if(rows.length){text('ФОРМАТЫ И ЦЕНЫ',64,pos,27,800,800);rule(pos+22);rows.forEach((n,i)=>{let y=pos+83+i*74;text(a[8+n*2]||'Размещение',64,y,38,690,650);text(a[9+n*2]||'По запросу',1176,y,38,385,800,'Manrope','right')})}
 rule(1600);text('СВЯЗЬ',64,1683,28,165,800);text(a[3],1176,1684,51,920,800,'Manrope','right');
 return true;
}
refresh();if(saved)$('status').textContent='Открыт твой черновик. Данные хранятся в этом браузере.';
const fontsReady=Promise.all([document.fonts.load('800 40px Manrope'),document.fonts.load('650 70px Caveat')]).catch(()=>{});fontsReady.then(render);
$('expand').onclick=async()=>{await fontsReady;if(await render()){$('zoom').querySelector('img').src=page.toDataURL('image/jpeg',.95);$('zoom').showModal();$('zoom').scrollTop=0}};
$('closeZoom').onclick=()=>$('zoom').close();$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
// One A4 page embedding the exact preview. Byte offsets include the JPEG stream.
function makePDF(bytes){
 const content='q\n595.28 0 0 841.89 0 0 cm\n/Photo Do\nQ\n';
 let data=[],offsets=[0],bytesUsed=0;
 function add(value){data.push(value);bytesUsed+=typeof value==='string'?value.length:value.length}
 function obj(i,s){offsets[i]=bytesUsed;add(i+' 0 obj\n'+s+'\nendobj\n')}
 add('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Photo 4 0 R >> >> /Contents 5 0 R >>');
 offsets[4]=bytesUsed;
 add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');
 add(bytes);add('\nendstream\nendobj\n');
 obj(5,'<< /Length '+content.length+' >>\nstream\n'+content+'endstream');
 let xref=bytesUsed;add('xref\n0 6\n0000000000 65535 f \n');
 for(let i=1;i<=5;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 add('trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(data,{type:'application/pdf'})
}
let downloadUrl;
const downloadLink=document.createElement('a');
downloadLink.target='_blank';
downloadLink.rel='noopener';
downloadLink.hidden=true;
downloadLink.className='fallback';
document.querySelector('.save').after(downloadLink);
function clearDownload(){
 if(downloadUrl)URL.revokeObjectURL(downloadUrl);
 downloadLink.hidden=true;
 downloadUrl=null;
}
document.querySelector('.form').addEventListener('input',clearDownload);
document.querySelector('.edit').addEventListener('click',e=>{if(e.target.closest('#colors,.actions,.upload'))clearDownload()});
document.querySelector('.examples').addEventListener('click',clearDownload);
deck.addEventListener('click',clearDownload);
async function download(ext){
 if(!data.values[0].trim()){notify('Добавь своё имя в разделе «О себе».');document.querySelector('.form details').open=true;$('name').focus();return}
 try{
 await fontsReady;if(!await render())return notify('Макет обновился. Нажми ещё раз.');
 const bytes=Uint8Array.from(atob(page.toDataURL('image/jpeg',.94).split(',')[1]),x=>x.charCodeAt(0));
 const file=ext==='pdf'?makePDF(bytes):new Blob([bytes],{type:'image/jpeg'});
 clearDownload();
 downloadUrl=URL.createObjectURL(file);
 downloadLink.href=downloadUrl;
 downloadLink.textContent='Открыть готовый '+ext.toUpperCase()+' · '+Math.ceil(file.size/1024)+' КБ';
 downloadLink.hidden=false;
 const a=document.createElement('a');a.href=downloadUrl;a.download='Folio-'+data.values[0].trim().replace(/[^\p{L}\d-]+/gu,'-')+'.'+ext;document.body.appendChild(a);a.click();a.remove()
 }catch{notify('Не удалось сохранить файл. Попробуй открыть сайт в обычном браузере.')}
}
$('pdf').onclick=()=>download('pdf');$('jpg').onclick=()=>download('jpg');

