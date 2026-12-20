const {chromium}=require('playwright')
const fs=require('fs'),path=require('path'),assert=require('assert')
process.chdir(__dirname)
const chrome=process.env.CHROME_PATH
;(async()=>{
 const browser=await chromium.launch({executablePath:chrome,headless:true})
 const errors=[]
 try{
 const page=await browser.newPage({viewport:{width:1320,height:850}})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(require('url').pathToFileURL(path.resolve('../Elysia.html')).href)
 await page.evaluate(()=>document.fonts.ready)
 await page.screenshot({path:'webproof.png',fullPage:true})
 console.log('Initial check',errors)
 assert(!errors.length)
 await page.locator('#next').click()
 assert.equal(await page.locator('#curve').inputValue(),'2')
 await page.locator('#slider').fill('100')
 console.log(await page.locator('#coord').innerText())
 assert.equal(await page.locator('#coord').innerText(),'(8.6600, 3.8000)')
 await page.locator('#mode').click()
 assert(await page.locator('#bare').isVisible())
 await page.evaluate(()=>{const pt=new DOMPoint(910,110).matrixTransform(chart.getScreenCTM());chart.dispatchEvent(new MouseEvent('click',{clientX:pt.x,clientY:pt.y}))})
 console.log('Selected',await page.locator('#curve').inputValue())
 assert.equal(await page.locator('#curve').inputValue(),'0')
 const mismatch=await page.evaluate(()=>{
 const ids=Array.from(document.querySelectorAll('[id]')).map(x=>x.id)
 if(ids.length!==new Set(ids).size)return 'duplicate ID'
 for(let i=0;i<rows.length;i++){
  show(i)
  if(el('eq').textContent.includes('NaN')||el('inset').innerHTML.includes('NaN')||el('inset').innerHTML.includes('Infinity'))return String(i+1)
 }
 return 'none'
 })
 console.log('Invalid curves',mismatch)
 assert.equal(mismatch,'none')
 const dl=await Promise.all([page.waitForEvent('download'),page.locator('#download').click()])
 assert(fs.readFileSync(await dl[0].path()).equals(fs.readFileSync('../Elysia.txt')))
 await page.locator('#mode').click()
 await page.locator('#curve').selectOption('129')
 for(const width of [1024,740,390,320]){
  await page.setViewportSize({width,height:840})
  const ok=await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)
  console.log('layout',width,ok);assert(ok)
  if(width===390)await page.screenshot({path:'mobile.png',fullPage:true})
 }
 assert.deepStrictEqual(errors,[])
 }finally{await browser.close()}
})()
