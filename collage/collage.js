/* Independent study. No shared controller, storage or writes to the main exhibition. */
(()=>{
 const $=s=>document.querySelector(s),ns='http://www.w3.org/2000/svg';
 const places=Object.fromEntries(eras.flatMap(e=>e.places.map(p=>[p.id,{...p,era:e.label}])));
 const subjects=[
  {id:'fleet',type:'fleet',era:'平安 · 1185',label:'壇ノ浦の船影',name:'壇ノ浦',description:places.dannoura.description,theme:'remain',destination:'dannoura'},
  {id:'sail',type:'sail',era:'江戸',label:'舟が行き交う海峡',name:'江戸の海上交通',description:'帆船と城下町。海峡に暮らしが重なります。',theme:'cross',destination:'edo-sea'},
  {id:'cannon',type:'cannon',era:'幕末',label:'前田台場',name:'前田台場',description:places.maeda.description,theme:'remain',destination:'maeda'},
  {id:'port',type:'western',era:'明治',label:'港の建築',name:'旧下関英国領事館',description:places.consulate.description,theme:'cross',destination:'consulate'},
  {id:'tunnel',type:'tunnel',era:'昭和',label:'海の下を歩く',name:'関門トンネル人道',description:places.tunnel.description,theme:'cross',destination:'tunnel'},
  {id:'bridge',type:'bridge',era:'現代',label:'橋でつながる',name:'関門橋',description:places.bridge.description,theme:'cross',destination:'bridge'},
  {id:'island',type:'duel',era:'江戸',label:'巌流島の物語',name:'巌流島',description:places.ganryu.description,theme:'remain',destination:'ganryu'},
  {id:'memory',type:'memory',era:'現代',label:'いまに残る記憶',name:'壇ノ浦・巌流島の記憶',description:'古戦場の記憶や決闘の物語は、現在の同じ場所へつながっています。',theme:'remain',destination:'dannoura-memory'}
 ];
 const layouts={desktop:{fleet:[595,365,2.8],sail:[480,615,1.9],cannon:[430,490,1.35],port:[780,475,1.8],tunnel:[950,665,2.1],bridge:[1015,275,3.25],island:[170,690,1.6],memory:[1150,590,1.35]},mobile:{fleet:[420,555,1.9],sail:[160,735,1.6],cannon:[135,460,1.3],port:[145,990,1.5],tunnel:[430,1130,1.65],bridge:[435,870,2.4],island:[150,1250,1.3],memory:[455,1335,1.3]}};
 const themes={cross:{title:'渡る。',kicker:'01 / 海峡を越える',copy:'舟で渡る。海の下を歩く。橋でつながる。\n同じ海峡に重なる、移動のかたちを見比べます。',ids:['sail','port','tunnel','bridge'],pairs:[['sail','tunnel'],['tunnel','bridge'],['port','sail']]},remain:{title:'残る。',kicker:'02 / 時間の、その先へ',copy:'出来事のあった場所に、いま何が残るのでしょう。\n壇ノ浦と巌流島の物語を、現在の同じ場所へたどります。',ids:['fleet','island','memory','cannon'],pairs:[['fleet','memory'],['island','memory']]}};
 const relationData={cross:[{heading:'舟で、海峡へ。',era:'江戸',text:'帆船と城下町。行き交う舟から、海峡の暮らしを見つめます。',destinations:['edo-sea']},{heading:'海の下を歩く。橋でつながる。',era:'昭和 / 現代',text:'海底で結ぶ人道と、二つの岸をつなぐ橋。異なる移動の方法を並べて見比べます。',destinations:['tunnel','bridge']},{heading:'港から、外の世界へ。',era:'明治',text:places.consulate.description,destinations:['consulate']}],remain:[{heading:'壇ノ浦 — 同じ場所の、いま。',era:'1185 / 現代',text:'合戦の物語から、現在の古戦場の記憶へ。同じ位置に残る語り継ぎ方をたどります。',destinations:['dannoura','dannoura-memory']},{heading:'巌流島 — 物語が残る島。',era:'江戸 / 現代',text:'決闘伝承で知られる島。現在は二人の像や記念碑が設けられ、その物語が語り継がれています。',destinations:['ganryu','ganryu-memory']},{heading:'前田台場 — 海峡を見つめる。',era:'幕末',text:places.maeda.description,destinations:['maeda']}]};
 let panelOpen=false,panelMode='theme';
 const questions={cross:'この海を渡ったのは、人だけだったのだろうか。',remain:'時代が過ぎても、何がここに残るのだろう。'};
 const readingPositions={fleet:[510,415],sail:[430,620],cannon:[190,500],port:[650,515],tunnel:[810,680],bridge:[780,270],island:[160,700],memory:[860,535]};
 let compositionKey='';
 function positions(){const base=layouts[mobile?'mobile':'desktop'],width=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--reading-width'))||340,factor=Math.min(1,(innerWidth-width-64)*1280/innerWidth/950);return !mobile&&panelOpen?Object.fromEntries(Object.entries(base).map(([id,v])=>[id,[readingPositions[id][0]*factor,readingPositions[id][1],v[2]]])):base}
 function arrange(){const key=mobile+'|'+panelOpen+'|'+innerWidth;if(key===compositionKey)return;compositionKey=key;const pos=positions();document.querySelectorAll('.subject').forEach(g=>{const [x,y]=pos[g.dataset.id];g.setAttribute('transform','translate('+x+' '+y+')')});const slab=$('#paper>path:nth-of-type(4)');if(slab)slab.setAttribute('transform',!mobile&&panelOpen?'translate('+(pos.bridge[0]-layouts.desktop.bridge[0])+' 0)':'translate(0 0)');drawConnections();traffic.forEach(a=>panelOpen?a.pause():a.play())}
 let mobile=matchMedia('(max-width:700px)').matches,active=null,selected=null,hovered=null;
 const el=(tag,attrs={})=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));return e};
 const recolor=s=>s.replaceAll('#887656','#17384e').replaceAll('#756d50','#17384e').replaceAll('#b66f57','#e8ff59').replaceAll('#af6552','#e8ff59').replaceAll('#f3e5bd','#f7f4e9').replaceAll('#f5e8c5','#f7f4e9').replaceAll('#e2d1aa','#adc1cc').replaceAll('#65847c','#17384e').replaceAll('#d2b38c','#d8e0df').replaceAll('#688780','#17384e').replaceAll('#607d76','#17384e').replaceAll('#c4bba0','#d3dce0').replaceAll('#547b79','#2148ee').replaceAll('#4c665d','#17384e').replaceAll('#a6aa8b','#d3dbdd').replaceAll('#a8b68e','#cad8df');
 const art=s=>s.type==='memory'?'<path d="M2 8H67L78 19V65H2Z" fill="#f4f3eb"/><path d="M67 8V19H78M12 50H62M12 55H46" fill="none" stroke="#a5b6bf" stroke-width=".7"/><text x="15" y="41" fill="#2148ee" font-size="31" font-family="Yu Mincho,serif">今</text><path class="memory-reveal" d="M48 24V43H69V24Z" fill="#e8ff59"/>':recolor(shape(s.type));
 let traffic=[];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 // Bridge artwork uses a four-unit-wide deck from (1,50) to (79,50).
 // Work in that same local coordinate system; offsets are deck normals.
 function bridgeTraffic(parent,scale){
  const group=el('g',{transform:'translate('+(-40*scale)+' '+(-60*scale)+') scale('+scale+')','pointer-events':'none'});
  const deck=el('path',{d:'M1 50L79 50',fill:'none',stroke:'none'});group.append(deck);parent.append(group);
  [false,true].forEach(reverse=>{
   const car=el('g',{class:'bridge-traveller','data-direction':reverse?'reverse':'forward'});
   car.innerHTML='<rect x="-3" y="-.8" width="6" height="1.6" rx=".2" fill="#2148ee"/><rect x="1" y="-.65" width="1" height="1.3" fill="#f4f3eb"/>';
   group.append(car);const length=deck.getTotalLength(),lane=reverse?-.95:.95;
   const frames=Array.from({length:81},(_,i)=>{const distance=3+(length-6)*(reverse?1-i/80:i/80),p=deck.getPointAtLength(distance),a=deck.getPointAtLength(Math.max(0,distance-.1)),b=deck.getPointAtLength(Math.min(length,distance+.1)),dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI+(reverse?180:0);return{transform:'translate('+(p.x-dy/n*lane)+'px,'+(p.y+dx/n*lane)+'px) rotate('+angle+'deg)'}});
   if(reduced.matches)car.style.transform=frames[reverse?40:20].transform;
   else traffic.push(car.animate(frames,{duration:7000,delay:reverse?-3500:0,iterations:Infinity,easing:'linear'}));
  });
 }
 reduced.addEventListener('change',draw);
 function draw(){compositionKey='';traffic.forEach(a=>a.cancel());traffic=[];
  $('#collage').setAttribute('viewBox',mobile?'0 0 640 1450':'0 0 1280 790');
  $('#paper').innerHTML=mobile?'<path d="M0 500L640 150V1280L0 1370V1120L430 870 0 790Z" fill="#2148ee"/><path d="M0 1085Q160 1000 310 1050L640 1280V1450H0Z" fill="#dce3e5"/><path d="M0 1165Q170 1080 320 1140L640 1365V1450H0Z" fill="#c8d5dc"/><path d="M255 720L610 670 640 925 322 955Z" fill="#eceee8"/><path d="M20 650H220V810H20Z" fill="url(#hatch)"/><text x="245" y="455" fill="#f4f3eb" opacity=".18" font-family="Georgia,serif" font-size="140">1185</text>':'<path d="M0 570L535 238 1280 68V577L940 760 255 705Z" fill="#2148ee"/><path d="M0 675Q155 613 325 657T660 690L950 732 1280 655V790H0Z" fill="#dce3e5"/><path d="M0 716Q185 640 365 708T790 740L1100 770 1280 715V790H0Z" fill="#c8d5dc"/><path d="M859 114L1145 82 1190 312 881 352Z" fill="#e9ece7"/><path d="M430 465L640 390V580L430 655Z" fill="url(#hatch)"/><path d="M1040 400H1240V700H1040Z" fill="url(#dots)"/><text x="475" y="226" fill="#2148ee" opacity=".15" font-family="Georgia,serif" font-size="145" letter-spacing="-14">1185</text><path d="M460 89H760M460 95H540" stroke="#a5b6c4" fill="none" stroke-width="1"/>';
  $('#subjects').replaceChildren();
  for(const s of subjects){const [x,y,scale]=layouts[mobile?'mobile':'desktop'][s.id],w=mobile?250:Math.max(138,s.label.length*13+30),ch=mobile?72:45;
   const g=el('g',{class:'subject',role:'button',tabindex:'0','data-id':s.id,'data-type':s.type,'aria-label':`${s.era}、${s.name}。「${themes[s.theme].title.replace('。','')}」のつながりをひらく`,'aria-pressed':'false',transform:`translate(${x} ${y})`});
   const drawing=el('g',{class:'drawing'});const float=el('g',{class:'drift'});float.innerHTML=`<g transform="translate(${-40*scale} ${-60*scale}) scale(${scale})">${ArtAssets.wrap('collage-'+s.id,art(s).replace(/<path class="memory-reveal"[^>]*\/>/,''))}${s.id==='memory'?'<path class="memory-reveal" d="M48 24V43H69V24Z" fill="#e8ff59"/>':''}</g>`;
   if(s.id==='bridge')bridgeTraffic(float,scale);
   if(s.id==='tunnel')float.innerHTML+=`<path d="M-105 13Q-50 -15 0 -15T110 13" fill="none" stroke="#e8ff59" stroke-width="2" class="tunnel-dash"/>`;
   drawing.append(float);drawing.append(el('path',{class:'focus-line',d:`M${-43*scale} 5H${43*scale}M${-43*scale} 5V-20`}));g.append(drawing);
   const caption=el('g',{class:'caption',transform:`translate(${-w/2} 17)`});caption.append(el('rect',{class:'caption-box',width:w,height:ch}));const era=el('text',{class:'caption-era',x:12,y:mobile?25:16});era.textContent=s.era;const title=el('text',{class:'caption-title',x:12,y:mobile?53:34});title.textContent=s.label;caption.append(era,title);g.append(caption);
   g.append(el('rect',{class:'hit',x:-Math.max(w/2,42*scale),y:-64*scale,width:Math.max(w,84*scale),height:64*scale+ch+17}));
   g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover(s,g)});g.addEventListener('pointerleave',()=>unhover());g.addEventListener('focus',()=>hover(s,g));g.addEventListener('blur',()=>unhover());g.addEventListener('click',e=>{choose(s.theme,s.id);if(e.detail===0&&selected)$('#element-title').focus({preventScroll:true})});g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(s.theme,s.id)}});$('#subjects').append(g);
  }
  applyStates();drawConnections();updateElementPanel();
 }
 function hover(s,g){hovered=s.id;applyStates();if(mobile||selected)return;const note=$('#hover-note');note.querySelector('small').textContent=s.era;note.querySelector('strong').textContent=s.name;note.querySelector('p').textContent=s.description;note.hidden=false;const r=g.getBoundingClientRect(),p=$('#poster').getBoundingClientRect();note.style.left=Math.min(Math.max(12,r.right-p.left+12),p.width-280)+'px';note.style.top=Math.max(15,Math.min(r.top-p.top,p.height-note.offsetHeight-15))+'px';}
 function unhover(){hovered=null;$('#hover-note').hidden=true;applyStates()}
 function applyStates(){updateQuestionNavigation();const ids=active?themes[active].ids:[];$('#poster').classList.toggle('focused',!!(active||hovered));document.querySelectorAll('.subject').forEach(g=>{const id=g.dataset.id;g.classList.toggle('hovered',id===hovered);g.classList.toggle('selected',id===selected);g.querySelector('.caption-title').setAttribute('y',id===selected?(mobile?53:34):(mobile?26:18));g.classList.toggle('related',ids.includes(id));g.setAttribute('aria-pressed',String(id===selected));g.setAttribute('tabindex','0');g.setAttribute('aria-hidden','false')});document.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===active)));}
 addEventListener('scene-placement-updated',()=>drawConnections());
 function drawConnections(){const group=$('#connections');group.replaceChildren();if(!active)return;for(const [a,b]of themes[active].pairs){const pos=positions(),[ax,ay]=window.SceneInstances?.connection(a,pos[a])||pos[a],[bx,by]=window.SceneInstances?.connection(b,pos[b])||pos[b];group.append(el('path',{class:'topic-line',d:`M${ax} ${ay-25}Q${(ax+bx)/2+35} ${(ay+by)/2-130} ${bx} ${by-25}`,pathLength:1}));group.append(el('circle',{cx:ax,cy:ay-25,r:4,fill:'#e8ff59'}));}}
 function choose(theme,id=null){if(id&&selected===id){clearSelection();return;}panelOpen=!!id;panelMode=id?'element':'theme';document.body.classList.remove('choosing-question');$('#question-choice').hidden=false;active=theme;selected=id;$('#exploration-guide').hidden=false;$('#current-question').textContent=questions[theme];unhover();applyStates();drawConnections();const t=themes[theme];$('#section-number').textContent=theme==='cross'?'01':'02';$('#reading-kicker').textContent=t.kicker;$('#reading-title').textContent=t.title;$('#reading-intro').textContent=t.copy;$('#related').replaceChildren();
  relationData[theme].forEach(row=>{const article=document.createElement('article');article.className='relationship';if(id&&row.destinations.includes(subjects.find(s=>s.id===id)?.destination))article.classList.add('selected');const small=document.createElement('small');small.textContent=row.era;const title=document.createElement('h3');title.textContent=row.heading;const p=document.createElement('p');p.textContent=row.text;const dest=document.createElement('div');dest.className='destinations';row.destinations.forEach(key=>{const b=document.createElement('button');b.dataset.destination=key;const item=destination(key);b.textContent=`${item.era} · ${item.title}を地図で見る ↗`;b.addEventListener('click',()=>preview(key));dest.append(b)});article.append(small,title,p,dest);$('#related').append(article)});
  updateElementPanel();$('#selection-status').textContent=id?subjects.find(s=>s.id===id).name:questions[theme];$('#read-selection').hidden=true;
 }
 function destination(key){return key==='edo-sea'?{title:'海峡',era:'江戸'}:places[key]}
 function preview(key){parent.postMessage({type:"map-target",key},"*")}
 const initialReading=$('#reading').innerHTML;
 function reset(){active=selected=hovered=null;panelOpen=false;document.body.classList.remove('reading-open');$('#exploration-guide').hidden=true;$('#collage').style.translate='';document.body.classList.add('choosing-question');$('#question-choice').hidden=false;$('#element-panel').hidden=true;$('#hover-note').hidden=true;$('#reading').innerHTML=initialReading;$('#read-selection').hidden=true;arrange();applyStates();drawConnections();$('#selection-status').textContent='問いを選んで、探索をはじめてください。';updateElementPanel()}

 function updateQuestionNavigation(){
  const list=$('#question-choice'),dock=$('#question-dock'),home=$('.heading'),guide=$('#exploration-guide'),resetButton=$('#reset');
  const mount=(parent,child)=>{if(child.parentElement!==parent)parent.append(child)};
  dock.hidden=!active;$('.theme-nav').hidden=true;list.hidden=false;
  if(active){mount($('#question-dock-questions'),list);mount($('#question-actions'),guide);mount(guide,resetButton)}else{mount(home,list);mount($('.theme-nav'),resetButton)}
  document.querySelectorAll('[data-question]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.question===active)));
 }
 function returnToQuestions(){reset();$('#question-choice button').focus({preventScroll:true});if(parent===window)scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});else parent.postMessage({type:'collage-enter'},'*')}
 new ResizeObserver(()=>{document.body.style.setProperty('--question-dock-height',$('#question-dock').offsetHeight+'px')}).observe($('#question-dock'));
 let viewport={top:0,bottom:Math.min(innerHeight,900)};
 const panel=$('#element-panel');
 // Reuse the existing narrative nodes; they now have a single reading location.
 $('#theme-reading').append($('#reading'));
 function clearSelection(focus=false){const id=selected;selected=null;hovered=null;$('#hover-note').hidden=true;panelOpen=false;document.querySelectorAll('.relationship.selected').forEach(e=>e.classList.remove('selected'));applyStates();updateElementPanel();if(focus&&id)document.querySelector('[data-id="'+id+'"]').focus({preventScroll:true})}
 function updateElementPanel(){
  panel.hidden=!panelOpen||!active;document.body.classList.toggle('reading-open',!panel.hidden);
  $('#open-theme').setAttribute('aria-expanded',String(!panel.hidden));
  $('#panel-element').disabled=!selected;
  $('#panel-theme').setAttribute('aria-pressed',String(panelMode==='theme'));
  $('#panel-element').setAttribute('aria-pressed',String(panelMode==='element'));
  const themeMode=panelMode==='theme';$('#theme-reading').hidden=!themeMode;$('#element-description').hidden=themeMode;$('#element-map').hidden=themeMode;
  if(!active){$('#element-era').textContent='';$('#element-title').textContent='';$('#element-description').textContent='';$('#panel-element').disabled=true;}
  if(active){const item=selected?subjects.find(s=>s.id===selected):null;$('#element-era').textContent=themeMode?themes[active].kicker:item?.era||'';$('#element-title').textContent=themeMode?themes[active].title:item?.name||'';$('#element-description').textContent=item?.description||'';}
  panel.querySelector('.element-body').scrollTop=0;positionElementPanel();
 }
 function positionElementPanel(){
  arrange();const svg=$('#collage');svg.style.translate='';
  document.body.style.setProperty('--explore-scroll',Math.max(0,Math.min(viewport.top,$('#poster').offsetHeight-260))+'px');
  if(panel.hidden)return;
  const dockBottom=$("#question-dock").hidden?0:$("#question-dock").offsetTop+$("#question-dock").offsetHeight;
  const top=Math.max(viewport.top,dockBottom),bottom=viewport.bottom,space=bottom-top;
  panel.style.visibility=space<170?'hidden':'visible';if(space<170)return;
  panel.style.setProperty('--panel-max',Math.max(160,Math.min(mobile?320:680,space-(mobile?20:40)))+'px');
  const w=panel.offsetWidth,h=panel.offsetHeight;
  panel.style.left=(mobile?12:innerWidth-w-24)+'px';panel.style.top=(mobile?bottom-h-10:top+20)+'px';
  // Pan only the collage canvas, never scale it or touch the map iframe.
  // Keep its internal coordinates and all hit targets together.
  const focusId=selected||(mobile?(active==='cross'?'sail':'fleet'):null);const target=focusId?document.querySelector('[data-id="'+focusId+'"]'):null;
  if(target){const r=target.getBoundingClientRect(),p=panel.getBoundingClientRect();
   if(mobile&&r.bottom>p.top-18){svg.style.translate='0 '+Math.min(0,p.top-18-r.bottom)+'px';}
   
  }
 }
 function closePanel(){panelOpen=false;updateElementPanel();(selected?document.querySelector('[data-id="'+selected+'"]'):$('#open-theme')).focus({preventScroll:true})}
 function readTheme(){if(!active)return;panelOpen=true;panelMode='theme';updateElementPanel();$('#element-title').focus({preventScroll:true})}
 $('#open-theme').onclick=readTheme;$('#panel-theme').onclick=readTheme;
 $('#panel-element').onclick=()=>{if(selected){panelOpen=true;panelMode='element';updateElementPanel()}};
 $('#element-close').onclick=closePanel;
 $('#element-map').onclick=()=>{if(selected)preview(subjects.find(s=>s.id===selected).destination)};
 addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='collage-viewport'){viewport=e.data;positionElementPanel()}});
 new ResizeObserver(positionElementPanel).observe(panel);addEventListener('resize',positionElementPanel);
 parent.postMessage({type:'collage-viewport-request'},'*');
 document.querySelectorAll('[data-question]').forEach(b=>b.addEventListener('click',()=>{const entering=!active;choose(b.dataset.question);if(entering)parent.postMessage({type:'collage-enter'},'*')}));
 document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.theme)));$('#reset').onclick=returnToQuestions;document.addEventListener('click',e=>{if(e.target.closest('[data-question-return]'))returnToQuestions()});$('#brand').onclick=e=>{e.preventDefault();parent.postMessage({type:'map-return'},'*')};$('#read-selection').onclick=()=>{readTheme();$('#read-selection').hidden=true;$('#reading-title').setAttribute('tabindex','-1');$('#reading-title').focus({preventScroll:true})};document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(panelOpen)closePanel();else if(selected)clearSelection(true);else reset()}});new IntersectionObserver(([e])=>{if(e.isIntersecting)$('#read-selection').hidden=true},{threshold:.3}).observe($('#reading'));matchMedia('(max-width:700px)').addEventListener('change',e=>{mobile=e.matches;draw()});draw();
})();
