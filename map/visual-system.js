// Era composition data only. Texture patterns, masks, gradients and UI are shared.
const visualEras={
 heian:{waterA:[0,0],waterB:[0,0],land:[0,0],density:1},
 edo:{waterA:[-40,18],waterB:[80,-18],land:[-140,22],density:.9},
 bakumatsu:{waterA:[-25,15],waterB:[-70,35],land:[40,-16],density:.9},
 meiji:{waterA:[-30,-20],waterB:[60,30],land:[-190,45],density:.85},
 showa:{waterA:[70,-20],waterB:[-80,10],land:[-240,20],density:.9},
 modern:{waterA:[-60,5],waterB:[-130,25],land:[-160,-10],density:.85}
};
function applyVisualEra(id){
 const config=visualEras[id];
 for(const [selector,key]of [['#local-textures>g[mask]>.texture-a','waterA'],['#local-textures>g[mask]>.texture-b','waterB'],['.texture-land-content','land']]){
  const el=document.querySelector(selector);if(el){el.setAttribute('transform',`translate(${config[key].join(' ')})`);el.style.opacity=config.density;}
 }
}
