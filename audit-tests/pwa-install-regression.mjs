import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root=path.resolve('docs');
const mime={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((q,r)=>{
  const p=new URL(q.url,'http://localhost').pathname;
  if(!p.startsWith('/Hamdaan/'))return r.writeHead(404).end();
  let f=path.resolve(root,'.'+p.slice('/Hamdaan'.length));
  if(!f.startsWith(root+path.sep)&&f!==root)return r.writeHead(403).end();
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!fs.existsSync(f))return r.writeHead(404).end();
  r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/Hamdaan/';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox']});
try{
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest')));
  assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');
  assert.equal(manifest.display,'standalone');
  for(const icon of manifest.icons){
    const image=fs.readFileSync(path.join(root,icon.src));
    const [w,h]=icon.sizes.split('x').map(Number);
    assert.equal(image.readUInt32BE(16),w);assert.equal(image.readUInt32BE(20),h);
  }
  for(const [name,w,h,ua] of [
    ['Android',390,844,'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36'],
    ['iPad',768,1024,'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile Safari/604.1'],
    ['Desktop',1366,768,undefined]
  ]){
    const ctx=await browser.newContext({viewport:{width:w,height:h},userAgent:ua});
    await ctx.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
    const page=await ctx.newPage();const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'?guest=1');
    await page.locator('#dashboard').waitFor({state:'visible'});
    const ids=await page.locator('#worlds [data-subject]').evaluateAll(els=>els.map(e=>e.dataset.subject));
    assert.equal(ids.length,6);
    assert.deepEqual(new Set(ids),new Set(['islamic','urdu','math','pakistan','science','english']));
    // Force the guidance path without relying on an actual OS install UI.
    await page.evaluate(()=>{const e=new Event('beforeinstallprompt');e.prompt=async()=>{};e.userChoice=Promise.resolve({outcome:'dismissed'});window.dispatchEvent(e)});
    await page.locator('#app-install-button').click();
    await page.locator('#app-install-dialog[open]').waitFor();
    const title=await page.locator('#app-install-platform').textContent();
    assert.ok(title.includes(name==='iPad'?'iPhone or iPad':name==='Desktop'?'computer':'Android'));
    assert.equal(await page.locator('#app-install-instructions li').count(),3);
    assert.ok(await page.locator('#app-install-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.locator('#app-install-close').click();
    assert.equal(await page.locator('#app-install-dialog[open]').count(),0);
    await page.evaluate(async()=>{await navigator.serviceWorker.ready});
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    const sw=await page.evaluate(async()=>({scope:(await navigator.serviceWorker.ready).scope,cache:await caches.keys()}));
    assert.equal(sw.scope,base);
    assert.ok(sw.cache.includes('hamdaan-install-offline-v1'));
    assert.equal(errors.length,0,errors.join('\n'));
    if(name==='Android'){
      const client=await ctx.newCDPSession(page);const manifestInfo=await client.send('Page.getAppManifest');
      assert.ok(manifestInfo.data.includes('Hamdaan'));
      const info=await client.send('Page.getInstallabilityErrors');
      console.log('Chromium installability diagnostics:',JSON.stringify(info));
      await ctx.setOffline(true);
      await page.goto(base+'?guest=1&offline-test=1');
      await page.getByRole('heading',{name:'Let’s reconnect'}).waitFor();
      await ctx.setOffline(false);
      await page.getByRole('button',{name:'Try again'}).click();
      await page.locator('#dashboard').waitFor({state:'visible'});
      assert.equal(await page.locator('#worlds [data-subject]').count(),6);
    }
    console.log('PASS',name,'six subject routes, install guidance and scoped worker');
    await ctx.close();
  }
}finally{await browser.close();server.close()}
