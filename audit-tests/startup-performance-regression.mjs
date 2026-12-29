import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),root=path.resolve('docs'),mime={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{let p=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!p.startsWith(root+path.sep)&&p!==root)return r.writeHead(403).end();if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p))return r.writeHead(404).end();r.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(r)});
await new Promise(r=>server.listen(8912,'127.0.0.1',r));const base='http://127.0.0.1:8912',browser=await chromium.launch({executablePath:process.env.CHROME_PATH}),results=[];
async function check(id,width,height,embedded){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<1100,isMobile:width<1100});try{
 await ctx.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));const folder=id==='urdu'?'urdu':'islamic-studies';let view=page;
 if(embedded){await page.goto(base+'/?guest=1',{waitUntil:'domcontentloaded'});await page.locator('#worlds [data-subject="'+id+'"]').click();view=await(await page.locator('#subject-frame').elementHandle()).contentFrame();await view.waitForURL(u=>u.pathname.includes('/'+folder+'/'))}else await page.goto(base+'/'+folder+'/?guest=1',{waitUntil:'domcontentloaded'});
 await view.waitForFunction(()=>document.readyState==='complete'&&window.missionGuestReady===true);
 let structure=null;
 if(id==='urdu'){
   await view.locator('#garden-daily button').waitFor();await view.waitForFunction(()=>!document.querySelector('#garden-daily').hasAttribute('aria-busy')&&!!document.querySelector('#garden-hero.hero-art')&&!!document.querySelector('.shelf'));
   assert.equal(await view.locator('#garden-daily').count(),1);
   assert.equal(await view.locator('#garden-hero').count(),1);
   structure=await view.evaluate(()=>{const chapters=WG.LESSONS.filter(l=>l.id!=='all'),p=WG.appState.profiles.son;return {chapters:chapters.length,unique:new Set(chapters.map(l=>l.id)).size,missingReading:chapters.filter(l=>!(WG.DEFAULT_CHAPTER_READINGS[l.id]||[]).length).map(l=>l.id),missingWords:chapters.filter(l=>!p.words.some(w=>String(w.lessonId)===l.id)).map(l=>l.id),lines:chapters.reduce((n,l)=>n+(WG.DEFAULT_CHAPTER_READINGS[l.id]||[]).length,0),badReading:chapters.flatMap(l=>(WG.DEFAULT_CHAPTER_READINGS[l.id]||[]).map((v,i)=>({id:l.id,i,urdu:!!v.urdu?.trim(),meaning:!!v.meaning?.trim()})).filter(v=>!v.urdu||!v.meaning)),words:p.words.length}});
   await view.locator('#garden-daily button').click();await view.locator('#session-arena:not(.hidden) #practice-card').waitFor();
   await view.evaluate(()=>{window.exitSession();window.switchTab('poem')});await view.locator('.urdu-reader').waitFor();await view.locator('.urdu-reader [data-turn="1"]').click();
   await view.evaluate(()=>window.switchTab('garden'));await view.locator('#garden-daily button').waitFor();
 }else{
   await view.locator('.doors2 .d-quran img').waitFor();const doors=await view.evaluate(()=>[...document.querySelectorAll('.doors2 a')].map(a=>({href:a.getAttribute('href'),visible:!!a.getClientRects().length,src:a.querySelector('img')?.getAttribute('src'),loading:a.querySelector('img')?.loading})));
   assert.ok(doors.length>=6);assert.ok(['quran','salat','duas'].every(k=>doors.find(x=>x.href==='#/'+k)?.src==='img/menu/'+k+'.webp'));
   assert.ok(doors.every(d=>d.loading==='lazy'));await view.locator('.doors2 .d-quran').click();await view.waitForURL(u=>u.hash==='#/quran');await view.evaluate(()=>location.hash='#/mission');await view.locator('.dm-reading').waitFor();await view.locator('#dm-next').click();
 }
 const metrics=await view.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,pending:document.documentElement.hasAttribute('data-urdu-header-pending'),embedded:document.documentElement.hasAttribute('data-mission-embedded')}));
 assert.ok(metrics.overflow<=1);assert.equal(metrics.pending,false);assert.equal(metrics.embedded,embedded);assert.equal(errors.length,0);
 const result={id,width,height,embedded,metrics,structure,errors,pass:true};results.push(result);console.log(JSON.stringify(result));
 }catch(e){results.push({id,width,height,embedded,pass:false,error:String(e)});console.log(JSON.stringify(results.at(-1)))}finally{await ctx.close()}
}
try{for(const [w,h,e] of [[390,844,false],[768,1024,false],[1366,768,false],[390,844,true]])for(const id of ['urdu','islamic'])await check(id,w,h,e);console.log('PASS',results.filter(x=>x.pass).length,'/',results.length);if(results.some(x=>!x.pass))process.exitCode=1}finally{await browser.close();server.close()}
