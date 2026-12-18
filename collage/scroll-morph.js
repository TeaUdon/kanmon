/* Isolated choreography: no changes to either exhibition's coordinates. */
(()=>{
 const ns='http://www.w3.org/2000/svg',poster=document.querySelector('#poster');
 const svg=document.createElementNS(ns,'svg'),sea=document.createElementNS(ns,'path'),shore=document.createElementNS(ns,'path');
 svg.id='morph-strait';svg.setAttribute('aria-hidden','true');svg.setAttribute('pointer-events','none');sea.setAttribute('fill','#2148ee');shore.setAttribute('fill','none');shore.setAttribute('stroke','#86aab6');shore.setAttribute('stroke-width','.8');svg.append(sea,shore);poster.prepend(svg);
 let progress=1,geometry=null,cache=null,mode='legacy',calibrated=null,reading=0,quiet=false;
 const style=document.createElement('style');
 // Group opacity preserves authored child opacity, including the pale year.
 style.textContent='#morph-strait{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden}#collage{position:relative}.morph-active #paper>:first-child{visibility:hidden}.morph-active .heading{opacity:var(--title-reveal);transform:translateY(calc((1 - var(--title-reveal))*10px))}.morph-active #paper{opacity:var(--detail-reveal)}.morph-active #subjects>.subject{opacity:var(--item-reveal,0)}.morph-active .theme-nav,.morph-active #connections{opacity:var(--ui-reveal)}';document.head.append(style);
 const coast=[[0,322],[58,291],[140,307],[185,270],[255,284],[309,248],[391,266],[454,224],[530,231],[590,190],[655,203],[725,166],[786,157],[850,112],[925,130],[1000,105],[1000,271],[895,321],[824,300],[756,345],[680,335],[608,383],[530,368],[470,405],[390,390],[322,421],[245,402],[160,441],[80,422],[0,451]];
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},reveal=(a,b)=>smooth((progress-a)/(b-a));
 const originalSourceKnots=coast.map(([x],i)=>i<16?.46*x/1000:.54+.42*(1-x/1000));
 const sequence={fleet:[.20,.54],sail:[.26,.60],cannon:[.31,.65],port:[.35,.69],bridge:[.40,.74],tunnel:[.46,.80],island:[.49,.83],memory:[.54,.88]};
 function at(points,knots,t){let i=0;while(i<knots.length-1&&t>knots[i+1])i++;const a=points[i],b=points[(i+1)%points.length],end=knots[i+1]??1,k=(t-knots[i])/(end-knots[i]);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
 function prepare(){
  const liveCoast=mode==='parallax'&&calibrated?.points?.length?calibrated.points:coast,count=liveCoast===coast?16:calibrated.upperCount,sourceKnots=liveCoast===coast?originalSourceKnots:liveCoast.map(([x],i)=>i<count?.46*x/1000:.54+.42*(1-x/1000));const mobile=innerWidth<=700,w=poster.clientWidth,h=poster.clientHeight,s=w/(mobile?640:1280),padding=parseFloat(getComputedStyle(poster).paddingTop)||0;
  const g=geometry||{x:w*.04,y:innerHeight*.2,width:w*.92,height:w*.92*.52},key=JSON.stringify([mobile,w,h,g,liveCoast]);if(cache?.key===key)return cache;
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const target=(mobile?[[0,500],[640,150],[640,1280],[0,1370],[0,1120],[430,870],[0,790]]:[[0,570],[535,238],[1280,68],[1280,577],[940,760],[255,705]]).map(([x,y])=>[x*s,y*s+padding]);
  // Match corresponding shores, retain every original corner, then subdivide.
  const knots=mobile?[0,.46,.54,.72,.80,.88,.96]:[0,.46*535/1280,.46,.54,.54+.42*(1-940/1280),.54+.42*(1-255/1280)];
  const source=liveCoast.map(([x,y])=>[g.x+x*g.width/1000,g.y+y*g.height/520]);
  const times=[...new Set([...sourceKnots,...knots,...Array.from({length:81},(_,i)=>i/81)])].sort((a,b)=>a-b);
  cache={key,a:times.map(t=>at(source,sourceKnots,t)),b:times.map(t=>at(target,knots,t))};return cache;
 }
 function draw(){
  const {a,b}=prepare(),t=reveal(0,.94),d=a.map((v,i)=>(i?'L':'M')+(v[0]+(b[i][0]-v[0])*t).toFixed(4)+' '+(v[1]+(b[i][1]-v[1])*t).toFixed(4)).join(' ')+'Z';
  sea.setAttribute('d',d);shore.setAttribute('d',d);shore.setAttribute('opacity',String(1-reveal(.28,.94)));
  // Hold the exact target for the last 6% before the original path takes over.
  svg.style.display=progress>=1?'none':'block';document.documentElement.classList.toggle('morph-active',progress<1);
  document.documentElement.style.setProperty('--title-reveal',reveal(.10,.48));document.documentElement.style.setProperty('--detail-reveal',reveal(.18,.78));document.documentElement.style.setProperty('--ui-reveal',reveal(.62,.91));
  document.querySelectorAll('#subjects>.subject').forEach(el=>{const [a,b]=sequence[el.dataset.id]||[.4,.8];el.style.setProperty('--item-reveal',reveal(a,b))});
  applyParallax();
  const rgb=[243,244,245].map((v,i)=>Math.round(v+([246,245,239][i]-v)*smooth(progress)));document.documentElement.style.backgroundColor=`rgb(${rgb})`;document.documentElement.style.setProperty('--paper',`rgb(${rgb})`);
 }
 function applyParallax(){const enabled=mode==='parallax'&&!quiet&&!document.body.classList.contains('reading-open')&&!document.documentElement.classList.contains('scene-editing'),factor=innerWidth<=700?.5:1,travel=enabled?(1-reveal(.48,.92))*factor:0,settled=enabled&&progress>=1?reading*factor:0;document.documentElement.dataset.scrollMotion=mode;document.documentElement.style.setProperty('--heading-depth',(travel*36-settled*9)+'px');document.querySelectorAll('#paper>path').forEach((n,i)=>{n.style.translate=(i===0?'0 0':`${travel*(i%2?-24:18)}px ${travel*(i%2?48:76)-settled*(i%2?14:22)}px`)});document.querySelectorAll('#subjects>.subject').forEach((n,i)=>{const shift=document.body.classList.contains('choosing-question')?travel*(1-reveal((sequence[n.dataset.id]||[.3,.7])[0],.9)):0;n.style.translate=`${shift*(i%2?-22:18)}px ${shift*(i%3===0?58:32)}px`});document.querySelector('.heading').style.translate='0 var(--heading-depth,0px)';if(document.documentElement.classList.contains('scene-editing')&&window.SceneInstances)SceneInstances.setState(SceneInstances.getState())}
 new MutationObserver(applyParallax).observe(document.documentElement,{attributes:true,attributeFilter:['class']});new MutationObserver(applyParallax).observe(document.body,{attributes:true,attributeFilter:['class']});
 addEventListener('message',e=>{if(e.source!==parent)return;if(e.data?.type==='strait-morph'){progress=clamp(e.data.progress);mode=e.data.mode||'legacy';reading=e.data.reading||0;quiet=!!e.data.reduced;draw()}if(e.data?.type==='map-geometry'){geometry=e.data.rect;calibrated=Object.hasOwn(e.data,'coast')?e.data.coast:calibrated;svg.dataset.coastSource=mode==='parallax'&&calibrated?'G01-alpha':'reference';draw()}});
 new ResizeObserver(draw).observe(poster);draw();parent.postMessage({type:'morph-ready'},'*');
})();
