// Replace these SVG fragments with your artwork. Coordinates share the original
// 1000 × 520 base map; scene decoration and interactive places are independent.
const shape=type=>{
 const roof='<path d="M8 30L40 10 72 30Z" fill="#8b6552"/><rect x="17" y="30" width="46" height="27" fill="#e9d3a5"/><path d="M32 57V39h16v18" fill="#8e9a89"/>',
 windows='<path d="M24 32v8m16-8v8m16-8v8M24 46v8m32-8v8" stroke="#657e7e" stroke-width="5"/>',
 art={
 shrine:roof+'<path d="M3 41h15m-11-6h15M8 36v25m10-25v25" stroke="#b25e4d" stroke-width="3"/>',
 temple:roof+'<path d="M6 30h68M20 25l20-8 20 8M18 57h44" stroke="#556f64" stroke-width="4"/><path d="M26 33v22m28-22v22" stroke="#866e52" stroke-width="3"/>',
 town:roof+'<path d="M0 47l14-10 15 10m25 0 13-10 13 10" fill="#6d8476"/><path d="M0 47h28v15H0Zm54 0h26v15H54Z" fill="#dcc8a3"/>',
 duel:'<ellipse cx="40" cy="53" rx="37" ry="11" fill="#a8b68e"/><path d="M26 20l29 33m-1-33L25 53" stroke="#eee7ce" stroke-width="4"/><path d="M26 39l-9 8m37-8 9 8" stroke="#786d5a" stroke-width="4"/>',
 cannon:'<path d="M4 50h72v13H4Z" fill="#a6aa8b"/><circle cx="32" cy="45" r="9" fill="#87745d"/><path d="M25 38L64 18" stroke="#4c665d" stroke-width="12"/><path d="M15 53h48" stroke="#75694f" stroke-width="5"/>',
 western:'<rect x="12" y="22" width="56" height="39" fill="#d2b38c"/><path d="M5 23L40 7 75 23Z" fill="#65847c"/>'+windows+'<path d="M35 61V46h10v15" fill="#6a837b"/>',
 warehouse:'<rect x="5" y="25" width="70" height="36" fill="#b98468"/><path d="M2 25L40 7 78 25Z" fill="#697c77"/>'+windows,
 tunnel:'<path d="M10 61V35a30 30 0 0 1 60 0v26Z" fill="#c4bba0"/><path d="M25 61V38a15 15 0 0 1 30 0v23Z" fill="#547b79"/><path d="M15 29h50" stroke="#8d9d8e" stroke-width="4"/>',
 market:'<path d="M3 33L40 12l37 21v29H3Z" fill="#c4b18a"/><path d="M0 33L40 8l40 25" fill="none" stroke="#647e77" stroke-width="6"/><path d="M10 43h60" stroke="#b65e44" stroke-width="8"/><path d="M15 48v14m17-14v14m17-14v14m17-14v14" stroke="#ecdfbb" stroke-width="8"/>',
 aquarium:'<rect x="3" y="29" width="74" height="32" rx="12" fill="#8eb4b0"/><path d="M3 29Q40-3 77 29" fill="#b6cec3"/><path d="M25 41q13-13 25 0-12 14-25 0l-8-7v15Z" fill="#eaf0dd"/>',
 bridge:'<path d="M1 50L79 50M20 15v47m40-47v47M20 17Q40 55 60 17M1 42l19-25m40 0 19 25" fill="none" stroke="#607d76" stroke-width="4"/>',
 fleet:'<path d="M2 43h76L65 60H17Z" fill="#887656"/><path d="M39 40V4L68 37Z" fill="#f3e5bd"/><path d="M35 39V10L12 37Z" fill="#b66f57"/><path d="M42 8h17v8H42" fill="#af6552"/>',
 sail:'<path d="M2 43h76L65 60H17Z" fill="#756d50"/><path d="M39 40V4L68 37Z" fill="#f5e8c5"/><path d="M34 39V13L12 37Z" fill="#e2d1aa"/>',
 steam:'<path d="M0 43h80L64 61H18Z" fill="#516d68"/><rect x="22" y="26" width="41" height="17" fill="#e8ddbb"/><rect x="38" y="10" width="10" height="17" fill="#a7654c"/><path d="M44 7q-8-16 10-13t20-9" fill="none" stroke="#b0b5a3" stroke-width="7"/>',
 cargo:'<path d="M0 42h80L66 61H17Z" fill="#587973"/><path d="M20 27h16v15H20Zm18 0h16v15H38Zm18 0h14v15H56Z" fill="#b77d58"/><rect x="5" y="19" width="16" height="23" fill="#e0dcc5"/>',
 tree:'<path d="M40 32v30" stroke="#8c8165" stroke-width="5"/><path d="M8 42l32-38 32 38Z" fill="#7e9b83"/>'};return art[type]||art.town;
};
const placeArt={dannoura:'fleet',akama:'shrine',ganryu:'duel','ganryu-memory':'duel',chofu:'town',kozanji:'temple',maeda:'cannon',battery:'cannon',shunpanro:'temple',consulate:'western',customs:'warehouse',tunnel:'tunnel',market:'market',aquarium:'aquarium',bridge:'bridge',museum:'western'};
const stamp=(type,x,y,s=1)=>`<g transform="translate(${x-40*s} ${y-60*s}) scale(${s})">${shape(type)}</g>`;
const row=(type,points,s=.6)=>points.map(([x,y])=>stamp(type,x,y,s)).join('');
const sceneArt={
heian:row('fleet',[[350,340],[440,365],[520,310],[610,320],[740,255]],.9)+row('tree',[[210,210],[270,196],[825,108]],.65)+row('town',[[370,215],[420,196]],.55),
edo:row('sail',[[390,346],[530,320],[670,280]],1.1)+row('town',[[625,159],[677,135],[735,108],[845,83],[380,215],[430,203]],.65)+row('tree',[[210,215],[250,200]],.7),
bakumatsu:row('steam',[[410,335],[515,315],[620,285]],1)+row('cannon',[[515,220],[620,184],[757,145]],.7)+row('town',[[620,151],[670,122],[836,92]],.6),
meiji:'<path d="M10 273Q225 187 440 181T900 78" stroke="#8d9781" stroke-width="7" fill="none"/><path d="M10 273Q225 187 440 181T900 78" stroke="#e4ddc3" stroke-width="3" stroke-dasharray="2 7" fill="none"/>'+row('steam',[[380,333],[600,300]],1.25)+row('warehouse',[[568,385],[630,372],[690,367],[837,335]],.75)+row('western',[[345,233],[400,207],[700,146]],.65),
showa:'<path d="M675 182L798 347" stroke="#75928a" stroke-width="13" stroke-dasharray="6 7" opacity=".65"/>'+row('tunnel',[[795,353]],.8)+row('warehouse',[[570,380],[630,371],[840,335]],.7)+row('western',[[330,238],[390,210],[495,194],[850,84]],.7)+row('steam',[[400,330]],1),
modern:'<g fill="none" stroke="#688780"><path d="M690 177L833 323" stroke-width="10"/><path d="M717 202v-85m85 174v-85M717 122q42 148 85 89M690 172l27-50m85 89 31 105" stroke-width="4"/></g>'+row('cargo',[[420,327],[580,294]],1.2)+row('western',[[390,207],[515,182],[615,163],[860,82],[635,373],[850,335]],.7)+row('market',[[570,391]],.6)
};
