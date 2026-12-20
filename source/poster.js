const fs=require('fs')
const {picture,svg}=require('./engine')
const {data,round}=require('./curves')
const times="'Times New Roman',Times,'Noto Serif',serif"
const han="'SimSun','Songti SC','Noto Serif SC',serif"
const text=(x,y,size,msg,col,attr='',font=times)=>'<text x="'+x+'" y="'+y+'" font-family="'+font+'" font-size="'+size+'" fill="'+col+'" '+attr+'>'+msg+'</text>'
const line=(x,y,a,b,c,w)=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
const i=s=>'<tspan font-style="italic">'+s+'</tspan>'
const sub=(s,n=27)=>'<tspan dy="10" font-size="'+n+'">'+s+'</tspan><tspan dy="-10">&#8202;</tspan>'
const sup=(s,n=27)=>'<tspan dy="-17" font-size="'+n+'">'+s+'</tspan><tspan dy="17">&#8202;</tspan>'
const P=(j,size=27)=>'<tspan font-weight="bold">P</tspan>'+sub(j,size)
function graph(mono,layer='full'){
 const ink=mono?'#222124':'#41374e'
 const gridColor=mono?'#e8e8ea':'#e6e4eb'
 let grid='',axis='',ticks=''
 for(let j=0;j<=18;j++){
  const x=100+j*100
  if(j>0){
   grid+=line(x,80,x,1580,gridColor,1.8)
   ticks+=line(x,1580,x,1591,ink,2.6)
   ticks+=text(x,1633,37,j,ink,'text-anchor="middle"')
  }
 }
 for(let j=1;j<=15;j++){
  const y=1580-100*j
  grid+=line(100,y,1900,y,gridColor,1.8)
  ticks+=line(88,y,100,y,ink,2.6)
  ticks+=text(69,y+12,37,j,ink,'text-anchor="end"')
 }
 ticks+=text(74,1623,37,'0',ink,'text-anchor="end"')
 axis+=line(100,1592,100,44,ink,3.1)+line(88,1580,1937,1580,ink,3.1)
 axis+='<path d="M100 24 L91 51 L109 51 Z M1957 1580 L1930 1571 L1930 1589 Z" fill="'+ink+'"/>'
 axis+=text(67,44,46,i('y'),ink,'text-anchor="middle"')+text(1963,1563,46,i('x'),ink,'text-anchor="middle"')
 let art='<clipPath id="crop"><rect x="0" y="0" width="2000" height="1580"/></clipPath><g clip-path="url(#crop)"><g transform="translate(200 80)">'+picture(mono)+'</g></g>'
 return '<g id="graph">'+grid+art+'<g opacity="'+(mono?.72:.55)+'" style="mix-blend-mode:multiply">'+grid+'</g>'+ticks+axis+'</g>'
}
function equation(){
 const t=i('t'),u='(1 − '+t+')'
 return i('r')+sub('i',27)+'('+t+') = '+u+sup('3')+P(0)+' + 3'+u+sup('2')+t+P(1)+' + 3'+u+t+sup('2')+P(2)+' + '+t+sup('3')+P(3)
}
function icon(d,x,y,w,h,col){
 const pts=d.points,xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1])
 const a=Math.min(...xx),b=Math.max(...xx),c=Math.min(...yy),f=Math.max(...yy),s=Math.min(w/(b-a),h/(f-c))
 const points=pts.map(([u,v])=>[x+(u-(a+b)/2)*s,y-(v-(c+f)/2)*s])
 return '<polyline fill="none" points="'+points.map(p=>p.join(',')).join(' ')+'" stroke="'+col+'" stroke-width="2.1" stroke-dasharray="6 5" opacity=".58"/>'+
 '<path d="M'+points[0]+' C'+points.slice(1).flat().join(' ')+'" fill="none" stroke="'+col+'" stroke-width="4.7"/>'+points.map(([u,v],j)=>'<circle cx="'+u+'" cy="'+v+'" r="5.6" stroke="'+col+'" fill="'+(j===0||j===3?col:'white')+'" stroke-width="2.7"/>').join('')
}
function formula(mono){
 const ink=mono?'#201e20':'#33283e',accent=mono?'#1f1f1f':'#ac3667',muted=mono?'#454047':'#714361',sep=mono?'#bdbdbd':'#d7c7d5'
 let out=line(98,1678,1906,1678,sep,2)
 out+=text(103,1785,100,i('Elysia'),accent,'',"'Palatino Linotype',Georgia,serif")
 out+=text(407,1774,39,'爱莉希雅',muted,'letter-spacing="6" font-weight="bold"',han)
 out+=line(652,1720,652,1795,sep,2.4)
 out+=text(729,1775,47,equation(),ink,'')
 out+=text(1895,1773,40,'0 ≤ '+i('t')+' ≤ 1',ink,'text-anchor="end"')
 out+=line(98,1836,1906,1836,sep,2)
 for(let j=0;j<4;j++){
  const x=125+j*459,d=data[j],col=mono?ink:['#774b91','#b73470','#984453','#b73470'][j]
  const y=1934
  out+=text(x,y,47,i('r')+sub(j+1,29)+'('+i('t')+')',col)
  out+=text(x+121,y-3,34,["发顶","刘海","脸颊","发梢"][j],col,'letter-spacing="3" font-weight="bold"',han)
  out+=icon(d,x+319,y-15,119,73,col)
  for(let k=0;k<4;k++){
   const [u,v]=d.points[k]
   out+=text(x+1,y+78+k*57,40,i('P')+sub(k,26)+' = ('+u.toFixed(2)+', '+v.toFixed(2)+')',ink)
  }
  if(j>0)out+=line(x-42,1890,x-42,2185,sep,1.6)
 }
 return out
}
function poster(mono){
 return svg(2000,2240,graph(mono)+formula(mono))
}
if(require.main===module){
 fs.writeFileSync('../Elysia.svg',poster(false))
 fs.writeFileSync('../Elysia-ink.svg',poster(true))
}
module.exports={poster,graph,equation,formula}
