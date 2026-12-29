/** Record identical resting navigation states before/after the Motion refinement. */
import {chromium,expect} from '../frontend/node_modules/@playwright/test/index.mjs';
import fs from 'node:fs/promises';import {createHash} from 'node:crypto';
const stage=process.argv[2];if(!['before','after'].includes(stage))throw Error('Use before or after');
const root=`docs/screenshots/motion-navigation/${stage}`;await fs.mkdir(root,{recursive:true});
const base=process.env.PREVIEW_URL||'http://127.0.0.1:5173';const browser=await chromium.launch();
const cases=[
 ['desktop-en-light',1440,1000,'en-GB','light',false],['collapsed-en-light',1440,1000,'en-GB','light',true],
 ['desktop-zh-dark',1440,1000,'zh-TW','dark',false],['collapsed-zh-dark',1440,1000,'zh-TW','dark',true],
 ['laptop-en-light',1280,800,'en-GB','light',false],['tablet-zh-dark',768,1024,'zh-TW','dark',false],
 ['mobile-en-light',390,844,'en-GB','light',false],['mobile-zh-dark',390,844,'zh-TW','dark',false],
 ['language-en-light',1440,1000,'en-GB','light',false,'language'],['appearance-zh-dark',390,844,'zh-TW','dark',false,'appearance']
];const captures=[];
try{for(const [name,width,height,locale,theme,collapsed,menu] of cases){
 const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale,timezoneId:'Asia/Taipei'});
 await c.addInitScript(({locale,theme,collapsed})=>{localStorage.setItem('mqi-locale',locale);localStorage.setItem('mip-appearance',JSON.stringify(theme));localStorage.setItem('mip-sidebar-collapsed',JSON.stringify(collapsed));},{locale,theme,collapsed});
 const p=await c.newPage();await p.goto(base+'/?start=2018-08-01&end=2018-08-31');await p.waitForLoadState('networkidle');await expect(p.locator('.kpis')).toBeVisible();
 if(width<=960)await p.getByRole('button',{name:locale==='zh-TW'?'開啟導覽':'Open navigation',exact:true}).click();
 if(menu)await p.getByRole('button',{name:menu==='language'?(locale==='zh-TW'?'語言':'Language'):(locale==='zh-TW'?'外觀':'Appearance'),exact:true}).last().click();
 await p.mouse.move(width-5,height-5);await p.waitForTimeout(700);
 const geometry=await p.evaluate(()=>{
  const selectors=['.sidebar','.mobile-topbar','.mobile-nav-drawer','.workspace','#main-content','.kpis'];
  const scope=document.querySelector('.mobile-nav-drawer')||document.querySelector('.sidebar');
  const nodes=[...selectors.flatMap(s=>[...document.querySelectorAll(s)].map((e,i)=>({key:s+':'+i,e}))),...[...scope.querySelectorAll('.brand-row,.app-mark,.brand-text,.sidebar-section-label,nav>button,nav>a,.preference-control>button,.collapse-control,.preference-menu')].map((e,i)=>({key:'navigation:'+i,e}))];
  return nodes.map(({key,e})=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {key,tag:e.tagName,text:e.getAttribute('aria-label')||'',rect:{x:r.x,y:r.y,width:r.width,height:r.height},style:Object.fromEntries(['display','position','padding','gap','fontSize','fontWeight','letterSpacing','color','backgroundColor','borderRadius','borderColor','backdropFilter','boxShadow'].map(k=>[k,s[k]]))}});
 });
 const file=name+'.png';await p.screenshot({path:root+'/'+file,animations:'disabled'});const bytes=await fs.readFile(root+'/'+file);
 captures.push({name,file,viewport:{width,height},locale,theme,collapsed,menu:menu||null,sha256:createHash('sha256').update(bytes).digest('hex'),geometry});await c.close();console.log(stage,name);
}await fs.writeFile(`${root}/manifest.json`,JSON.stringify({stage,base,capturedAt:new Date().toISOString(),captures},null,2)+'\n');}finally{await browser.close()}
