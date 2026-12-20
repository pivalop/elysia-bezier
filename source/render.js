const {chromium}=require('playwright')
const path=require('path')
process.chdir(__dirname)
const chrome=process.env.CHROME_PATH
async function render(){
 const hd=process.argv.includes('hd')
 const browser=await chromium.launch({executablePath:chrome,headless:true})
 try{
 const page=await browser.newPage({viewport:{width:2000,height:2240},deviceScaleFactor:hd?2:1})
 for(const file of ['Elysia','Elysia-ink']){
  await page.goto(require('url').pathToFileURL(path.resolve('../'+file+'.svg')).href)
  await page.evaluate(()=>document.fonts.ready)
  const output=hd?'../'+file+'.png':file+'-proof.png'
  await page.screenshot({path:output})
  console.log('Rendered',output)
  if(!hd)break
 }
 }finally{await browser.close()}
}
render()
