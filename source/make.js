// Run node make.js to rebuild the two vector drawings, offline viewer and formula list.
const fs=require('fs'),path=require('path'),assert=require('assert')
process.chdir(__dirname)
const {graph,poster}=require('./poster')
const {point,data,round}=require('./curves')
const {svg}=require('./engine')
const rows=data.map(({id,points,group})=>{
 const coef=[0,1].map(j=>{
  const [a,b,c,d]=points.map(p=>p[j])
  return [-a+3*b-3*c+d,3*a-6*b+3*c,-3*a+3*b,a].map(round)
 })
 for(const t of [0,.1,.25,.5,.75,.9,1]){
  const p=point(points,t);
  for(let j=0;j<2;j++){
   const diff=Math.abs(coef[j].reduce((sum,num)=>sum*t+num,0)-p[j])
   assert(diff<1e-8,'r'+id+' '+diff)
  }
 }
 return {group,p:points,coef}
})
const lines=rows.map(d=>{
 const q=d.p.map(([x,y])=>[round(100+100*x),round(1580-100*y)])
 return 'M'+q[0]+'C'+q.slice(1).flat().join(',')
}).join('')
const body=graph(false)
const bare='<g id="bare" style="display:none">'+body.slice(0,body.indexOf('<clipPath')).replace('id="graph"','id="plane"')+'<path d="'+lines+'" stroke="#35213c" fill="none" stroke-width="3.1" stroke-linecap="round"/>'+body.slice(body.indexOf('</g>',body.indexOf('mix-blend-mode'))+4)+'</g>'
const high='<g id="focus"><polyline id="handles" stroke="#3767a0" stroke-width="3" stroke-dasharray="10 9"/><path id="selback" stroke="#fff" stroke-width="15"/><path id="selpath" stroke="#004d92" stroke-width="9"/><g id="ends"/><circle id="dot" r="12" fill="#fdab19" stroke="#61213d" stroke-width="4"/></g>'
const figure=svg(2000,1650,body+bare+high)
const html=fs.readFileSync('viewer.html','utf8').replace('{{FIGURE}}',figure).replace('{{DATA}}',JSON.stringify(rows))
fs.writeFileSync('../Elysia.html',html)
fs.writeFileSync('../Elysia.svg',poster(false))
fs.writeFileSync('../Elysia-ink.svg',poster(true))
const vm=require('vm')
const lib=html.split('const fmt=')[1].split("el('download').href")[0]
const result=vm.runInNewContext('const fmt='+lib+';info.join("\\r\\n")',{rows,sel:{add(){}},Option:function Option(){}})
fs.writeFileSync('../Elysia.txt','\ufeff'+result)
console.log('Verified cubic expansions for '+data.length+' parametric curves.')
