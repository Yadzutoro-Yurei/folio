'use strict';
const dsoNames={1:'Крабовидная туманность',6:'Бабочка',7:'Скопление Птолемея',8:'Лагуна',11:'Дикая Утка',13:'Скопление Геркулеса',16:'Туманность Орёл',17:'Туманность Омега',20:'Тройная туманность',24:'Звёздное облако Стрельца',27:'Гантель',31:'Галактика Андромеды',33:'Галактика Треугольника',42:'Туманность Ориона',44:'Ясли',45:'Плеяды',51:'Водоворот',57:'Кольцо',63:'Подсолнух',64:'Чёрный Глаз',73:'Астеризм Водолея',76:'Малая Гантель',77:'Кит А',81:'Галактика Боде',82:'Сигара',83:'Южная Вертушка',87:'Дева А',97:'Сова',101:'Вертушка',102:'Веретено',104:'Сомбреро'};
const skyKinds=['Все','Герои','Звёзды','Созвездия','Галактики','Туманности','Скопления'];
const radians=Math.PI/180;
const toXYZ=(a,b)=>{a*=radians;b*=radians;return [Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)]};
const angles=(lon,lat)=>{
 const ra=Math.round(((lon%360+360)%360)*4)%1440,de=Math.round(Math.abs(lat)*60);
 const pad=n=>String(n).padStart(2,'0');
 return pad(Math.floor(ra/60))+'ʰ '+pad(ra%60)+'ᵐ  '+(lat<0?'−':'+')+pad(Math.floor(de/60))+'° '+pad(de%60)+'′'
};
let celestialDB,lastView=null;
function prepareSky(){
 if(celestialDB)return celestialDB;
 const make=(key,title,kind,lon,lat,info,alias,more={})=>({key,title,kind,lon,lat,vec:toXYZ(lon,lat),info,alias,...more});
 const constels=skyData.constellation.map(([k,t,n,x,y],i)=>make('c'+i,t,3,x,y,n,k+' '+n,{code:k}));
 const byConst=Object.fromEntries(constels.map(c=>[c.code,c]));
 const lines=skyData.lines.flatMap(([k,...a])=>a.map(path=>({k,path:path.map(p=>toXYZ(...p))})));
 const stars=skyData.stars.map(([num,x,y,mag,bv,ru,en,c])=>{
 const hip='HIP '+num;
 const info=[ru?hip:'',byConst[c]?.title||''].filter(Boolean).join(' · ');
 return make('s'+num,ru||hip,2,x,y,info,[hip,en||'',c||''].join(' '),{num,bv,mag,code:c,ru})
 });
 const dso=skyData.messier.map(([m,x,y,type,mag,alt,ngc])=>{
 const n=+m.slice(1),kind=['s','e','i'].includes(type)?4:['sfr','snr','rn','pn'].includes(type)?5:6;
 const info=[dsoNames[n]?m:'',ngc].filter(Boolean).join(' · ');
 return make(m,dsoNames[n]||m,kind,x,y,info,[m,alt,ngc].join(' '),{mag,n,type,pic:scenes.find(p=>p.number===n)})
 });
 const anchors=[14576,21421,24436,677,9884,24608,32349,91262,69673,11767];
 const pick=anchors.map(k=>stars.find(s=>s.num===k));
 const used=new Set(anchors);
 for(const star of stars){
 if(!used.has(star.num)&&Math.abs(star.lat)<82&&pick.every(s=>s.vec.reduce((n,x,i)=>n+x*star.vec[i],0)<.984)){pick.push(star);used.add(star.num)}
 if(pick.length>=85)break
 }
 for(const s of stars)if(!used.has(s.num))pick.push(s);
 const grid=[];
 for(let i=0;i<360;i+=15){let l=[];for(let j=-88;j<=88;j+=2)l.push(toXYZ(i,j));grid.push(l)}
 for(let j=-75;j<=75;j+=15){let l=[];for(let i=-180;i<=180;i+=3)l.push(toXYZ(i,j));grid.push(l)}
 // Each 12° sector fits in a spherical cap of radius 12°.
 const bins=new Map();
 for(const star of stars){
  const u=Math.floor(star.lon/12),v=Math.floor(star.lat/12),key=u*100+v;
  if(!bins.has(key))bins.set(key,{center:toXYZ(u*12+6,v*12+6),points:[]});
  bins.get(key).points.push(star)
 }
 return celestialDB={sectors:[...bins.values()],make,constels,byConst,stars,dso,lines,grid,pick}
}
function mapView(){
 const btn=(a,i,t)=>`<button data-sky="${a}" aria-label="${t}" title="${t}">${I(i)}</button>`;
 return `<section class="atlas"><h1 class="vh">Карта звёздного неба</h1>
 <canvas id="sky" tabindex="0" aria-label="Карта неба. Перетащи, чтобы повернуть. Клавиши со стрелками перемещают карту, плюс и минус меняют масштаб."></canvas>
 <div class="skyTools">
 <div class="locator" role="search">
 <label class="skyInput">${I('search')}<input type="search" autocomplete="off" id="skyQuery" placeholder="Найти звезду, героя, галактику" aria-label="Поиск по небу" aria-controls="skyMatches"><kbd>/</kbd>${btn('hide','close','Закрыть поиск')}</label>
 <div id="finder" hidden><div class="scope">${skyKinds.map((s,i)=>`<button data-scope="${i}" aria-pressed="${!i}">${s}</button>`).join('')}</div>
 <div id="skyMatches"></div></div></div>
 <div class="shortcuts"><button data-sky="heroes">${I('spark')}Герои · ${list().length}</button><button data-sky="random">${I('shuffle')}Случайный объект</button></div>
 </div>
 <div class="skySide">
 <div class="skyGroup">${btn('layers','layers','Слои карты')}${btn('center','target','Вернуть обзор')}${btn('info','info','О карте')}</div>
 <div class="layerList" hidden><h3>Слои карты</h3>${[['heroes','Герои мастерской'],['shapes','Линии созвездий'],['names','Подписи'],['messier','Объекты Мессье'],['grid','Координатная сетка']].map(([k,t])=>`<label class="inline"><input type="checkbox" data-layer="${k}" ${k!=='grid'?'checked':''}>${t}</label>`).join('')}</div>
 <div class="skyGroup scaleKeys">${btn('plus','plus','Приблизить')}<small id="factor">1×</small>${btn('minus','minus','Отдалить')}</div>
 </div>
 <div id="aim" hidden></div><div id="hint" hidden></div>
 <div class="skyLegend"><span><i></i>Герой</span><span><i></i>Звезда</span><span><i></i>Дальний космос</span><span id="coords"></span></div>
 <div class="panHelp">Перетащи небо · Приблизь, чтобы увидеть больше</div>
 <aside id="skySelection" aria-live="polite" hidden></aside>
 </section>`
}
function initSky(){
 const box=$('.atlas'),cv=$('#sky');
 const ctx=cv.getContext('2d',{alpha:false}),q=$('#skyQuery'),found=$('#finder'),resultsEl=$('#skyMatches'),layers=$('.layerList'),panel=$('#skySelection'),aim=$('#aim'),hint=$('#hint'),desk=$('.locator');
 const {sectors,make,stars,dso,lines,constels,grid,pick,byConst}=prepareSky();
 const guests=list().map(p=>{
 const base=pick[(p.id-1)%pick.length];
 return make('p'+p.id,p.name,1,base.lon,base.lat,p.role,[p.role,p.title,p.sky,'№ '+num(p.id),base.title].join(' '),{base,p})
 });
 const visits=me.seenSky??={};
 const seen=o=>o.kind===1&&visits[o.p.id]===o.title;
 const totalSeen=()=>guests.filter(seen).length;
 const findNext=o=>{
  const others=guests.filter(v=>!seen(v));
  if(!others.length)return;
  const similarity=v=>v.vec.reduce((n,x,i)=>n+x*o.vec[i],0);
  return others.sort((a,b)=>similarity(b)-similarity(a))[0]
 };
 const all=[...guests,...dso,...constels,...stars],lookup=new Map(all.map(x=>[x.key,x]));
 const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/^(м|m)\s*(?=\d)/,'m').replace(/\s/g,'');
 const entries=all.map(o=>({o,name:norm(o.title),alias:norm(o.alias),search:norm(o.title+' '+o.alias)}));
 let matcher;const fuzzy=()=>matcher??=new Fuse(entries.filter(v=>v.o.kind!==2||v.o.ru),{keys:['name','alias'],threshold:.33,ignoreLocation:true});
 const flags={heroes:true,shapes:true,names:true,messier:true,grid:false};
 let {lon,lat,zoom}=lastView||{lon:46,lat:24,zoom:1};
 let W,H,sc,pr,hit=[],focus=null,scope=0,frame=0,destroyed=false,flyID=0,active=false,origin,trail=0,pointers=new Map();
 const setSize=()=>{
  const w=cv.clientWidth,h=cv.clientHeight;
  if(!w||!h||w===W&&h===H)return;
  W=w;H=h;
  pr=Math.min(devicePixelRatio||1,W<760?1.6:1.75);cv.width=Math.floor(W*pr);cv.height=Math.floor(H*pr);
  ctx.setTransform(pr,0,0,pr,0,0);draw()
 };
 const invalid=()=>{if(!frame&&!destroyed)frame=requestAnimationFrame(()=>{frame=0;draw()})};
 function stamp(width,height,fn){const b=document.createElement('canvas');b.width=width;b.height=height;fn(b.getContext('2d'));return b}
 const sprites=['#9ed0ff','#edf7ff','#fdd59a','#ff976d','#ffcb76'].map(color=>stamp(96,96,c=>{
 const g=c.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'#fff');g.addColorStop(.055,'#fff');g.addColorStop(.104,color);g.addColorStop(.23,color+'66');g.addColorStop(.55,color+'17');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(0,0,96,96);c.fillStyle='#fffa';c.beginPath();c.moveTo(48,0);for(const [x,y] of [[49.5,46],[96,48],[49.5,50],[48,96],[46.5,50],[0,48],[46.5,46]])c.lineTo(x,y);c.closePath();c.fill()
 }));
 const textures=new Map(),widths=new Map();
 const factor=$('#factor'),coords=$('#coords');
 let oldFactor='',oldCoords='';
 const coarse=matchMedia('(pointer:coarse)').matches;
 for(let s of scenes){
  let im=new Image();im.onload=()=>{
   if(destroyed)return;
   textures.set(s.number,stamp(640,528,c=>{
   c.drawImage(im,im.width*.411,im.height*.025,im.width*.584,im.height*.9,0,0,640,528);
   const v=c.createRadialGradient(320,264,16,320,264,276);
   v.addColorStop(0,'white');v.addColorStop(.32,'#ffffffdd');v.addColorStop(.76,'#ffffff2c');v.addColorStop(1,'#fff0');c.globalCompositeOperation='destination-in';c.fillStyle=v;c.fillRect(0,0,640,528)
   }));invalid()
  };im.src=s.pic.replace('.webp','-phone.webp')
 }
 const generic=[false,true].map(gal=>stamp(160,160,c=>{
 c.translate(80,80);if(gal){c.rotate(-.43);c.scale(1,.5)}
 let v=c.createRadialGradient(0,0,1,0,0,76);v.addColorStop(0,'#fff2d6');v.addColorStop(.18,gal?'#eec18cae':'#87b1fa73');v.addColorStop(.58,'#6cb9ea22');v.addColorStop(1,'#9bcaef00');c.fillStyle=v;c.fillRect(-80,-80,160,160);
 let seed=391;const rng=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let i=0;i<1000;i++){const a=rng(),theta=gal?(i%2)*Math.PI+a*4.5+rng()*.91:rng()*Math.PI*2;const r=a*65+rng()*12;c.fillStyle=i%2?'#bce3ff':'#ffce99';c.globalAlpha=(1-a)*.87;c.fillRect(Math.cos(theta)*r,Math.sin(theta)*r,1.3,1.3)}
 }));
 const labels=[],used=[],rad=Math.PI/180;
 let sx,cx,sy,cy,ox,oy;
 // Stereographic view of equatorial coordinates, east left.
 function project(v){
  const k=cx*v[0]+sx*v[1],z=cy*k+sy*v[2];
  if(z<-.52)return null;
  const scale=2*sc/(1+z);
  return [ox+scale*(sx*v[0]-cx*v[1]),oy-scale*(cy*v[2]-sy*k)]
 }
 const visible=(t,margin=4)=>t&&t[0]>-margin&&t[0]<W+margin&&t[1]>-margin&&t[1]<H+margin;
 function path(vs){
  let drawing=false;
  for(let v of vs){let l=project(v);if(!l){drawing=false;continue}if(!drawing)ctx.moveTo(...l);else ctx.lineTo(...l);drawing=true}
 }
 function caption(o,x,y,priority,t,fill,dy=11){labels.push({o,x,y,priority,t,fill,dy})}
 function draw(){
  if(!W||!H||destroyed)return;
  sc=Math.min(W*(W<560?.665:.78),Math.max(H*.69,W*.44))*zoom;ox=W*.5;oy=H*(W<=760&&focus&&H>475?.446:.49);
  sx=Math.sin(lon*rad);cx=Math.cos(lon*rad);sy=Math.sin(lat*rad);cy=Math.cos(lat*rad);
  hit=[];used.length=labels.length=0;ctx.fillStyle='#04080f';ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  if(flags.messier)for(const o of dso){
   const b=project(o.vec),featured=o.pic,chosen=focus===o,sz=featured?Math.min(sc*.5,Math.min(W,H)*1.3,870):Math.min(190,(chosen?75:o.kind===4?38:23)*Math.sqrt(zoom));
   if(!visible(b,sz*.5))continue;
   const [x,y]=b;
   if(!chosen&&!featured&&zoom<1.6&&o.mag>8)continue;
   const tex=textures.get(o.n)||generic[+(o.kind===4)];
   ctx.globalAlpha=featured?(chosen?.95:.77):chosen?.98:.56;
   ctx.drawImage(tex,x-sz/2,y-sz*.413,sz,sz*.826);ctx.globalAlpha=1;
   hit.push({o,x,y,r:featured?26:9});
   if(!chosen&&(featured||zoom>2.3||o.mag<5))caption(o,x,y,featured?3:6,featured?o.title:o.key,'#b5d8ea',featured?25:10)
  }
  ctx.globalCompositeOperation='source-over';
  if(flags.grid){ctx.strokeStyle='#7695b734';ctx.lineWidth=.65;ctx.beginPath();for(let l of grid)path(l);ctx.stroke()}
  if(flags.shapes)for(let l of lines){
   const lit=focus?.code===l.k||focus?.base?.code===l.k;
   ctx.strokeStyle=lit?'#e9c48cd9':'#93b7d061';ctx.lineWidth=lit?1.32:.78;
   ctx.beginPath();path(l.path);ctx.stroke()
  }
  if(flags.names&&flags.shapes)for(const c of constels){const a=project(c.vec);if(visible(a,0))caption(c,...a,5,c.title.toUpperCase(),'#8b9db6',0)}
  const dim=['#a4caf6','#ebf0fb','#f6e2ca','#f0b592'];
  const moving=(coarse||W<760)&&(pointers.size||flyID);
  const lf=Math.min(1.7,Math.pow(zoom,.26));
  // Reject entire sectors before calculating screen positions. Projection is stereographic.
  const radius=2*Math.atan(Math.hypot(ox+5,Math.max(oy,H-oy)+5)/(2*sc));
  const threshold=Math.cos(Math.min(Math.PI,radius+12*rad));
  const vx=cx*cy,vy=sx*cy;
  for(const {center,points} of sectors){
   if(center[0]*vx+center[1]*vy+center[2]*sy<threshold)continue;
   for(const st of points){
   if(moving&&st.mag>5.16&&zoom<1.6&&focus!==st)continue;
   const v=st.vec,k=cx*v[0]+sx*v[1],z=cy*k+sy*v[2];
   if(z<-.52)continue;
   const scale=2*sc/(1+z),x=ox+scale*(sx*v[0]-cx*v[1]);
   if(x<-4||x>W+4)continue;
   const y=oy-scale*(cy*v[2]-sy*k);
   if(y<-4||y>H+4)continue;
   const j=st.bv<.09?0:st.bv<.62?1:st.bv<1.22?2:3;
   const size=Math.max(.65,3.55-st.mag*.48)*lf;
   if(st.mag<3.6||focus===st){
    const glow=Math.max(9,(5.25-st.mag)*6.8*lf);
    ctx.drawImage(sprites[j],x-glow/2,y-glow/2,glow,glow)
   }
   ctx.fillStyle=dim[j];ctx.globalAlpha=Math.min(1,1.33-st.mag*.136+zoom*.032);
   ctx.fillRect(x-size*.5,y-size*.5,size,size);
   hit.push({o:st,x,y,r:st.mag<2.1?10:5});
   if(st.ru&&focus?.base!==st&&st.mag<1.4+Math.log2(zoom)*1.24&&st!==focus)caption(st,x,y,4+st.mag*.12,st.title,'#d7e3ef',10)
  }}
  ctx.globalAlpha=1;
  if(flags.heroes)for(let o of guests){
   let a=project(o.vec);if(!visible(a,16))continue;
   const [x,y]=a;
   if(focus===o.base)continue;
   ctx.drawImage(sprites[4],x-34,y-34,68,68);
   ctx.strokeStyle='#f8d598bb';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.stroke();
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.strokeStyle='#f2d39472';ctx.strokeRect(-10,-10,20,20);ctx.restore();
   if(o!==focus)caption(o,x,y,1,o.title,'#ffe2ac',19);
   hit.push({o,x,y,r:20})
  }
  ctx.textAlign='center';ctx.textBaseline='middle';
  labels.sort((a,b)=>a.priority-b.priority);
  for(const a of labels){
   if(!flags.names&&a.o.kind!==1)continue;
   const size=a.o.kind===1?(W<740?15:16):a.o.kind===3?11:12;
   ctx.font=(a.o.kind===1?'650 ':'500 ')+size+'px Manrope,Arial,sans-serif';
   const key=size+'|'+a.t;
   let wide=widths.get(key);
   if(wide===undefined){wide=ctx.measureText(a.t).width/2+6;widths.set(key,wide)}
   const y=a.y+(a.dy?a.dy+size/2:0),x=a.x;
   if(focus&&Math.hypot(x-ox,y-oy)<32&&a.o!==focus)continue;
   if((W<=760&&y<117&&x< W-66)||y>H-(W>760?52:46)||x<wide||x>W-wide||y<8||used.some(z=>Math.abs(x-z.x)<wide+z.w&&Math.abs(y-z.y)<20))continue;
   ctx.fillStyle=a.fill;ctx.strokeStyle='#030813bd';ctx.lineWidth=3.1;ctx.lineJoin='round';if(!moving||a.priority===1)ctx.strokeText(a.t,x,y);ctx.fillText(a.t,x,y);
   used.push({x,y,w:wide,o:a.o});hit.push({o:a.o,x,y,w:wide,r:10})
  }
  const pt=focus&&project(focus.vec);
  aim.hidden=!visible(pt);if(!aim.hidden)aim.style.transform='translate3d('+pt[0]+'px,'+pt[1]+'px,0)';
  const scaleText=(+zoom.toFixed(1))+'×';
  if(oldFactor!==scaleText)factor.textContent=oldFactor=scaleText;
  if(W>1090){const t=angles(lon,lat);if(oldCoords!==t)coords.textContent=oldCoords=t}
 }
 const keyLabel=o=>['','Герой','Звезда','Созвездие','Галактика','Туманность',o.type==='pos'?'Астеризм':'Скопление'][o.kind];
 function skyInfo(){pop(`${kicker('Атлас')}<h2>Как читать карту</h2><p>Поверни небо мышью или пальцем. Меняй масштаб колёсиком, кнопками или двумя пальцами. Нажми на светящуюся точку, чтобы узнать её имя.</p><p>В «Героях» выбери первую фигурку. Кнопка «Дальше» перенесёт к ближайшему незнакомому герою. Галочки сохраняются в этом профиле браузера.</p><p>В поиске работают имена, номера HIP и обозначения M. Попробуй «Стеллар», «Вега» или «M31». Клавиша / открывает поиск.</p><p>Положение звёзд и объектов каталога Мессье задано в экваториальных координатах. Это обзор всего неба, без привязки к месту или времени наблюдения.</p><small>5 044 звезды · 88 созвездий · 110 объектов Мессье. Данные <a href="https://github.com/ofrohn/d3-celestial" target="_blank" rel="noopener">D3-Celestial</a>, поиск <a href="https://github.com/krisk/Fuse" target="_blank" rel="noopener">Fuse.js</a>. Фигурки привязаны к звёздам условно. Изображения и размеры галактик, скоплений и туманностей художественные.</small>`)}
 const call=(o,t)=>`<button data-grab="${o.key}" class="link">${I('target')}${esc(t)}</button>`;
 function showCard(o){
  const guest=o.p,scene=o.pic,linked=o.kind===2&&guests.find(g=>g.base===o),constel=byConst[o.code];
  if(guest&&!seen(o)){visits[guest.id]=o.title;save()}
  const next=guest&&findNext(o);
  const photo=guest?`<a href="#item-${guest.id}" class="skyPhoto"><img src="${guest.art||guest.photo||'model-small.webp'}" alt="${name(guest)}"></a>`:scene?`<button data-enlarge="${o.n}" class="skyPhoto cosmicMini" aria-label="Рассмотреть"> <img src="${scene.pic}" alt="${esc(o.title)}">${I('expand')}</button>`:'';
  const actions=guest?`<div class="row">${A('item-'+guest.id,'К фигурке','btn gold compact')}${A('story-'+guest.id,'Сказка','btn compact')}${guest.id<=3?A('chat-'+guest.id,I('chat')+'<span class="vh">Диалог</span>','round'):''}</div><div class="row trip">${call(o.base,o.base.title)}${next?`<button class="link" data-grab="${next.key}">Дальше · ${esc(next.title)} <span aria-hidden="true">→</span></button>`:''}</div>`:scene?`<div class="row">${scene.adj.map(n=>call(lookup.get('M'+n),'M'+n)).join('')}</div>`:'';
  const more=o.kind===3?stars.filter(v=>v.code===o.code&&v.ru).slice(0,3).map(v=>call(v,v.title)).join(''):constel?call(constel,constel.title):'';
  const type=guest?(next?'Найдено '+totalSeen()+' из '+guests.length:guests.length>1?'Все герои найдены':'Герой мастерской'):keyLabel(o);
  panel.innerHTML=`<button data-sky="clear" class="cut" aria-label="Закрыть карточку">${I('close')}</button><div class="objectTitle">${photo}<div><small>${type}${o.kind>3?' · '+o.key:''}</small><h2>${esc(o.title)}</h2><span>${guest?esc(guest.role)+' · '+price(guest):angles(o.lon,o.lat)}</span></div></div>
  ${guest?'<p>'+esc(guest.bio.slice(0,156))+'</p>':scene?'<p>'+scene.note+'</p>':o.kind===3?'<p>'+esc(o.info)+' · '+o.code+'</p>':'<p>'+esc(o.info||o.key)+(o.mag!=null?' · Блеск '+String(o.mag).replace('.',',')+'ᵐ':'')+'</p>'}
  ${actions}<div class="row">${linked?call(linked,'Герой · '+linked.title):''}${more}</div>`;
  panel.hidden=false;panel.scrollTop=0;box.classList.add('inspecting');
  if(!reduces())panel.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:380,easing:'ease-out'})
 }
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function stop(){cancelAnimationFrame(flyID);flyID=0;hint.hidden=true}
 function fly(x,y,z,fast=false){
  stop();let begin=performance.now(),a=lon,b=lat,l=zoom,delta=((x-a)%360+540)%360-180;
  const duration=reduces()?0:fast?280:Math.min(1580,850+Math.hypot(delta,y-b)*4);
  function step(now){
   const t=duration?clamp((now-begin)/duration,0,1):1,ease=.5-.5*Math.cos(t*Math.PI);
   lon=a+delta*ease;lat=b+(y-b)*ease;
   const pull=fast?0:Math.min(.86,Math.hypot(delta,y-b)/108);
   zoom=clamp(Math.exp(Math.log(l)*(1-ease)+Math.log(z)*ease-pull*Math.sin(ease*Math.PI)),.58,18);invalid();
   if(t<1)flyID=requestAnimationFrame(step);else{flyID=0;lon=(lon%360+360)%360}
  }
  step(begin)
 }
 function enable(k,v=true){flags[k]=v;box.querySelector('[data-layer="'+k+'"]').checked=v}
 function select(o){
  if(!o)return;hide();layers.hidden=true;focus=o;
  if(o.kind===1)enable('heroes');if(o.kind>=4)enable('messier');if(o.kind===3){enable('shapes');enable('names')}
  showCard(o);fly(o.lon,o.lat,o.pic?2.45:o.kind===3?1.55:o.kind===1?2.1:3.85)
 }
 function clear(){focus=null;panel.hidden=true;box.classList.remove('inspecting');invalid()}
 function reset(){clear();hide();layers.hidden=true;fly(46,24,1)}
 let answerList=[];
 function search(){
  const s=norm(q.value.trim());
  let matches=entries.filter(a=>!scope||a.o.kind===scope);
  if(s){
   matches=matches.filter(a=>a.search.includes(s)).sort((a,b)=>{
     const rank=x=>x.name===s?-10:x.o.key.toLowerCase()===s?-8:x.name.startsWith(s)?-4:x.alias.startsWith(s)?-3:1;
     return rank(a)-rank(b)
   });
   if(!matches.length&&s.length>1)matches=fuzzy().search(s,{limit:90}).map(t=>t.item).filter(a=>!scope||a.o.kind===scope)
  }else if(!scope){
    matches=[...guests.slice(0,3),...scenes.map(s=>lookup.get('M'+s.number)),stars[0],constels[0]].map(o=>({o}))
  }
  answerList=matches.slice(0,scope===1||scope>=3?200:32).map(a=>a.o);
  resultsEl.innerHTML=answerList.map(o=>`<button data-grab="${o.key}">${I(['','spark','star','sky','orbital','moon','spark'][o.kind])}<span>${esc(o.title)}<small>${keyLabel(o)}${o.info?' · '+esc(o.info):''}</small></span>${seen(o)?'<span class="been" aria-label="Найден">'+I('check')+'</span>':I('target')}</button>`).join('')||'<p>Совпадений нет. Попробуй другое имя или категорию.</p>';
  if(scope===1&&!s&&guests.length){const tally=totalSeen();resultsEl.insertAdjacentHTML('afterbegin',`<div class="tripIntro">${tally===guests.length?'Все герои найдены':tally?'Найдено '+tally+' из '+guests.length:'Выбери первую звезду маршрута'}<progress value="${tally}" max="${guests.length}"></progress></div>`)}
  found.scrollTop=0
 }
 function openScope(n){scope=n;desk.querySelectorAll('[data-scope]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.scope===n));layers.hidden=true;found.hidden=false;desk.classList.add('choosing');box.classList.add('looking');search()}
 function hide(){found.hidden=true;desk.classList.remove('choosing');box.classList.remove('looking');q.blur();q.value='';scope=0}
 function startSearch(n=0){q.focus({preventScroll:true});openScope(n)}
 q.onfocus=()=>openScope(scope);q.oninput=search;
 q.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();select(answerList[0])}
  if(e.key==='ArrowDown'){e.preventDefault();resultsEl.querySelector('button')?.focus()}
 };
 resultsEl.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();let next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;(next||q).focus()}};
 function adjust(amount){fly(lon,lat,clamp(zoom*amount,.58,18),true)}
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.scope!==undefined)return openScope(+b.dataset.scope);
  if(b.dataset.grab)return select(lookup.get(b.dataset.grab));
  if(b.dataset.enlarge){const s=scenes.find(v=>v.number==b.dataset.enlarge);return pop(`<figure class="lightbox"><img src="${s.pic}" alt="${s.title}"></figure><p>${s.title} · Художественная визуализация</p>`,'wide')}
  if(!b.dataset.sky)return;
  if(b.dataset.sky!=='layers')layers.hidden=true;
  switch(b.dataset.sky){
   case 'hide':e.preventDefault();hide();break;
   case 'layers':hide();layers.hidden=!layers.hidden;break;
   case 'info':skyInfo();break;
   case 'clear':stop();clear();break;
   case 'center':reset();break;
   case 'heroes':openScope(1);break;
   case 'random':{const pickFrom=[...guests,...dso.filter(o=>o.pic||o.n===51||o.n===104),...stars.slice(0,9)].filter(a=>a!==focus);select(pickFrom[Math.floor(Math.random()*pickFrom.length)]);break}
   case 'plus':adjust(1.6);break;case 'minus':adjust(.625);break
  }
 };
 layers.onchange=e=>{const k=e.target.dataset.layer;if(!k)return;flags[k]=e.target.checked;
  if(focus&&(!flags.heroes&&focus.kind===1||!flags.messier&&focus.kind>3))clear();
  invalid()
 };
 const keydown=e=>{
  if(dlg.open)return;
  if(e.key==='Escape'){if(!found.hidden)hide();else if(!layers.hidden)layers.hidden=true;else clear();return}
  if(e.target.tagName==='INPUT')return;
  if(e.key==='/'){e.preventDefault();startSearch();return}
  if(['+','=','-','Home','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)&&!desk.contains(e.target)){
   e.preventDefault();if(e.key==='Home')reset();else if(e.key.length===1)adjust(e.key==='-'?.7:1.43);
   else fly(lon+(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0)*14/zoom,clamp(lat+(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*12/zoom,-89.96,89.96),zoom,true)
  }
 };
 const find=(x,y,touch=false)=>{
  let min=Infinity,choice=null;
  for(let a of hit){
   const dx=Math.abs(x-a.x),dy=Math.abs(y-a.y),d=Math.hypot(dx,dy);
   if(a.w?dx>a.w||dy>a.r:d>a.r+(touch?7:2))continue;
   const rank=d*(a.w?.34:1)-(a.o.kind===1?21:a.o.pic?16:0);
   if(rank<min){choice=a.o;min=rank}
  }
  return choice
 };
 const camera=(dx,dy)=>{
  lon+=dx/(sc*rad*Math.max(.21,Math.cos(lat*rad)));lat=clamp(lat+dy/(sc*rad),-89.99,89.99);invalid()
 };
 const pointer=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 const pose=()=>{
  const [a,b]=Array.from(pointers.values());
  if(!b)return [...a,0];
  return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
 };
 cv.onpointerdown=e=>{
  if(e.button!==0)return;stop();hide();layers.hidden=true;
  cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,pointer(e));origin=pose();trail=0;active=pointers.size===1;
  cv.classList.add('held')
 };
 cv.onpointermove=e=>{
  const cur=pointer(e);
  if(!pointers.has(e.pointerId)){
   if(e.pointerType!=='mouse')return;
   const hover=find(...cur);cv.style.cursor=hover?'pointer':'grab';hint.hidden=!hover||hover===focus;
   if(!hint.hidden){hint.textContent=hover.title;hint.style.left=clamp(cur[0]+18,8,W-hint.offsetWidth-12)+'px';hint.style.top=Math.max(9,cur[1]-53)+'px'}
   return
  }
  pointers.set(e.pointerId,cur);const p=pose(),dx=p[0]-origin[0],dy=p[1]-origin[1];
  trail+=Math.abs(dx)+Math.abs(dy);
  if(trail>6)active=false;
  if(p[2]&&origin[2])zoom=clamp(zoom*p[2]/origin[2],.58,18);
  if(!active)camera(dx,dy);origin=p
 };
 const lift=e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.delete(e.pointerId);if(pointers.size){origin=pose();active=false;return}
  cv.classList.remove('held');invalid();
  if(active&&e.type==='pointerup'){
   const target=find(...pointer(e),e.pointerType!=='mouse');
   if(target)select(target);else clear()
  }
  active=false
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=lift;
 cv.onpointerleave=()=>hint.hidden=true;
 cv.ondblclick=e=>{if(!find(...pointer(e)))adjust(1.9)};
 cv.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)return;e.preventDefault();stop();
  const [x,y]=pointer(e),newZ=clamp(zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode===1?14:1),-180,180)*.00165),.58,18);
  const c=1-zoom/newZ;camera((ox-x)*c,(oy-y)*c);zoom=newZ;invalid()
 },{passive:false});
 const resizeObserver=new ResizeObserver(setSize);resizeObserver.observe(cv);setSize();document.fonts.ready.then(()=>{widths.clear();invalid()});
 document.addEventListener('keydown',keydown);
 onExit=()=>{lastView={lon,lat,zoom};destroyed=true;resizeObserver.disconnect();stop();cancelAnimationFrame(frame);document.removeEventListener('keydown',keydown)};
 if(screen==='object')select(lookup.get('M'+id));else if(screen==='orbit')select(lookup.get('p'+id));else if(focusSearch){focusSearch=false;startSearch()}
}