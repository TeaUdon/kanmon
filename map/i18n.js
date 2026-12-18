const supportedLanguages=['ja','en','zh-CN','zh-TW','ko'];
const languageStorageKey='kanmon.locale';
let activeLang='ja';
try{const saved=localStorage.getItem(languageStorageKey);if(supportedLanguages.includes(saved))activeLang=saved;}catch{}
function tr(key,values={}){let result=translationContent[activeLang].ui[key]??translationContent.ja.ui[key]??key;for(const [name,value]of Object.entries(values))result=result.replaceAll('{'+name+'}',String(value));if(activeLang==='en'&&key==='count'&&Number(values.count)===1)result=result.replace('places','place');return result;}
function translateData(){
 const content=translationContent[activeLang];
 eras.forEach((era,i)=>{
  const row=content.eras[i];[era.label,,era.period,era.title,era.description]=row;
  era.places.forEach(place=>{[place.title,place.description]=content.places[place.id];});
  sceneWords[i][0]=row[5];sceneWords[i][1]=row[6];
 });
}
function renderEraCopy(){
 const era=eras[current],year=era.year==='TODAY'?tr('now'):era.year;
 document.querySelector('#timeline-era').textContent=era.label;
 document.querySelector('#timeline-year').textContent=year;
 const yearEl=document.querySelector('#era-year');yearEl.replaceChildren();
 const parts=[current===5?tr('now'):year.slice(0,4)];
 parts.forEach(part=>{const span=document.createElement('span');span.textContent=part;yearEl.append(span);});
 yearEl.classList.toggle('year-now',current===5);
 document.querySelector('#timeline-year').classList.toggle('year-range',year.length>5);
 document.querySelector('#era-number').textContent=`0${current+1} / 06`;
 document.querySelector('.era-ghost').textContent=translationContent[activeLang].eras[current][1];
 document.querySelector('#scene-caption').textContent=sceneWords[current][0];
 document.querySelector('#story-title').textContent=sceneWords[current][0];document.querySelector('#story-copy').textContent=sceneWords[current][1];
 document.querySelector('#explore-count').textContent=tr('count',{count:String(era.places.length).padStart(2,'0')});
}
function localizePopup(){
 if(!selected||popup.hidden)return;
 const index=eras[current].places.findIndex(p=>p.id===selected.dataset.id),place=eras[current].places[index];
 popup.querySelector('h3').textContent=place.title;popup.querySelector('.description').textContent=place.description;
 popup.classList.toggle('long-title',place.title.length>10);
 document.querySelector('.popup-index').textContent=tr('placeIndex',{era:eras[current].label,number:String(index+1).padStart(2,'0')});
 const connection=translationContent[activeLang].connections[place.id];
 if(connection){document.querySelector('#era-link-prompt').textContent=connection[0];document.querySelector('#era-link').textContent=connection[1]+' ↗';}
 popup.querySelectorAll('[lang]').forEach(el=>el.lang=activeLang);popup.querySelector('.description').lang=activeLang;
}
function localizeStatic(){
 document.documentElement.lang=activeLang;document.body.dataset.locale=activeLang;document.title=tr('pageTitle');
 const q=s=>document.querySelector(s),text=(selector,key)=>{q(selector).textContent=tr(key);},aria=(selector,key)=>q(selector).setAttribute('aria-label',tr(key));
 text('.site-header h1 b','brand');const sub=q('.brand-sub'),small=document.createElement('small');small.textContent=tr('exhibition');sub.replaceChildren(document.createTextNode(tr('subtitle')),document.createElement('br'),small);
 text('.header-end p','tagline');aria('#language','language');q('#language').value=activeLang;
 for(const [selector,key]of [['.atlas','atlas'],['#geography','geography'],['#popup','popup'],['#close','close'],['#panel-reading','reader'],['.time-control','timeline'],['#timeline','timelineNav'],['#previous','previous'],['#next','next']])aria(selector,key);
 const labels=q('#geography').querySelectorAll('.land-label');labels[0].setAttribute('x',matchMedia('(max-width:760px)').matches?'190':'115');labels[0].textContent=tr('shimonoseki');labels[1].textContent=tr('moji');text('.sea-label','strait');q('#geography>g[transform] text').textContent=tr('north');
 for(const [selector,key]of [['#panel-read-hint','readMore'],['#details','details'],['#detail-note','detailNote'],['#memory-source','source'],['#look-strait','look'],['#exit-strait','exitView'],['.map-foot>span:last-child','mapNote'],['.edge-legend .edge-tab span','legend'],['#legend-content b','legendTitle'],['#legend-content small','toggleHint'],['.edge-story .edge-tab span','story'],['#story-content small','historyNote'],['.timeline-label>span','timelineTitle'],['.time-control>p span','timelineHint']])text(selector,key);
 const legend=q('#legend-content').querySelectorAll('p'),dot=document.createElement('i');dot.className='legend-dot';legend[0].replaceChildren(dot,document.createTextNode(' '+tr('legendDot')));legend[1].textContent=tr('legendCopy');
 const view=q('#strait-controls p'),note=document.createElement('span');note.textContent=tr('viewNote');view.replaceChildren(document.createTextNode(tr('viewTitle')),note);
 q('#locale-note').hidden=true;
 document.querySelectorAll('#era-link,#era-link-prompt,#memory-source').forEach(el=>el.lang=activeLang);
}
function localizeControls(){
 eras.forEach((era,i)=>{
  const button=document.querySelector(`#timeline button[data-index="${i}"]`);button.querySelector('strong').textContent=era.label;button.querySelector('small:last-child').textContent=era.year==='TODAY'?tr('now'):era.year;button.setAttribute('aria-label',tr('switchEra',{era:era.label}));
  era.places.forEach((place,j)=>{const marker=document.querySelector(`.era-layer[data-era="${era.id}"] [data-id="${place.id}"]`),label=marker.querySelector('.place-label'),number=document.createElement('small');number.textContent=String(j+1).padStart(2,'0');label.replaceChildren(number,document.createTextNode(place.title+' ↗'));marker.setAttribute('aria-label',place.title);});
 });
}
let languageRevision=0;
function applyLanguage(value,persist=true){
 const revision=++languageRevision,scrollRatio=reader.scrollTop/Math.max(1,reader.scrollHeight-reader.clientHeight);
 activeLang=supportedLanguages.includes(value)?value:'ja';
 if(persist)try{localStorage.setItem(languageStorageKey,activeLang);}catch{}
 translateData();localizeStatic();localizeControls();renderTitle();renderEraCopy();localizePopup();positionPopup();updateReader();
 requestAnimationFrame(()=>{if(languageRevision!==revision)return;positionPopup();updateReader();reader.scrollTop=scrollRatio*Math.max(0,reader.scrollHeight-reader.clientHeight);updateReader();});
}
translateData();
