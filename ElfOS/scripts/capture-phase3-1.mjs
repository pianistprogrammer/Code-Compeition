import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts/phase3-1',{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({locale:'en-US',viewport:{width:1440,height:900},reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const base=process.env.TEST_URL||'http://127.0.0.1:5173';
for(const [name,width,height] of [['desktop',1920,1080],['laptop',1440,900],['mobile',390,844]]){
 await page.setViewportSize({width,height});
 for(const view of ['overview','control','headquarters','intelligence','history']){
  await page.goto(base+'/#'+view);
  await page.getByRole('heading',{level:1}).waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:'artifacts/phase3-1/'+name+'-'+view+'.png',fullPage:true});
  await page.screenshot({path:'artifacts/phase3-1/'+name+'-'+view+'-viewport.png',fullPage:false});
 }
}
await page.setViewportSize({width:1440,height:900});
await page.goto(base+'/#intelligence');await page.getByRole('button',{name:'Preview fleet plan',exact:true}).click();
await page.getByRole('button',{name:'Apply coordinated plan',exact:true}).waitFor();
await page.locator('.global-optimizer').screenshot({path:'artifacts/phase3-1/fleet-plan.png'});
await page.goto(base+'/#control');await page.getByRole('button',{name:'+ Create mission',exact:true}).click();
await page.getByRole('dialog').screenshot({path:'artifacts/phase3-1/mission-planner.png'});
await page.getByRole('button',{name:'Close dialog'}).click();
await page.goto(base+'/#control');
for(const [label,file] of [
 ['Inspect road North Pole — Pinewatch','map-road-focus.png'],
 ['Inspect threat on Pinewatch — Frostbridge','map-threat-selection.png'],
 ['Inspect Gingerbread Grove','map-landmark-selection.png']]) {
 const target=page.getByRole('button',{name:label,exact:true});await target.focus();await page.keyboard.press('Enter');
 await page.locator('.control-map-panel .bounded-atlas').screenshot({path:'artifacts/phase3-1/'+file});
 await page.getByRole('button',{name:'Close map inspection'}).click();
}
for(let i=0;i<6;i++)await page.getByRole('button',{name:'Zoom in',exact:true}).click();
const svg=page.locator('.control-map-panel .world-svg');await svg.scrollIntoViewIfNeeded();const box=await svg.boundingBox();
await page.mouse.move(box.x+box.width*.95,box.y+box.height*.85);await page.mouse.down();await page.mouse.move(0,0,{steps:8});await page.mouse.up();
await page.locator('.control-map-panel .bounded-atlas').screenshot({path:'artifacts/phase3-1/map-bounded-zoom.png'});
await page.getByRole('button',{name:'Reset map view'}).click();
await page.evaluate(()=>window.scrollTo(0,0));
await page.screenshot({path:'artifacts/phase3-1/laptop-control-viewport.png',fullPage:false});
console.log(JSON.stringify({errors}));
await browser.close();
