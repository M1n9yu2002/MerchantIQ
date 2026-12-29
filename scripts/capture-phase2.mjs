/** Capture only Phase 2 artefacts. Original docs/screenshots/{desktop,mobile} are preserved. */
import {chromium,expect} from '../frontend/node_modules/@playwright/test/index.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const root=path.join(project,'docs/screenshots/phase2');
const baseURL=process.env.PREVIEW_URL||'http://127.0.0.1:5173';
const browser=await chromium.launch();
const manifest={capturedAt:new Date().toISOString(),baseURL,browser:browser.version(),baselineCommit:'41e2426',branch:'phase2/product-design-ux',note:'Real local production data. Failure screenshots simulate HTTP 503 only. No transaction data is generated or replaced. Element captures supplement full-page captures.',captures:[]};
try{
 for(const theme of ['light','dark']){
  for(const [device,viewport] of [['desktop',{width:1440,height:1000}],['mobile',{width:390,height:844}]]){
   const context=await browser.newContext({viewport,deviceScaleFactor:1,locale:'en-GB',timezoneId:'Asia/Taipei',isMobile:device==='mobile',hasTouch:device==='mobile'});
   await context.addInitScript(theme=>{localStorage.setItem('mip-appearance',JSON.stringify(theme));localStorage.setItem('mip-sidebar-collapsed','false')},theme);
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const settle=async({error=false}={})=>{await page.waitForLoadState('networkidle');await expect(page.locator('.data-state[role="status"]')).toHaveCount(0);if(!error)await expect(page.getByRole('alert')).toHaveCount(0);await page.evaluate(()=>document.fonts.ready)};
   const go=async(view,heading,scope={})=>{await page.goto(baseURL+'/?'+new URLSearchParams({view,...scope}));await expect(page.getByRole('heading',{name:heading,exact:true}).first()).toBeVisible();await settle()};
   const save=async(file,label,locator=null,options={})=>{
    await settle(options);const relative=`${theme}/${device}/${file}.png`,dest=path.join(root,relative);await fs.mkdir(path.dirname(dest),{recursive:true});
    if(locator)await locator.screenshot({path:dest,animations:'disabled'});else await page.screenshot({path:dest,fullPage:true,animations:'disabled'});
    const bytes=await fs.readFile(dest);manifest.captures.push({file:relative,label,theme,viewport,url:page.url(),fullPage:!locator,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),...options});console.log(relative);
   };
   const august={start:'2018-08-01',end:'2018-08-31'};
   await go('overview','Executive overview');await expect(page.locator('.kpis')).toBeVisible();await save('01-overview','Overview · full source history');
   if(device==='desktop'){
    const sidebar=page.getByRole('complementary',{name:'Workspace sidebar'});await save('11-sidebar-expanded','Expanded glass sidebar',sidebar);
    await page.getByRole('button',{name:'Collapse sidebar',exact:true}).click();await expect(sidebar).toHaveCSS('width','68px');await save('12-sidebar-collapsed','Collapsed sidebar and resized workspace');await save('13-sidebar-collapsed-detail','Collapsed glass sidebar',sidebar);
    await page.getByRole('button',{name:'Expand sidebar',exact:true}).click();await expect(sidebar).toHaveCSS('width','240px');
   }else{
    await page.getByRole('button',{name:'Open navigation',exact:true}).click();await expect(page.getByRole('dialog',{name:'Navigation menu'})).toBeVisible();await save('11-navigation-drawer','Mobile off-canvas glass navigation');await page.keyboard.press('Escape');
   }
   await go('merchants','Merchant performance',august);await expect(page.locator('.merchant-link').first()).toBeVisible();await save('02-merchants','Merchant performance · August 2018');
   await page.locator('.merchant-link').first().click();await expect(page.getByRole('heading',{name:'Order drill-down',exact:true})).toBeVisible();await settle();await expect(page.locator('.order-link').first()).toBeVisible();await save('07-merchant-detail','Dedicated merchant detail, period growth and original order history');
   // Verify the copy action without displaying or persisting any credentials.
   await context.grantPermissions(['clipboard-read','clipboard-write']);const merchantID=await page.locator('main>.copy-id code').textContent();await page.getByRole('button',{name:'Copy merchant identifier',exact:true}).click();expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(merchantID);
   await page.locator('.order-link').first().click();const drawer=page.getByRole('dialog',{name:'Order detail'});await expect(drawer).toBeVisible();await expect(drawer.getByRole('heading',{name:'Order item breakdown',exact:true})).toBeVisible();await save('08-order-drawer','Full-basket order detail drawer');await save('14-order-drawer-detail','Order drawer element detail',drawer);await drawer.evaluate(el=>{el.scrollTop=el.scrollHeight});await save('16-order-items-drawer','Order drawer scrolled to original item breakdown',drawer);await page.keyboard.press('Escape');
   await go('cohorts','Customer cohorts & repeat purchase');await expect(page.locator('.cohort tbody tr').first()).toBeVisible();await save('03-customers','Customer cohorts, repeat purchase and retention heatmap');
   await go('fulfilment','Fulfilment & customer experience');await save('04-fulfilment','Fulfilment denominators and status/review distributions');
   await go('risk','Merchant risk signals',august);await page.getByText('Rule definitions',{exact:true}).click();await page.getByText('Inspect evidence',{exact:true}).first().click();await save('05-risk-signals','Monitoring summary, queue, expanded evidence and illustrative rules');
   await go('quality','Data quality monitoring');await page.getByText('Hash & missing values',{exact:true}).first().click();await save('06-data-quality','Global quality gates, source warnings, failed attempts and source evidence');
   await go('overview','Executive overview');
   if(device==='mobile')await page.getByRole('button',{name:'Filters',exact:true}).click();
   await page.getByLabel('Merchant state',{exact:true}).selectOption('SP');await page.getByLabel('Order status',{exact:true}).selectOption('delivered');await page.getByLabel('Purchase / cohort start').fill(august.start);await page.getByLabel('End (inclusive)').fill(august.end);
   let response=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/overview'&&r.url().includes('state=SP')&&r.url().includes('status=delivered'));await page.getByRole('button',{name:'Apply filters',exact:true}).click();await response;await expect(page.locator('.kpis')).toBeVisible();await save('09-filters-applied','Applied filters · August 2018 / SP / delivered');
   await page.getByLabel('End (inclusive)').fill('2020-01-31');await page.getByLabel('Purchase / cohort start').fill('2020-01-01');response=page.waitForResponse(r=>r.url().includes('/api/overview?')&&r.url().includes('2020-01-01'));await page.getByRole('button',{name:'Apply filters',exact:true}).click();await response;await expect(page.getByText('No records match these filters.',{exact:true})).toBeVisible();await save('10-empty-state','Empty historical date scope · January 2020');
   await go('overview','Executive overview');if(device==='mobile')await page.getByRole('button',{name:'Filters',exact:true}).click();await page.route('**/api/overview?**',route=>route.fulfill({status:503,body:'Simulated service unavailable for screenshot verification'}));await page.getByLabel('Order status',{exact:true}).selectOption('delivered');await page.getByRole('button',{name:'Apply filters',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Unable to load data');await save('15-error-state','Service-error state with retry; simulated HTTP 503',null,{error:true,simulatedFailure:true});await page.unroute('**/api/overview?**');
   if(errors.length)throw new Error(JSON.stringify(errors));await context.close();
  }
  for(const [device,viewport] of [['laptop',{width:1280,height:800}],['tablet',{width:768,height:1024}]]){
   const context=await browser.newContext({viewport,deviceScaleFactor:1,locale:'en-GB'});await context.addInitScript(theme=>localStorage.setItem('mip-appearance',JSON.stringify(theme)),theme);const page=await context.newPage();await page.goto(baseURL+'/');await expect(page.locator('.kpis')).toBeVisible();await page.waitForLoadState('networkidle');const relative=`${theme}/${device}/01-overview.png`,dest=path.join(root,relative);await fs.mkdir(path.dirname(dest),{recursive:true});await page.screenshot({path:dest,fullPage:true,animations:'disabled'});const bytes=await fs.readFile(dest);manifest.captures.push({file:relative,label:`${device} responsive overview`,theme,viewport,url:page.url(),fullPage:true,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});console.log(relative);await context.close();
  }
 }
 await fs.writeFile(path.join(root,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 const suffixes=[...new Set(manifest.captures.filter(c=>['desktop','mobile'].includes(c.file.split('/')[1])).map(c=>c.file.split('/')[2]))].sort();
 let md='# Phase 2 screenshots\n\nPlaywright captures of the running local production app. Original MVP captures remain in the parent directory for before-and-after comparison.\n\nDesktop: **1440 × 1000**; mobile: **390 × 844**. Additional overview captures verify **1280 × 800** laptop and **768 × 1024** tablet layouts. Full-page images expand beyond viewport height. Sidebar/drawer detail images are element captures.\n\n';
 for(const theme of ['light','dark']){md+=`## ${theme[0].toUpperCase()+theme.slice(1)} appearance\n\n| Area / state | Desktop | Mobile |\n|---|---|---|\n`;for(const suffix of suffixes){const desktop=manifest.captures.find(c=>c.file===`${theme}/desktop/${suffix}`),mobile=manifest.captures.find(c=>c.file===`${theme}/mobile/${suffix}`);md+=`| ${(desktop??mobile).label} | ${desktop?`[PNG](${desktop.file})`:'—'} | ${mobile?`[PNG](${mobile.file})`:'—'} |\n`;}md+=`\n[Laptop overview](${theme}/laptop/01-overview.png) · [Tablet overview](${theme}/tablet/01-overview.png)\n\n`;}
 md+=`**${manifest.captures.length} screenshots**. [Capture manifest](manifest.json) records exact URLs, dimensions, hashes, theme and capture context. Error screenshots deliberately simulate HTTP 503 only; no transaction data or KPI responses are fabricated. Merchant-copy actions were verified while capturing.\n`;
 await fs.writeFile(path.join(root,'README.md'),md);console.log(`Verified ${manifest.captures.length} captures.`);
}finally{await browser.close()}
