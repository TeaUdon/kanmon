/* Temporary treatments, not historical route/range data. Artwork stays in ART_CATALOG. */
window.TEMPORARY_MOTIONS=[
 {id:'TMP-HEIAN-RED',name:'平安 · 红旗飘扬',era:'heian',instance:'M-01-001',kind:'flag',temporary:true,defaults:{enabled:true,type:'flag',asset:'code:flag-red',speed:1,duration:2800,delay:0,interval:0,opacity:.9,offsetX:17,offsetY:-46,scale:1,rotation:0,anchor:'pole',layerOrder:2,path:'',color:'#bc4b43'}},
 {id:'TMP-HEIAN-WHITE',name:'平安 · 白旗飘扬',era:'heian',instance:'M-01-003',kind:'flag',temporary:true,defaults:{enabled:true,type:'flag',asset:'code:flag-white',speed:1,duration:3300,delay:650,interval:0,opacity:.95,offsetX:17,offsetY:-46,scale:1,rotation:0,anchor:'pole',layerOrder:2,path:'',color:'#fffdf2'}},
 {id:'TMP-EDO-BOAT',name:'江戸 · 巌流島附近和船',era:'edo',instance:'M-04-001',kind:'boat',temporary:false,defaults:{enabled:true,type:'boat',asset:'map-edo-sail',speed:1,duration:18000,delay:0,interval:1800,opacity:.88,offsetX:0,offsetY:0,scale:1,rotation:0,anchor:'original',layerOrder:0,path:'M0 0 C12 8 38 5 55 12',wake:true,smoke:false}},
 {id:'TMP-BAK-SMOKE',name:'幕末 · 炮台间歇烟雾',era:'bakumatsu',instance:'M-08-002',kind:'smoke',temporary:true,defaults:{enabled:true,type:'smoke',asset:'code:smoke',speed:1,duration:2600,delay:0,interval:8400,opacity:.44,offsetX:17,offsetY:-29,scale:1,rotation:0,anchor:'muzzle',layerOrder:2,path:''}},
 {id:'TMP-BAK-WATER',name:'幕末 · 海面水花与波纹',era:'bakumatsu',instance:'M-08-002',kind:'splash',temporary:true,defaults:{enabled:true,type:'splash',asset:'code:splash',speed:1,duration:3000,delay:1650,interval:8000,opacity:.58,offsetX:73,offsetY:94,scale:1,rotation:0,anchor:'center',layerOrder:1,path:''}},
 {id:'TMP-MEIJI-STEAM',name:'明治 · 蒸汽船与烟雾',era:'meiji',instance:'M-10-001',kind:'boat',temporary:false,defaults:{enabled:true,type:'boat',asset:'map-meiji-steam',speed:1,duration:22000,delay:0,interval:2000,opacity:.9,offsetX:0,offsetY:0,scale:1,rotation:0,anchor:'original',layerOrder:0,path:'M0 0 C24 -3 56 -7 82 -10',wake:true,smoke:true}},
 {id:'TMP-SHOWA-HARBOR',name:'昭和 · 港口船舶环境动画',era:'showa',instance:'M-13-001',kind:'boat',temporary:false,defaults:{enabled:true,type:'boat',asset:'map-showa-steam',speed:1,duration:20000,delay:0,interval:2400,opacity:.86,offsetX:0,offsetY:0,scale:1,rotation:0,anchor:'original',layerOrder:0,path:'M0 0 C22 3 48 -8 72 -5',wake:true,smoke:false}},
 {id:'TMP-SHOWA-RAIL',name:'昭和 · 火车接口预留（未制作）',era:'showa',instance:'TMP-SHOWA-RAIL-ANCHOR',kind:'reserved',temporary:true,available:false,defaults:{enabled:false,type:'train-reserved',asset:null,speed:1,duration:15000,delay:0,interval:4000,opacity:1,offsetX:0,offsetY:0,scale:1,rotation:0,anchor:'original',layerOrder:0,path:'M0 0 C20 0 40 0 60 0',keyframes:[]}}
];

// Reserved independent anchor: no train artwork or route is rendered yet.
window.SCENE_CATALOG.push({id:'TMP-SHOWA-RAIL-ANCHOR',asset:'map-showa-steam',name:'昭和 · 火车预留锚点',era:'showa',section:'map',temporary:true,locked:true,lockReason:'火车素材尚未制作；仅保存独立接口参数。',defaults:{x:675,y:182,scale:1,rotation:0,anchor:'original'},bounds:[-4,-4,8,8]});

for(const motion of window.TEMPORARY_MOTIONS){motion.defaults.loop='repeat';motion.defaults.trigger='era-enter';}
