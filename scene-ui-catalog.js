/* Stable UI instances: offsets are relative to the responsive authored layout. */
(()=>{'use strict';
const rows=[
 ['01','展区大标题','.heading h1','标题'],
 ['02','导入文字','.heading .intro','导入'],
 ['03','顶部辅助题字','.heading .eyebrow','标题'],
 ['04','问题 · 渡る','[data-question="cross"]','问题选择'],
 ['05','问题 · 残る','[data-question="remain"]','问题选择'],
 ['06','主题说明入口','#open-theme','主题探索'],
 ['07','返回问题选择','#reset','主题探索'],
 ['08','返回第一展区','#brand','底部导航'],
 ['09','语言选择','#collage-language','底部导航'],
 ['10','拼贴操作提示','.poster-footer > p','拼贴注记'],
 ['11','概念表现注记','.poster-footer > span','拼贴注记'],
 ['12','阅读面板标题','#element-copy','阅读面板'],
 ['13','阅读面板地图入口','#element-map','阅读面板'],
 ['14','拼贴年份','#paper > text','图形注记','svg'],
 ['15','局部斜线纹理','#paper > path[fill="url(#hatch)"]','图形注记','svg'],
 ['16','局部点阵纹理','#paper > path[fill="url(#dots)"]','图形注记','svg']
];
window.SCENE_CATALOG=window.SCENE_CATALOG||[];
for(const [code,name,selector,usage,space='html'] of rows){const id='UI-C-'+code+'-001';if(SCENE_CATALOG.some(d=>d.id===id))continue;SCENE_CATALOG.push({id,asset:'collage-ui-layout',name,selector,usage,ui:true,space,section:'collage',era:'common',defaults:{x:0,y:0,scale:1,rotation:0,anchor:'top-left',opacity:1,visible:true},bounds:[0,0,0,0]})}
if(window.ART_CATALOG&&!ART_CATALOG.some(a=>a.key==='collage-ui-layout'))ART_CATALOG.push({key:'collage-ui-layout',id:'UI-C',name:'第二展区 · 文字与 UI',section:'collage',eras:['平安','江戸','幕末','明治','昭和','現代'],themes:['渡る','残る'],layoutOnly:true,location:'第二展区标题、双问题、探索入口、阅读面板与图形注记；在下方展开选择单个实例。'});
})();
