const draw=require('./portrait')
const all=[];
const paint={
 h:'#97325e',d:'#703464',s:'#cc6494',i:'#e8a2bc',f:'#864254',blush:'#d88587',
 cheekline:'#ee9b9e', v:'#654981',g:'#a86a32',b:'#5267a1',r:'#cb517c',w:'#ffffff',p:'#fff6f8',
 e:'#381e48',brow:'#924c6e',lash:'#935472',pink:'#ef76a9',amber:'#ecad4e',glint:'#fff5d7',
 purple:'#6d328f',lips:'#ff8ba1',highlight:'#ffe5f2',shadow:'#ffd6cb',under:'#dedbf2',
 underPink:'#ffcce2',
 metal:['#fff5b3','#ffda79','#fff5ae','#e6a658'],leaf:['#c38642','#ffe187','#fff3b3'],
 wing:['#d4f7ff','#c2cefe','#f2e2ff','#fff8ff'],wing2:['#e5e3ff','#c2edfa','#eadfff','#fff5fb'],
 sapphire:['#3f3380','#35bde8','#5274ba','#342d7c'],crystal:['#fff6ff','#ffa4db','#e8beff'],
 ice:['#ffffff','#bfe6ff','#f9f9ff'],cloth:['#f4efff','#fffaff','#e8ecff','#fcfbff'],gem:['#fff7dd','#ff8ad5','#d950c0','#faa8e3'],
 skin:['#ffe1da','#fffdf9','#fffaf6','#fff5ef'],cheek:['radial','#ffdad8','#ffefec','#fffaf6'],
 iris:['#38295e','#6748a2','#c46be7','#ff9ce2','#ffefef'],pupil:['#361849','#661b89','#e253ac'],
 diamond:['#ffa6d3','#f047bd','#bd89ff'],back:['#f7d7ea','#ffe2ef','#ffeaf0','#f5ebff','#fffafc'],
 light:['#ffb0d4','#ffebf5','#fff9fb'],blushHair:['#ffd1df','#fff2f6','#fffafd','#fff0fa'],
 deep:['#b77cb3','#f29ac9','#ffb6db'],long:['#e4c3fd','#ffadd3','#ffeff4','#f8a4cc','#fff3fb'],
 hair:['#d2a4ea','#ffb6d5','#ffdde9','#ffbdd9','#ffeaf6','#ffbed9','#ffe5ee'],
 hairB:['#ffc1de','#ff93c9','#ffd6ed','#fff0f6'],
 sides:['#ffb4d6','#ffe6f0','#ffbfda','#ffe5f3'],
 fringe:['#fbb4df','#ffc2e3','#ffebf4','#ffd6e3','#fff3f7'],bang:['#fab5dc','#ffcae5','#fff0f3','#ffd8e3','#ffeaf6'],
 bang2:['#ffbbdb','#ffdeee','#ffcae2','#ffeff9','#ffffff']
}
function color(s,mono=false,isFill=false){
 if(s==='none')return s;
 if(mono&&s==='highlight')return '#858585';
 if(mono)return isFill?(['e','pupil','lash','lips','s','pink','amber','diamond'].includes(s)?'#232029':'#fff'):(['w','glint','highlight'].includes(s)?'#fff':'#211e25')
 if(!paint[s])throw Error(s);
 return Array.isArray(paint[s])?'url(#'+s+')':paint[s]
}
const defs='<defs>'+Object.entries(paint).filter(([k,v])=>Array.isArray(v)).map(([k,v])=>{
 const rad=v[0]==='radial', tag=rad?'radialGradient':'linearGradient',grad=rad?'':(['hair','sides','bang','bang2','fringe'].includes(k)?' gradientUnits="userSpaceOnUse" x1="0" y1="96" x2="0" y2="1320"':' x2="0%" y2="100%"')
 if(rad)v=v.slice(1);if(['sides','bang','bang2','fringe'].includes(k))v=paint.hair
 return '<'+tag+' id="'+k+'"'+grad+'>'+v.map((s,i)=>'<stop offset="'+i/(v.length-1)+'" stop-color="'+s+'"/>').join('')+'</'+tag+'>'
}).join('')+'</defs>'
function parse(group,c,w,f,d,m){
 const raw=d.replace(/([LM])/g," $1 ").trim().split(/\s+/);
 const point=()=>{const x=Number(raw.shift()),y=Number(raw.shift());if(!Number.isFinite(x+y))throw Error(group+' '+d);return m?[x*m[0]+y*m[2]+m[4],x*m[1]+y*m[3]+m[5]]:[x,y]};
 const sections=[]
 let start=point(),at=start,segments=[]
 const push=()=>{if(segments.length)sections.push({start,segments});segments=[]};
 while(raw.length){
   if(raw[0]==='M'){raw.shift();push();start=at=point();continue}
   if(raw[0]==='L'){raw.shift();const end=point();segments.push([at,end]);at=end;continue}
   const b=point(),e=point(),end=point();segments.push([at,b,e,end]);at=end
 }
 push()
 all.push({group,c,w,f,sections})
}
draw(parse);
function cmd(seg){return (seg.length===2?'L':'C')+seg.slice(1).flat().join(' ')}
function dOf(o){return o.sections.map(({start,segments})=>'M'+start.join(' ')+segments.map(cmd).join('')).join('')}
function picture(mono=false){return '<g stroke-linecap="round" stroke-linejoin="round">'+all.map((o,i)=>'<path id="p'+i+'" stroke="'+color(o.c,mono)+'" fill="'+color(o.f,mono,true)+'" stroke-width="'+o.w+'" d="'+dOf(o)+'"/>').join('')+'</g>'}
function svg(w,h,body){
return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+defs+'<rect width="100%" height="100%" fill="#fff"/>'+body+'</svg>'
}
if(require.main===module){
 const fs=require('fs')
 fs.writeFileSync('preview.svg',svg(1800,1500,'<g transform="translate(100 0)">'+picture(process.argv.includes('bw'))+'</g>'))
 console.log(all.length,all.flatMap(s=>s.sections.flatMap(a=>a.segments)).length)
}
module.exports={color,defs,all,cmd,dOf,picture,svg}
