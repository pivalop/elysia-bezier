// Remove parts hidden behind a nearer lock of hair or another opaque shape.
// Intersections are located on an adaptive polyline, then the original cubic is
// restricted by de Casteljau subdivision, so no polyline is used in the output.
const {all}=require('./engine')
const mix=([x,y],[u,v],t)=>[x+(u-x)*t,y+(v-y)*t]
const dist=([a,b],[c,d])=>Math.hypot(a-c,b-d)
const point=(P,t)=>{
 if(P.length==2)return mix(P[0],P[1],t)
 const [a,b,c,d]=P,u=1-t
 return [0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i])
}
function split(P,t){
 const [a,b,c,d]=P
 if(P.length==2){const m=mix(a,b,t);return [[a,m],[m,b]]}
 const ab=mix(a,b,t),bc=mix(b,c,t),cd=mix(c,d,t)
 const l=mix(ab,bc,t),r=mix(bc,cd,t),m=mix(l,r,t)
 return [[a,ab,l,m],[m,r,cd,d]]
}
function sub(P,a,b){
 return split(split(P,b)[0],a/b)[1]
}
function flat(P,array){
 if(P.length===2 || (dist(P[1],mix(P[0],P[3],1/3))<.025 && dist(P[2],mix(P[0],P[3],2/3))<.025)){array.push(P.at(-1));return}
 const [l,r]=split(P,.5)
 flat(l,array);flat(r,array)
}
function mask({sections,f}){
 if(['none','cheek','shadow','lash','highlight','w','glint'].includes(f))return
 const pts=sections.map(({start,segments})=>{const a=[start];segments.forEach(s=>flat(s,a));return a})
 const xs=pts.flat().map(p=>p[0]),ys=pts.flat().map(p=>p[1])
 const lo=Math.min(...xs),hi=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
 const lines=new Map()
 for(const list of pts){
  for(let i=0,j=list.length-1;i<list.length;j=i++){
   const [x,y]=list[j],[u,v]=list[i]
   if(y===v)continue
   for(let a=Math.floor(Math.min(y,v));a<=Math.floor(Math.max(y,v));a++){
    if(!lines.has(a))lines.set(a,[])
    lines.get(a).push([x,y,u,v])
   }
  }
 }
 return (x,y)=>{
  if(x<lo||x>hi||y<top||y>bottom)return false
  let n=0
  for(const [u,v,i,j] of lines.get(Math.floor(y))||[])
   if((v>y)!=(j>y)&& x < u+(y-v)*(i-u)/(j-v))n+=j>v?1:-1
  return n!==0
 }
}
const masks=all.map(mask)
const round=x=>Number(x.toFixed(6))
const toXY=([x,y])=>[round(1+x/100),round(15-y/100)]
const pathLen=P=>P.slice(1).reduce((s,p,i)=>s+dist(p,P[i]),0)
const data=[]
for(const [index,o] of all.entries()){
 const {group,c,w,f}=o
 if(!w && !['pink','amber','w'].includes(f))continue
 const above=masks.slice(index+1).filter(Boolean)
 const visible=([x,y])=>y<=1500 && !above.some(fn=>fn(x,y))
 for(const {segments} of o.sections)for(const P of segments){
  const cuts=[],N=Math.max(16,Math.ceil(pathLen(P)*2))
  let last=visible(P[0])
  if(last)cuts.push(0)
  for(let j=1;j<=N;j++){
   const now=visible(point(P,j/N))
   if(now!==last){
    let a=(j-1)/N,b=j/N
    for(let k=0;k<22;k++){let t=(a+b)/2;if(visible(point(P,t))===last)a=t;else b=t}
    cuts.push((a+b)/2)
   }
   last=now
  }
  if(last)cuts.push(1)
  for(let j=0;j<cuts.length;j+=2){
   const raw=sub(P,cuts[j],cuts[j+1])
   if(pathLen(raw)<1.1)continue
   const q=raw.map(toXY)
   const points=q.length==2?[q[0],q[0],q[1],q[1]]:q
   data.push({group,points,part:index,start:P[0].join(','),line:q.length===2,pen:c,weight:w})
  }
 }
}
const focus=['653,117','541,707','671,1064','931,990']
for(const [k,key] of focus.entries()){
 const j=data.findIndex(d=>d.start===key&&d.points[0].join(',')===toXY(key.split(',').map(Number)).join(','))
 if(j<0)throw Error('No curve '+key)
 data.splice(k,0,...data.splice(j,1))
}
data.forEach((d,i)=>d.id=i+1)
if(require.main===module){
 console.log(data.length)
 console.log(data.slice(0,4))
 const fs=require('fs')
 const paths=data.map(({points,pen,weight})=>{
  const coords=points.map(([x,y])=>[100*x,1500-y*100])
  return '<path d="M'+coords[0]+' C'+coords.slice(1).flat().join(' ')+'" stroke="'+(pen==='w'||pen==='glint'||pen==='highlight'?'#b2afc0':'#28202c')+'" fill="none" stroke-width="'+Math.max(2,weight*.75)+'"/>'
 })
 fs.writeFileSync('wire.svg',require('./engine').svg(1800,1500,paths.join('')))
}
module.exports={data,point,round}
