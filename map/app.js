// v0.2 controller evolved: popup placement, input, normalized place coordinates
// stay independent of illustration assets and staged scene transitions.
const $=s=>document.querySelector(s),map=$('#map'),popup=$('#popup');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const params=new URLSearchParams(location.search);
let current=-1,selected=null,readyTimer,decodeTimer,proximityFrame,pendingPlace=null;
let variant=params.get('variant')==='A'?'A':'B';
let effects={layers:true,discovery:true,type:true,edges:true,decode:false,reduced:false};
const isReduced=()=>reduced.matches||effects.reduced;
const decoded=new Set();
let panelExit=null,focusPoint=null;
const eraLinks={'edo:ganryu':{era:'modern',place:'ganryu-memory'},'heian:dannoura':{era:'modern',place:'dannoura-memory'}};
const memorySources={
 'ganryu-memory':'https://shimonoseki.travel/shimonosekistory/ganryujima/',
 'dannoura-memory':'https://shimonoseki.travel/shimonosekistory/dannoura/'
};
for(const kind of ['environment','buildings','foreground']){
 const target=kind==='environment'?'environments':kind;
 $('#'+target).innerHTML=eras.map(era=>`<g class="scene-era" data-era="${era.id}">${sceneLayers[era.id][kind].map((item,i)=>{
  const pos=(item.x||i*100)/1000;
  const enter={environment:220,buildings:350,foreground:500}[kind]+Math.min(180,i*28+pos*55);
  const exit={environment:55,buildings:25,foreground:0}[kind]+i*8;
  const svg=item.type?'<g transform="translate('+(item.x-40*item.scale)+' '+(item.y-60*item.scale)+') scale('+item.scale+')">'+ArtAssets.wrap('map-'+era.id+'-'+item.type,shape(item.type))+'</g>':era.id==='modern'&&kind==='buildings'&&i===0?ArtAssets.wrap('map-modern-bridge',item.svg):item.svg;
  const instance=window.SCENE_CATALOG.find(d=>d.section==='map'&&d.era===era.id&&d.kind===kind&&d.index===i);
  return `<g${instance?' data-scene-instance="'+instance.id+'"':''}><g class="motion kind-${kind}" style="--enter:${enter}ms;--exit:${exit}ms">${paint(svg)}</g></g>`;
 }).join('')}</g>`).join('');
}
$('#layers').innerHTML=eras.map(era=>`<div class="era-layer" data-era="${era.id}" inert>${era.places.map((p,i)=>`<button class="marker ${p.x>65?'label-left':''} ${i===0?'discoverable featured':''}" data-id="${p.id}" style="left:${p.x}%;top:${p.y}%;--enter:${580+i*55}ms" aria-label="${p.title}" aria-expanded="false" aria-controls="popup"><span class="marker-arrive"><span class="proximity-ring" aria-hidden="true"></span><svg class="place-art" viewBox="0 0 80 70" aria-hidden="true">${p.id==='dannoura-memory'?'<circle cx="40" cy="35" r="8" fill="#e76e47" stroke="#fff8e7" stroke-width="3"/>':ArtAssets.wrap('place-'+p.id,paint(shape(placeArt[p.id])))}</svg><span class="place-label"><small>0${i+1}</small>${p.title} ↗</span><span class="place-dot" aria-hidden="true"></span></span></button>`).join('')}</div>`).join('');
$('#timeline').innerHTML=eras.map((e,i)=>`<button data-index="${i}" aria-label="${tr('switchEra',{era:e.label})}"><small class="era-order">0${i+1}</small><strong>${e.label}</strong><small>${e.year==='TODAY'?tr('now'):e.year}</small></button>`).join('');
function endStraitView(returnFocus=false){
 const wasActive=map.classList.contains('viewing-strait');
 map.classList.remove('viewing-strait');$('#strait-controls').hidden=true;
 if(wasActive&&returnFocus)$('.era-layer.active [data-id="maeda"]')?.focus({preventScroll:true});
}
function close(returnFocus=false,immediate=false){
 endStraitView(returnFocus);
 if(panelExit){panelExit.onfinish=null;panelExit.cancel();panelExit=null;}
 if(!popup.hidden&&!immediate&&!isReduced()){
  popup.inert=true;panelExit=popup.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(6px)'}],{duration:160,easing:'ease-out'});
  panelExit.onfinish=()=>{popup.hidden=true;panelExit=null;};
 }else popup.hidden=true;
 map.classList.remove('has-selection');clearMapFocus();
 if(selected){selected.setAttribute('aria-expanded','false');if(returnFocus)selected.focus();}
 selected=null;
 document.querySelectorAll(".related-place").forEach(el=>el.classList.remove("related-place"));
}
function finishEntry(){clearTimeout(readyTimer);const layer=$('.era-layer.active');if(layer){layer.classList.add('ready');layer.inert=false;}map.setAttribute('aria-busy','false');if(pendingPlace){const id=pendingPlace;pendingPlace=null;const target=layer?.querySelector(`[data-id="${id}"]`);if(target){openPlace(target);target.classList.add('related-place');$('#close').focus({preventScroll:true});}}}
function renderTitle(){
 clearInterval(decodeTimer);
 const name=translationContent[activeLang].eras[current][1];
 const heading=$('#era-title');heading.setAttribute('aria-label',(current===0?'1185 · ':'')+name);
 heading.innerHTML='<span aria-hidden="true"></span>';
 const text=heading.firstElementChild;text.textContent=name;
 if(effects.decode&&variant==='B'&&!isReduced()&&!decoded.has(current)){
  decoded.add(current);let step=0;const chars='0123456789/';
  decodeTimer=setInterval(()=>{step++;text.textContent=[...name].map((c,i)=>i<step/2?c:chars[(i+step)%chars.length]).join('');if(step>=name.length*2){clearInterval(decodeTimer);text.textContent=name;}},35);
 }
}
function setEra(index){
 index=Math.max(0,Math.min(eras.length-1,index));if(index===current)return;
 const previous=current;window.cancelEraTransition?.();
 const direction=index>current?1:-1;document.body.style.setProperty('--direction',direction);
 pendingPlace=null;close(false,true);clearTimeout(readyTimer);current=index;document.body.dataset.visualScene=eras[index].id;document.body.style.setProperty('--era-index',index);
 document.querySelectorAll('.era-layer').forEach((el,i)=>{el.classList.toggle('active',i===index);el.classList.remove('ready');el.inert=true;el.setAttribute('aria-hidden',String(i!==index));});
 document.querySelectorAll('.scene-era').forEach(el=>el.classList.toggle('active',el.dataset.era===eras[index].id));
 document.querySelectorAll('#timeline button').forEach((el,i)=>{el.classList.toggle('active',i===index);el.setAttribute('aria-pressed',String(i===index));});
 renderEraCopy();
 applyVisualEra(eras[index].id);
 if(previous>=0)window.queueEraMotion?.(eras[index].id);else window.updateEraMotion?.(eras[index].id);
 for(const id of ['era-year','timeline-year']){
  const el=$('#'+id);if(previous<0&&!isReduced())el.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,delay:70,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
 }
 renderTitle();
 if(previous>=0)window.playEraTransition?.(direction,isReduced());
 $('#previous').disabled=index===0;$('#next').disabled=index===5;
 map.setAttribute('aria-busy','true');
 if(isReduced())finishEntry();else readyTimer=setTimeout(finishEntry,effects.layers?1060:380);
 if(parent!==window)parent.postMessage({type:'kanmon-era',era:index},'*');
}
function positionPopup(){
 if(!selected)return;
 popup.classList.remove('panel-side');
 document.querySelectorAll('.panel-adjacent').forEach(el=>el.classList.remove('panel-adjacent','to-left','to-right'));
 const r=map.getBoundingClientRect(),b=selected.getBoundingClientRect(),w=popup.offsetWidth,h=popup.offsetHeight;
 const above=b.top-r.top-h-12,below=b.bottom-r.top+12;
 let y=above>=8?above:below+h<=r.height-8?below:(r.height-h)/2,x=b.left-r.left+b.width/2-w/2;
 if(above<8&&below+h>r.height-8){x=b.right-r.left+12;if(x+w>r.width-8)x=b.left-r.left-w-12;}
 popup.style.left=Math.max(8,Math.min(r.width-w-8,x))+'px';popup.style.top=Math.max(8,Math.min(r.height-h-8,y))+'px';
 if(matchMedia('(max-width:760px)').matches){
  const rect=popup.getBoundingClientRect(),px=b.left+b.width/2,py=b.top+b.height/2;
  if(px>rect.left-12&&px<rect.right+12&&py>rect.top-12&&py<rect.bottom+12){
   const leftSide=px<innerWidth/2;
   popup.style.setProperty('--panel-side-left',(leftSide?px+24:16)+'px');
   popup.style.setProperty('--panel-side-right',(leftSide?32:innerWidth-px+24)+'px');
   popup.classList.add('panel-side');selected.classList.add('panel-adjacent',leftSide?'to-left':'to-right');
  }
 }
 if(selected){
  const panel=popup.getBoundingClientRect(),sx=(b.left+b.width/2-r.left)*1000/r.width,sy=(b.top+b.height/2-r.top)*520/r.height;
  const ex=(panel.left-r.left)*1000/r.width,ey=(panel.top+24-r.top)*520/r.height;
  if(matchMedia('(max-width:760px)').matches){const mx=(Math.min(panel.right-20,Math.max(panel.left+20,b.left+b.width/2))-r.left)*1000/r.width,my=(panel.top-r.top)*520/r.height;$('#popup-leader').setAttribute('d',`M${sx} ${sy} V${sy+12} L${mx} ${my-8} V${my}`);}else $('#popup-leader').setAttribute('d',`M${sx} ${sy} L${sx+20} ${sy} L${ex-12} ${ey} H${ex}`);
 }

}
function clearMapFocus(){focusPoint=null;$('#place-focus').setAttribute('opacity','0');}
function showMapFocus(button){
 const era=eras[current];if(!era)return;
 const p=era.places.find(p=>p.id===button.dataset.id);if(!p)return;
 focusPoint=p.id;const x=parseFloat(button.style.left)*10,y=parseFloat(button.style.top)*5.2;
 document.querySelectorAll('.texture-focus-position,.gradient-focus-position').forEach(el=>el.setAttribute('transform',`translate(${x} ${y})`));
 $('#place-focus-light').setAttribute('cx',x);$('#place-focus-light').setAttribute('cy',y);
 $('#place-focus-line').setAttribute('d',`M${x-65} ${y+27} Q${x} ${y+47} ${x+65} ${y+27}`);
 $('#place-focus').setAttribute('opacity','1');
}
map.addEventListener('pointerover',e=>{const b=e.target.closest('.marker');if(b&&!selected)showMapFocus(b);});
map.addEventListener('pointerout',e=>{if(!selected&&e.target.closest('.marker')&&!e.target.closest('.marker').contains(e.relatedTarget))clearMapFocus();});
map.addEventListener('focusin',e=>{const b=e.target.closest('.marker');if(b&&!selected)showMapFocus(b);});
map.addEventListener('focusout',e=>{if(!selected&&!e.relatedTarget?.closest?.('.marker'))clearMapFocus();});
map.addEventListener('click',e=>{
 const button=e.target.closest('.marker');
 if(!button){if(!e.target.closest('#popup'))close();return;}
 if(selected===button){close();return;}openPlace(button);if(e.detail===0)$('#close').focus({preventScroll:true});
});
function openPlace(button){
 close(false,true);selected=button;map.classList.add('has-selection');showMapFocus(button);
 const index=eras[current].places.findIndex(p=>p.id===button.dataset.id),p=eras[current].places[index];
 popup.dataset.place=p.id;popup.dataset.number=String(index+1).padStart(2,'0');popup.classList.toggle('long-title',p.title.length>10);popup.querySelector('h3').textContent=p.title;popup.querySelector('.description').textContent=p.description;
 $('.popup-index').textContent=tr('placeIndex',{era:eras[current].label,number:String(index+1).padStart(2,'0')});
 $('#popup-art').hidden=p.id==='dannoura-memory';
 $('#popup-art').innerHTML=`<svg viewBox="0 0 80 70">${ArtAssets.wrap('place-'+p.id,paint(shape(placeArt[p.id])))}</svg>`;
 const memory=!!memorySources[p.id],link=eraLinks[eras[current].id+':'+p.id];
 $('#look-strait').hidden=!(eras[current].id==='bakumatsu'&&p.id==='maeda');
 $('#era-link').hidden=!link;
 if(link){const copy=translationContent[activeLang].connections[p.id];$('#era-link-prompt').textContent=copy[0];$('#era-link').textContent=copy[1]+' ↗';}
 if(memory)$('#memory-source').href=memorySources[p.id];
 $('#era-link-prompt').hidden=$('#era-link').hidden;
 $('#memory-source').hidden=!memory;$('#details').hidden=true;
 popup.querySelector('.description').lang=activeLang;
 $('#detail-note').hidden=true;popup.inert=false;popup.hidden=false;$('#panel-reading').scrollTop=0;button.setAttribute('aria-expanded','true');positionPopup();updateReader();positionPopup();
 if(!isReduced())popup.animate([{opacity:0,transform:'translateY(9px)',clipPath:'inset(0 0 10%)'},{opacity:1,transform:'translateY(0)',clipPath:'inset(0)'}],{duration:280,easing:'cubic-bezier(.2,.7,.2,1)'});
}
$('#era-link').onclick=()=>{
 const link=selected&&eraLinks[eras[current].id+':'+selected.dataset.id];
 if(!link)return;
 setEra(eras.findIndex(e=>e.id===link.era));pendingPlace=link.place;
 if(map.getAttribute('aria-busy')==='false')finishEntry();
};
$('#look-strait').onclick=()=>{
 close(false,true);map.classList.add('viewing-strait');$('#strait-controls').hidden=false;
 $('#exit-strait').focus({preventScroll:true});
};
$('#exit-strait').onclick=()=>endStraitView(true);
$('#close').onclick=()=>close(true);$('#details').onclick=()=>{$('#detail-note').hidden=false;positionPopup();updateReader();};
$('#timeline').onclick=e=>{const b=e.target.closest('button');if(b)setEra(Number(b.dataset.index));};
$('#previous').onclick=()=>setEra(current-1);$('#next').onclick=()=>setEra(current+1);
document.addEventListener('click',e=>{if(!map.contains(e.target)&&!e.target.closest('#strait-controls')&&!e.target.closest('#language'))close();});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){close(true);document.querySelectorAll('.edge').forEach(el=>{const hadFocus=el.contains(document.activeElement);el.dataset.pinned='false';expandEdge(el,false);if(hadFocus)el.querySelector('.edge-tab').focus({preventScroll:true});});}
 if(e.target.matches('select,input,textarea')||popup.contains(e.target)||e.target.closest('.edge'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setEra(current+(e.key==='ArrowRight'?1:-1));}
});
// Vertical wheel gestures belong to the outer exhibition document.
let touch=null,swiped=false;
map.addEventListener('touchstart',e=>{touch=e.touches.length===1&&!e.target.closest('#popup')?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;swiped=false;},{passive:true});
map.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){setEra(current+(dx<0?1:-1));swiped=true;}touch=null;},{passive:true});
map.addEventListener('touchcancel',()=>touch=null);map.addEventListener('click',e=>{if(swiped){e.stopImmediatePropagation();e.preventDefault();swiped=false;}},true);
// Only the first landmark of each era has a local discovery blur. One RAF per
// pointer event batch; no continuous animation loop or full-map filter.
map.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!effects.discovery)return;
 cancelAnimationFrame(proximityFrame);
 proximityFrame=requestAnimationFrame(()=>document.querySelectorAll('.era-layer.active .discoverable').forEach(el=>{const r=el.getBoundingClientRect();el.classList.toggle('near',Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))<Math.max(70,r.width));}));
});
map.addEventListener('pointerleave',()=>document.querySelectorAll('.near').forEach(el=>el.classList.remove('near')));
function expandEdge(el,open){el.classList.toggle('open',open);el.querySelector('.edge-tab').setAttribute('aria-expanded',String(open));el.querySelector('.edge-content').hidden=!open;}
document.querySelectorAll('.edge').forEach(el=>{
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&effects.edges&&variant==='B')expandEdge(el,true);});
 el.addEventListener('pointerleave',()=>{if(el.dataset.pinned!=='true'&&!el.contains(document.activeElement))expandEdge(el,false);});
 el.querySelector('button').onclick=()=>{const pinned=el.dataset.pinned!=='true';el.dataset.pinned=String(pinned);expandEdge(el,pinned);};
 el.addEventListener('focusout',e=>{if(!el.contains(e.relatedTarget)&&el.dataset.pinned!=='true')expandEdge(el,false);});
});
function settings(){
 document.body.dataset.variant=variant;
 for(const [key,on]of Object.entries(effects))document.body.classList.toggle('no-'+key,!on);
 document.querySelectorAll('.edge').forEach(el=>{el.hidden=variant!=='B'||!effects.edges;expandEdge(el,false);el.dataset.pinned='false';});
 document.body.classList.toggle('reduce-motion',isReduced());
 if(!effects.layers||isReduced())finishEntry();renderTitle();positionPopup();
}
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='kanmon-settings')return;const data=e.data;if(['A','B'].includes(data.variant))variant=data.variant;if(data.effects)for(const key of Object.keys(effects))if(typeof data.effects[key]==='boolean')effects[key]=data.effects[key];settings();});
reduced.addEventListener('change',settings);
new ResizeObserver(()=>{positionPopup();updateReader();}).observe(map);
const reader=$('#panel-reading');
function updateReader(){
 if(popup.hidden)return;
 const active=true;
 const track=$('#panel-scroll-track'),hint=$('#panel-read-hint');
 if(!active){track.hidden=true;hint.hidden=true;return;}
 const overflow=reader.scrollHeight-reader.clientHeight>2;
 track.hidden=!overflow;hint.hidden=!overflow;
 popup.dataset.overflow=String(overflow);
 const endInset=parseFloat(getComputedStyle(reader).paddingBottom)||0;
 const canRead=overflow&&reader.scrollHeight-reader.clientHeight-reader.scrollTop>endInset+2;
 hint.style.visibility=canRead?'visible':'hidden';hint.setAttribute('aria-hidden',String(!canRead));
 if(overflow){
  const rect=reader.getBoundingClientRect(),panel=popup.getBoundingClientRect();
  track.style.top=(rect.top-panel.top)+'px';track.style.height=rect.height+'px';
  const size=Math.max(12,reader.clientHeight/reader.scrollHeight*100);
  const progress=reader.scrollTop/Math.max(1,reader.scrollHeight-reader.clientHeight);
  track.style.setProperty('--thumb-size',size+'%');track.style.setProperty('--thumb-top',((100-size)*progress)+'%');
 }
}
reader.addEventListener('scroll',updateReader,{passive:true});
new ResizeObserver(()=>{updateReader();positionPopup();}).observe(reader);
new ResizeObserver(()=>{updateReader();positionPopup();}).observe($('.panel-heading'));
$('#language').onchange=e=>applyLanguage(e.target.value);
setEra(Math.max(0,Math.min(5,Number(params.get('era'))||0)));settings();

applyLanguage(activeLang,false);
