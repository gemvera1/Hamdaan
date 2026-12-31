/* Browser integration checks for the original voxel-world dashboard. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=path.resolve('docs');
const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(!url.pathname.startsWith('/Hamdaan/'))return res.writeHead(404).end();
 let f=path.resolve(root,'.'+decodeURIComponent(url.pathname.slice('/Hamdaan'.length)));
 if(!f.startsWith(root+path.sep)&&f!==root)return res.writeHead(403).end();
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 if(!fs.existsSync(f))return res.writeHead(404).end();
 res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');
 fs.createReadStream(f).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/Hamdaan/';
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 for(const [name,width,height] of [['phone',390,844],['iPad portrait',768,1024],['iPad landscape',1024,768],['desktop',1366,768]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<=1024,isMobile:width<=1024});
  await ctx.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'?guest=1&theme=block');
  await page.locator('#experience .scene').waitFor();
  await page.waitForFunction(()=>document.documentElement.dataset.adventure==='block'&&[...document.styleSheets].some(s=>s.href?.includes('/themes/block/theme.css')));
  assert.equal(await page.locator('#experience .places button').count(),6);
  assert.equal(await page.locator('#experience .block-build-meter span').count(),8);
  assert.equal(await page.locator('#experience .block-build-meter').getAttribute('aria-valuenow'),'0');
  // Image decode, no horizontal overflow, and usable 44 px touch controls.
  await page.locator('#experience .places img').evaluateAll(imgs=>Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()})));
  const metrics=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
   taps:Math.min(...[...document.querySelectorAll('#experience .actions button,#experience .places button,#experience #filter,#experience .block-switch')].map(b=>b.getBoundingClientRect().height)),
   hero:getComputedStyle(document.querySelector('#experience .scene')).backgroundImage}));
  assert.ok(metrics.overflow<=1,JSON.stringify(metrics));assert.ok(metrics.taps>=44);assert.ok(metrics.hero.includes('world-hero.webp'));
  await page.locator('.block-switch').click();assert.equal(await page.locator('#experience-device-control').getAttribute('open'),'');
  await page.locator('#experience-local-choice').selectOption('classic');assert.equal(await page.locator('#experience').isVisible(),false);
  await page.locator('#experience-local-choice').selectOption('block');await page.locator('#experience .scene').waitFor();
  await page.locator('#experience #filter').click();assert.ok(await page.locator('#experience .places button').count()<=6);
  await page.locator('#experience #filter').click();assert.equal(await page.locator('#experience .places button').count(),6);
  for(const [id,folder] of Object.entries({math:'math-explorer',science:'wonderlab',english:'english',urdu:'urdu',islamic:'islamic-studies',pakistan:'pakistan'})){
   await page.locator('#experience .places [data-world="'+id+'"]').click();
   await page.locator('#lesson').waitFor();
   const frame=await(await page.locator('#subject-frame').elementHandle()).contentFrame();
   await frame.waitForURL(u=>u.pathname.includes('/'+folder+'/'));
   await page.locator('#focus-home').click();await page.locator('#experience .scene').waitFor();
  }
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('PASS',name,'direct routes, theme switch, responsive layout, images');
  await ctx.close();
 }
}finally{if(browser)await browser.close();server.close()}
