/** Verify the existing portfolio's MerchantIQ integration against a running static build. */
import {chromium,expect} from '../frontend/node_modules/@playwright/test/index.mjs';
import fs from 'node:fs/promises';
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:4173';
const output=process.env.PORTFOLIO_EVIDENCE_DIR||'data/phase2.2';await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch();const errors=[];const results=[];
try{
 for(const width of [1440,390,320]) for(const zh of [false,true]){
  const context=await browser.newContext({viewport:{width,height:width===1440?1000:844},reducedMotion:'reduce'});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const home=zh?'/zh/':'/';await page.goto(base+home);await page.waitForLoadState('networkidle');
  const card=page.locator('#merchantiq');await card.scrollIntoViewIfNeeded();await expect(card).toContainText('Merchant Intelligence & Analytics');
  await expect(card).toContainText(zh?'獨立專案':'Independent project');await expect(card).toContainText(zh?'持續開發中':'In active development');
  await expect(card.locator('a[href="https://merchantiq-two.vercel.app"]')).toHaveCount(1);
  await expect(card.locator('img')).toHaveJSProperty('naturalWidth',1440);
  await expect(card.locator('a[href="https://github.com/M1n9yu2002/MerchantIQ"]')).toBeVisible();
  await expect(card.locator('a[href*="localhost"],a[href*="127.0.0.1"]')).toHaveCount(0);
  if(width!==320)await card.screenshot({path:`${output}/portfolio-card-${zh?'zh':'en'}-${width}.png`,animations:'disabled'});
  await card.getByRole('link',{name:zh?'查看專案: MerchantIQ':'View project: MerchantIQ',exact:true}).click();
  await page.waitForLoadState('networkidle');await expect(page.getByRole('heading',{name:'MerchantIQ',exact:true})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang',zh?'zh-Hant':'en');
  await expect(page.locator('#development')).toContainText('Phase 2.1');
  await expect(page.locator('#development')).toContainText('Phase 2.2');
  await expect(page.locator('#development')).toContainText(zh?'進行中':'In progress');
  await expect(page.locator('main a[href="https://merchantiq-two.vercel.app"]')).toHaveCount(2);
  await expect(page.locator('#development')).toContainText(zh?'Phase 3 — 商業智慧與決策支援':'Phase 3 — Business Intelligence & Decision Support');
  await expect(page.locator('#engineering')).toContainText('BRL 13,494,400.74');
  await expect(page.locator('main a[href*="localhost"],main a[href*="127.0.0.1"]')).toHaveCount(0);
  expect(await page.locator('.merchantiq-gallery img').evaluateAll(es=>es.every(e=>e.complete&&e.naturalWidth>0))).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.locator('h1').evaluate(e=>e.getBoundingClientRect().right<=innerWidth)).toBe(true);
  if(width!==320)await page.screenshot({path:`${output}/portfolio-detail-${zh?'zh':'en'}-${width}.png`,fullPage:true,animations:'disabled'});
  const links=await page.locator('a[href]').evaluateAll(es=>es.map(e=>e.getAttribute('href')).filter(Boolean));
  for(const href of new Set(links)){
   const url=new URL(href,page.url());if(url.origin!==new URL(base).origin)continue;
   const response=await page.request.get(url.href);expect(response.status(),href).toBe(200);
   if(url.pathname===new URL(page.url()).pathname&&url.hash){expect(await page.locator(url.hash).count(),href).toBeGreaterThan(0)}
  }
  const language=page.locator('a.language-switch');const expected=zh?'/merchantiq.html':'/zh/merchantiq.html';
  expect(new URL(await language.getAttribute('href'),page.url()).pathname).toBe(expected);
  await language.click();await expect(page.locator('html')).toHaveAttribute('lang',zh?'en':'zh-Hant');
  results.push({locale:zh?'zh-TW':'en',width,status:'passed'});await context.close();
 }
 expect(errors).toEqual([]);
 await fs.writeFile(`${output}/portfolio-checks.json`,JSON.stringify({base,checks:results,unexpectedErrors:errors},null,2)+'\n');
 console.log(JSON.stringify({checks:results,unexpectedErrors:errors},null,2));
}finally{await browser.close()}
