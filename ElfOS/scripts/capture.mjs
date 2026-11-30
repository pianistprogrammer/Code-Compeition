import { chromium, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const phase = process.argv[2] || 'after';
const root = `artifacts/${phase}`;
await mkdir(root, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
for (const [width, height] of [[1440,900],[1920,1080],[390,844]]) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  for (const view of ['overview','control','intelligence','history']) {
    await page.goto((process.env.TEST_URL || 'http://127.0.0.1:5173') + '/#' + view);
    await page.locator('main.view-' + view).waitFor();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole('heading', {level:1})).toContainText({overview:'A little wonder.',control:'Sleigh Control.',intelligence:'Follow your North Star.',history:'Every decision leaves a trail.'}[view]);
    await expect(page.locator('main > div')).toHaveCSS('opacity', '1');
    await page.evaluate(()=>{window.scrollTo(0,0); if(document.activeElement instanceof HTMLElement)document.activeElement.blur();});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `${root}/${view}-${width}.png`, fullPage: true });
    if (view === 'control' && width === 1440) {
      expect(errors).toEqual([]);
      for (const [name, action] of [['comparison','Compare recovery routes'],['incident','Simulate an incident']]) {
        await page.getByRole('button',{name: action,exact:true}).click();
        await page.getByRole('dialog').waitFor();
        await page.screenshot({path:`${root}/${name}-${width}.png`,fullPage:true});
        await page.getByRole('button',{name:'Close dialog',exact:true}).click();
      }
    }
  }
  expect(errors).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
}
await browser.close();
console.log(`Captured all four views at three sizes in ${root}`);
