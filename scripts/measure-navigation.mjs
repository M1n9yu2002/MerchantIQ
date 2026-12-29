/** Local frame sample; compare the same interactions and real pages, not a device guarantee. */
import {chromium,expect} from '../frontend/node_modules/@playwright/test/index.mjs';
import fs from 'node:fs/promises';
const stage=process.argv[2];if(!['before','after'].includes(stage))throw Error('Use before or after');
const base=process.env.PREVIEW_URL||'http://127.0.0.1:5173';const browser=await chromium.launch();const results=[];
try{for(const view of ['overview','merchants'])for(const reduced of [false,true]){
 const c=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:reduced?'reduce':'no-preference'});
 await c.addInitScript(()=>{localStorage.setItem('mip-appearance','"light"');localStorage.setItem('mip-sidebar-collapsed','false');localStorage.setItem('mqi-locale','en-GB')});
 const p=await c.newPage();await p.goto(base+`/?view=${view}&start=2018-08-01&end=2018-08-31`);await p.waitForLoadState('networkidle');await expect(p.locator(view==='overview'?'.kpis':'.ranking-table')).toBeVisible();
 let requests=0;p.on('request',r=>{if(r.url().includes('/api/'))requests++});
 const sample=await p.evaluate(async()=>{
  const aside=document.querySelector('.sidebar'),workspace=document.querySelector('.workspace'),button=document.querySelector('.collapse-control');
  const analytical=document.querySelector('.trend-chart')||document.querySelector('.ranking-table');
  const frames=[],handlers=[],responseFrames=[],widths=[];let previous=0,resizeNotifications=0,maximumOverflow=0,analyticalTransforms=0,started=0;
  const observer=new ResizeObserver(()=>resizeNotifications++);if(analytical)observer.observe(analytical);
  for(let i=0;i<120;i++){
   if(i%30===0){started=performance.now();button.click();handlers.push(performance.now()-started);}
   const t=await new Promise(requestAnimationFrame);
   if(previous)frames.push(t-previous);previous=t;
   if(i%30===0)responseFrames.push(performance.now()-started);
   const width=aside.getBoundingClientRect().width;const x=workspace.getBoundingClientRect().x;widths.push({width,workspaceX:x});
   maximumOverflow=Math.max(maximumOverflow,document.documentElement.scrollWidth-innerWidth);
   if(analytical&&getComputedStyle(analytical).transform!=='none')analyticalTransforms++;
  }
  observer.disconnect();const sorted=[...frames].sort((a,b)=>a-b);
  return {frames:frames.length,medianMs:sorted[Math.floor(sorted.length*.5)],p95Ms:sorted[Math.floor(sorted.length*.95)],over50ms:frames.filter(x=>x>50).length,handlersMs:handlers,responseFrameMs:responseFrames,resizeNotifications,maximumOverflow,analyticalTransforms,widthBounds:{minimum:Math.min(...widths.map(r=>r.width)),maximum:Math.max(...widths.map(r=>r.width))},maximumWorkspaceOffsetError:Math.max(...widths.map(r=>Math.abs(r.workspaceX-r.width-32)))};
 });
 results.push({view,reducedMotion:reduced,...sample,analyticalRequestsDuringToggle:requests});await c.close();
}
 await fs.writeFile(`${process.env.PERFORMANCE_ROOT || "docs/screenshots/motion-navigation"}/performance-${stage}.json`,JSON.stringify({stage,base,browser:browser.version(),samples:results},null,2)+'\n');console.log(JSON.stringify(results,null,2));
}finally{await browser.close()}
