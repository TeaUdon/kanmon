(()=>{
const catalog=window.ART_CATALOG||[],byId=Object.fromEntries(catalog.map(a=>[a.key,a]));
 
const effective=()=>window.KANMON_ART_ASSETS;
function markup(key,svg){return '<g data-art-slot="'+key+'" pointer-events="none"><g data-art-original="true">'+svg+'</g></g>'}
 function render(){let changed=false;const all=effective();document.querySelectorAll('[data-art-slot]').forEach(el=>{const key=el.dataset.artSlot,spec=byId[key],value=all[key];if(!spec)return;const signature=value?.hidden?'hidden':value?.data||'';if(el._artSignature===signature)return;el._artSignature=signature;changed=true;const original=el.querySelector('[data-art-original]');if(original)original.style.display=value?'none':'';let img=el.querySelector('[data-art-image]');if(!value||value.hidden){img?.remove();return}if(!img){img=document.createElementNS('http://www.w3.org/2000/svg','image');img.setAttribute('data-art-image',key);img.setAttribute('pointer-events','none');img.setAttribute('preserveAspectRatio',spec.geographic?'xMinYMin meet':'xMidYMid meet');const[x,y,w,h]=spec.geographic?[0,0,1000,520]:spec.frame;for(const[k,v]of Object.entries({x,y,width:w,height:h}))img.setAttribute(k,v);el.append(img)}img.setAttribute('href',value.data)});if(changed)window.dispatchEvent(new Event('art-assets-updated'))}
 
window.ArtAssets={catalog,byId,wrap:markup,effective,render,read:async()=>effective()};
let scheduled=false;new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;render()})}).observe(document.documentElement,{childList:true,subtree:true});
 
document.addEventListener('DOMContentLoaded',render);render()})();