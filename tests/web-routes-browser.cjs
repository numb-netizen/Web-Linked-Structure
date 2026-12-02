// Real directory-index HTTP responses, with the public origin intercepted to a LOCAL test server.
// No DNS request to the live site/board/social services and no production submissions are made.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const http=require('node:http');
const {chromium}=require('playwright-core');
const {ids,copyForPreview,verifyWeb}=require('../scripts/web-routes.cjs');
const {SITE_ORIGIN,publicPath}=require('../scripts/site-config.cjs');
const {data:archive,archiveUrl}=require('../scripts/college-archive.cjs');
const {data:academic}=require('../scripts/academic-public-sources.cjs');
const textbookUrls=academic.textbooks.map(book=>book.viewerUrl);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'chugc-clean-browser-'));
const output=path.join(temp,'website');
const screenshots=path.resolve(__dirname,'../.cache/public-info-refresh/screenshots');
const fixture=fs.readFileSync(path.resolve(__dirname,'../site/assets/college-campus.webp'));
const archiveUrls=archive.gallery.filter(p=>p.kind==='archive-remote').map(p=>archiveUrl(p,true));
let audits=0,localBase;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.json':'application/json'};
// Ordinary static semantics only: directory indexes/301 missing slash and genuine 404, NOT an SPA.
const server=http.createServer((request,response)=>{
  let url,file;
  try{
    url=new URL(request.url,'http://static.test');
    file=path.resolve(output,'.'+decodeURIComponent(url.pathname));
    if(file!==output&&!file.startsWith(output+path.sep))throw Error('outside web root');
    if(!fs.existsSync(file)){response.writeHead(404);response.end('Not found');return;}
    if(fs.statSync(file).isDirectory()){
      if(!url.pathname.endsWith('/')){response.writeHead(301,{Location:url.pathname+'/'+url.search});response.end();return;}
      file=path.join(file,'index.html');
    }
    if(!fs.statSync(file).isFile())throw Error('not a file');
  }catch(_){response.writeHead(404);response.end('Not found');return;}
  const bytes=fs.readFileSync(file);
  response.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':bytes.length,'Cache-Control':'no-store'});
  response.end(request.method==='HEAD'?undefined:bytes);
});
const fits=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
async function audit(page,label){
  await page.evaluate(()=>document.fonts.ready);
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const violations=await page.evaluate(async()=> (await axe.run(document,{rules:{'target-size':{enabled:true}}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})));
  assert.deepEqual(violations,[],label);audits++;
}
async function closeContext(context){
  // Forwarded subresource callbacks can outlive a navigation. Drain them before disposal;
  // do not hide genuine request failures with ignoreErrors or a blanket catch.
  await context.unrouteAll({behavior:'wait'});
  await context.close();
}
async function setup(browser,{javaScriptEnabled=true,width=320,origin=SITE_ORIGIN,ua,missingScript=false,blockedStorage=false,webView2=false,sourceFixtures=false}={}){
  const context=await browser.newContext({javaScriptEnabled,viewport:{width,height:1000},reducedMotion:'reduce',...(ua?{userAgent:ua}:{})});
  const unknown=[],failures=[],media=[],externalImages=[],sourceTabs=[],errors=[];
  await context.route('**/*',async route=>{
    const request=route.request(),url=new URL(request.url());
    if(!['GET','HEAD'].includes(request.method())){unknown.push(request.method()+' '+url.href);return route.abort();}
    if(url.origin===origin){
      if(missingScript&&url.pathname==='/assets/web-routes.js')return route.abort();
      if(url.pathname.endsWith('.mp4'))media.push(url.href);
      const response=await route.fetch({url:localBase+url.pathname+url.search,maxRedirects:0});
      if(response.status()>=400)failures.push({url:url.href,status:response.status()});
      return route.fulfill({response});
    }
    if(archiveUrls.includes(url.href)&&request.resourceType()==='image'){
      externalImages.push(url.href);return route.fulfill({status:200,contentType:'image/webp',body:fixture});
    }
    if(sourceFixtures&&textbookUrls.includes(url.href)&&request.isNavigationRequest()){
      sourceTabs.push(url.href);return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Textbook source fixture</title><p>Exact external reading link test only; no book downloaded.</p>'});
    }
    unknown.push(url.href);return route.abort();
  });
  if(webView2)await context.addInitScript(()=>{
    const chrome=window.chrome||(window.chrome={});
    Object.defineProperty(chrome,'webview',{value:{postMessage(){throw Error('WebView2 messaging remains disabled');}},configurable:true});
  });
  if(blockedStorage)await context.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('storage blocked');}}));
  const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
  return{context,page,unknown,failures,media,externalImages,sourceTabs,errors};
}
async function cleanPage(page,id,query='?entry=direct',hash='#main-content'){
  const target=SITE_ORIGIN+publicPath(id+'.html')+query+hash;
  const response=await page.goto(target,{waitUntil:'load'});assert.equal(response.status(),200,target);
  assert.equal(page.url(),target);assert.equal(await page.locator('h1').count(),1,id);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),SITE_ORIGIN+publicPath(id+'.html'));
  assert.equal(await page.locator('base').count(),0,'fragments/History must not be reinterpreted by a base element');
  assert.equal(await fits(page),true,id+' has no page overflow');
}
function quiet(result,expectedSources=[]){
  assert.deepEqual(result.sourceTabs,expectedSources,'only deliberately opened exact source links use local fixtures');
  assert.deepEqual(result.errors,[],'no page script errors');assert.deepEqual(result.unknown,[],'no external account/board/feedback requests');
  assert.deepEqual(result.failures,[],'all requested pages/styles/scripts/fonts/icons/images exist');
  assert.deepEqual(result.media,[],'no automatic speech media request');
}
(async()=>{
  let browser;
  try{
    copyForPreview(output);verifyWeb(output);fs.mkdirSync(screenshots,{recursive:true});
    await new Promise(resolve=>server.listen(0,'0.0.0.0',resolve));localBase='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});
    for(const javaScriptEnabled of [false,true]){
      const result=await setup(browser,{javaScriptEnabled,sourceFixtures:true}),{context,page}=result;
      const expectedSources=[];
      for(const id of ids.filter(id=>id!=='index')){
        await cleanPage(page,id);
        const response=await page.reload({waitUntil:'load'});assert.equal(response.status(),200,id+' direct refresh');
        assert.equal(page.url(),SITE_ORIGIN+publicPath(id+'.html')+'?entry=direct#main-content');
        const stale=await page.locator('a[href]').evaluateAll((links,ids)=>links.filter(a=>{
          const match=/^\/([a-z0-9-]+)\.html$/.exec(new URL(a.href).pathname);
          return a.origin===location.origin&&match&&ids.includes(match[1])&&!a.hasAttribute('download');
        }).map(a=>a.getAttribute('href')),ids);
        assert.deepEqual(stale,[],id+' has static clean web navigation even with scripts disabled');
      }
      assert.deepEqual(result.externalImages,[],'merely visiting/refreshing all directories never loads archival media');
      assert.deepEqual(result.sourceTabs,[],'catalogue links never request a textbook automatically');
      await cleanPage(page,'index','?notice=copy','#college-notice');
      assert.equal(await page.locator('#college-notice').count(),1);
      assert.match(await page.locator('#college-notice').textContent(),/নোটিশে বলা হয়েছে/);
      assert.equal(await page.locator('#college-notice time').getAttribute('datetime'),'2026-11-30');
      assert.equal(await page.locator('#parents-meeting .meet-row').count(),2);
      await cleanPage(page,'college-info','?notice=sources','#shared-notices');
      assert.match(await page.locator('#shared-notices').textContent(),/Temp-এর পিন করা কপি/);
      await page.locator('#shared-notices a[href="/#college-notice"]').first().click();
      await page.waitForURL(SITE_ORIGIN+'/#college-notice',{waitUntil:'load'});
      await cleanPage(page,'college-info','','#academic-sources');
      assert.equal(await page.locator('#academic-sources a[href^="https://drive.google.com/"]').count(),5);
      assert.match(await page.locator('#academic-sources').textContent(),/বইয়ের লিংক পাওয়া মানে পূর্ণ সিলেবাস যাচাই নয়/);
      for(const [subject,count] of [['bangla',2],['english',1],['ict',2]]){
        await page.locator(`#academic-sources a[href="/${subject}/#official-textbooks"]`).first().click();
        await page.waitForURL(SITE_ORIGIN+`/${subject}/#official-textbooks`,{waitUntil:'load'});
        assert.equal(await page.locator('#official-textbooks a[href^="https://drive.google.com/"]').count(),count);
        assert.equal(await page.locator('#official-textbooks time').getAttribute('datetime'),academic.reviewDate);
        assert.match(await page.locator('#official-textbooks').textContent(),/পূর্ণ সিলেবাসের স্বীকৃতি দেয় না/);
        const bookUrl=academic.textbooks.find(book=>book.subjectPage===subject).viewerUrl;
        const popupPromise=context.waitForEvent('page');
        await page.locator('#official-textbooks a[href^="https://drive.google.com/"]').first().focus();await page.keyboard.press('Enter');
        const popup=await popupPromise;await popup.waitForURL(bookUrl,{waitUntil:'load'});
        assert.equal(await popup.title(),'Textbook source fixture');assert.equal(await popup.evaluate(()=>window.opener),null);
        await popup.close();expectedSources.push(bookUrl);assert.deepEqual(result.sourceTabs,expectedSources);
        await page.locator('#official-textbooks a[href="/college-info/#academic-sources"]').click();
        await page.waitForURL(SITE_ORIGIN+'/college-info/#academic-sources',{waitUntil:'load'});
      }
      for(const id of ['college-routine','hsc-2027-routine']){
        await cleanPage(page,id,'','#routine-source-status');
        assert.match(await page.locator('#routine-source-status').textContent(),/নিশ্চিত করা যায়নি/);
        await page.locator('#routine-source-status a[href="/college-info/#academic-sources"]').click();
        await page.waitForURL(SITE_ORIGIN+'/college-info/#academic-sources',{waitUntil:'load'});
      }
      if(!javaScriptEnabled){
        await cleanPage(page,'teachers','?keep=1','#board-teacher-evidence');
        await page.locator('#board-teacher-evidence a[href="#teacher-history-one"]').click();
        await page.waitForURL(SITE_ORIGIN+'/teachers/?keep=1#teacher-history-one');
        assert.equal(page.url(),SITE_ORIGIN+'/teachers/?keep=1#teacher-history-one');
        await page.locator('.skip-link').focus();await page.keyboard.press('Enter');
        // With JS disabled, native anchor activation can commit after keyboard.press resolves.
        // Wait for the actual fragment navigation; do not race a synchronous page.url() read.
        await page.waitForURL(SITE_ORIGIN+'/teachers/?keep=1#main-content');
        assert.equal(page.url(),SITE_ORIGIN+'/teachers/?keep=1#main-content');
        assert.equal(await page.locator('#main-content').evaluate(el=>el===document.activeElement),true);
        await cleanPage(page,'routine','?plan=local','#arts');
        assert.equal(await page.locator('[data-routine-panel]:visible').count(),3);
        await page.locator('#routine-tab-commerce').click();
        await page.waitForURL(SITE_ORIGIN+'/routine/?plan=local#commerce');
        assert.equal(page.url(),SITE_ORIGIN+'/routine/?plan=local#commerce');
        await page.reload();assert.equal(await page.locator('[data-routine-panel]:visible').count(),3);
        await page.goto(SITE_ORIGIN+'/teachers.html?legacy=1#teacher-math');
        assert.equal(page.url(),SITE_ORIGIN+'/teachers.html?legacy=1#teacher-math','old flat bookmarks still serve useful content without scripts');
        assert.equal(await page.locator('.teacher-card').count(),14);
      }else{
        await page.evaluate(()=>{localStorage.setItem('hsc2027:physics:0','1');localStorage.setItem('hsc2027:ict:1','1');localStorage.setItem('unrelated:clean-test','keep');});
        for(const id of ids){
          await page.goto(SITE_ORIGIN+'/'+id+'.html?from=legacy&keep=1#main-content');
          await page.waitForURL(SITE_ORIGIN+publicPath(id+'.html')+'?from=legacy&keep=1#main-content',{waitUntil:'load'});
          assert.equal(await page.locator('h1').count(),1,id+' old bookmark');
        }
        await page.goto(SITE_ORIGIN+'/');
        assert.equal(await page.locator('.network-directory a[data-page="teachers"]').getAttribute('href'),'/teachers/');
        await page.locator('a[href="/college-info/#board-updates"]').click();
        await page.waitForURL(SITE_ORIGIN+'/college-info/#board-updates',{waitUntil:'load'});
        await page.locator('#board-updates a[href="/teachers/#board-teacher-evidence"]').click();
        await page.waitForURL(SITE_ORIGIN+'/teachers/#board-teacher-evidence',{waitUntil:'load'});
        assert.equal(await page.locator('#board-teacher-evidence li').count(),4);
        await cleanPage(page,'physics','?progress=same','#main-content');
        const chapter=page.locator('.chap[data-subject="physics"][data-chapter="0"]');
        assert.equal(await chapter.getAttribute('aria-checked'),'true');await chapter.focus();await page.keyboard.press('Enter');
        await page.locator('.page-connections a[data-page="tracker"]').click();
        await page.waitForURL(SITE_ORIGIN+'/tracker/#track-physics',{waitUntil:'load'});
        const tracked=page.locator('#track-physics .chap[data-chapter="0"]');
        assert.equal(await tracked.getAttribute('aria-checked'),'false');await tracked.focus();await page.keyboard.press('Space');
        await page.locator('#track-physics .tracker-subject-link').click();
        await page.waitForURL(SITE_ORIGIN+'/physics/',{waitUntil:'load'});assert.equal(await chapter.getAttribute('aria-checked'),'true');
        assert.equal(await page.evaluate(()=>localStorage.getItem('hsc2027:physics:0')),'1');
        await cleanPage(page,'routine','?plan=same','#science');
        await page.locator('#routine-tab-science').focus();await page.keyboard.press('ArrowRight');
        assert.equal(page.url(),SITE_ORIGIN+'/routine/?plan=same#arts');
        assert.equal(await page.locator('#routine-tab-arts').getAttribute('aria-selected'),'true');
        await page.goBack();assert.equal(page.url(),SITE_ORIGIN+'/routine/?plan=same#science');
        await page.goForward();assert.equal(page.url(),SITE_ORIGIN+'/routine/?plan=same#arts');
        await cleanPage(page,'bangla','','#bangla-mcq');
        await page.locator('#mcq-open').click();await page.locator('#mcq-count').selectOption('5');await page.locator('#mcq-start').click();
        await page.locator('#mcq-submit').click();await page.locator('#mcq-confirm-yes').click();
        assert.equal(await page.locator('.mcq-review-item').count(),5);
        assert.equal(await page.locator('.mcq-review-item a.mcq-text-button').first().getAttribute('href'),SITE_ORIGIN+'/feedback/','dynamically made report link uses the canonical footer route');
        await page.locator('.mcq-review-item summary').first().click();await page.locator('.mcq-review-item a.mcq-text-button').first().click();
        await page.waitForURL(SITE_ORIGIN+'/feedback/',{waitUntil:'load'});
        await cleanPage(page,'ict-mcq-test','','#main-content');
        await page.locator('#ict-test-count').selectOption('10');await page.locator('#ict-test-start').click();
        const inputs=page.locator('.ict-test-question').first().locator('input');
        for(let i=0;i<3;i++)await inputs.nth(i).check();assert.equal(await inputs.locator('..').count(),4);
        assert.equal(await page.locator('.ict-test-question').first().locator('input:disabled').count(),4);
        await page.locator('#ict-test-submit').click();await page.locator('#ict-test-confirm-yes').click();
        assert.equal(await page.locator('.ict-test-explanation').count(),10);
        await cleanPage(page,'college-info','','#photo-gallery');
        await page.locator('.archive-load').first().click();await page.locator('[data-archive-src] img').first().waitFor({state:'visible'});
        assert.deepEqual(result.externalImages,[archiveUrls[0]],'only the deliberate load uses an external-image FIXTURE');
        assert.equal(await page.evaluate(()=>localStorage.getItem('hsc2027:ict:1')),'1');
        assert.equal(await page.evaluate(()=>localStorage.getItem('unrelated:clean-test')),'keep');
      }
      await closeContext(context);quiet(result,expectedSources);
      console.log(`PASS all 33 clean directories: direct HTTP, refresh, static clean links, academic links/isolated local source fixtures/routine caveats, assets and ${javaScriptEnabled?'legacy redirects/progress/tabs/quiz/report/gallery':'genuine no-JS fragments/tables and old-link fallback'}`);
    }
    for(const width of [320,1440])for(const theme of ['light','dark']){
      const result=await setup(browser,{width}),{context,page}=result;
      await context.addInitScript(theme=>localStorage.setItem('site:theme',theme),theme);
      for(const [id,fragment] of [['index','college-notice'],['college-info','shared-notices'],['college-info','academic-sources'],['college-info','board-updates'],['teachers','board-teacher-evidence'],['bangla','official-textbooks'],['english','official-textbooks'],['ict','official-textbooks'],['college-routine','routine-source-status'],['hsc-2027-routine','routine-source-status']]){
        // Two sections share college-info. A distinct query forces a real HTTP
        // document request; a fragment-only jump legitimately has no response.
        await cleanPage(page,id,'?audit='+fragment,'#'+fragment);await audit(page,`${id} ${fragment} clean URL ${width}px ${theme}`);
        await page.locator('#'+fragment).screenshot({path:path.join(screenshots,`${id}-${fragment}-${width}-${theme}.png`)});
        await page.addStyleTag({content:'*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'});
        assert.equal(await fits(page),true,'new source sections also reflow with enlarged text spacing');
      }
      await closeContext(context);quiet(result);
    }
    for(const mode of ['missing-script','blocked-storage','native-android','native-public','windows-lite','local-preview']){
      const native=mode.startsWith('native-'),origin=mode==='native-android'?'https://hsc2027.de5.net':mode==='local-preview'?localBase:SITE_ORIGIN;
      const result=await setup(browser,{origin,missingScript:mode==='missing-script',blockedStorage:mode==='blocked-storage',webView2:mode==='windows-lite',...(native?{ua:'Mozilla/5.0 HSC2027App/1.0'}:{})}),{context,page}=result;
      const flat=origin+'/physics.html?native=keep#main-content';
      if(mode==='blocked-storage'){
        await page.goto(SITE_ORIGIN+'/physics/?entry=blocked#main-content');
        assert.equal(await page.locator('#tracker-storage-notice').isVisible(),true);
        const chapter=page.locator('.chap[data-subject="physics"][data-chapter="0"]');await chapter.click();assert.equal(await chapter.getAttribute('aria-checked'),'true');
      }else{
        await page.goto(flat);assert.equal(page.url(),flat,'no native/localhost or missing-runtime redirect');
        await page.locator('.page-connections a[data-page="tracker"]').click();
        await page.waitForURL(origin+'/tracker.html#track-physics',{waitUntil:'load'});
        if(native)assert.equal(await page.locator('html').evaluate(el=>el.classList.contains('hsc-android-app')),true);
        if(mode==='missing-script'){
          await page.goto(SITE_ORIGIN+'/teachers/?fallback=1#board-teacher-evidence');assert.equal(await page.locator('.teacher-card').count(),14);
          assert.equal(await page.locator('.page-connections a[data-page="college-info"]').getAttribute('href'),'/college-info/');
        }
      }
      await closeContext(context);quiet(result);
    }
    console.log(`Clean URL browser checks passed: real directory files, all-page direct/refresh/no-JS, all 34 legacy bookmarks/query/hash, canonical/share URLs, same-origin tracker continuity, routine keyboard/Back/Forward, local quiz/report/gallery, missing JS/storage, Android stable/public, same-origin Windows Lite/WebView2 and localhost exclusions; ${audits} default axe + target-size audits. Public origin was locally intercepted; no live service, social account, feedback or student-data request sent.`);
  }finally{
    if(browser){for(const context of browser.contexts())await closeContext(context);await browser.close();}
    await new Promise(resolve=>server.close(resolve));fs.rmSync(temp,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
