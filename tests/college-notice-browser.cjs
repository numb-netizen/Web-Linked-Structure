// Local flat/native-compatible pages only. Every external source tab uses an exact local fixture.
// No real source/media request, account lookup, portal login or feedback submission.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright-core');
const {data} = require('../scripts/college-notice-copies.cjs');
const BASE = 'http://127.0.0.1:8765/';
const screenshots = path.resolve('.cache/college-notice-sync/screenshots');
const pinned = data.notice.image;
const pinnedUrl = `https://github.com/${pinned.repository}/blob/${pinned.commit}/${pinned.sourcePath}`;
const sourceUrls = [...data.sources.map(s=>s.pageUrl),pinnedUrl];
const withoutHash = value => { const url=new URL(value);url.hash='';return url.href; };
const fixtures = new Set(sourceUrls.map(withoutHash));
const fits = page => page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
let audits=0;
async function setup(browser,{width=320,theme='light',javaScriptEnabled=true,blockedStorage=false,missingApp=false,missingImage=false,time='2026-11-19T12:00:00+06:00'}={}) {
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce',javaScriptEnabled});
  const unknown=[],sources=[],errors=[],failures=[];
  await context.route('**/*',async route=>{
    const request=route.request(),url=request.url();
    if(!['GET','HEAD'].includes(request.method())){unknown.push(request.method()+' '+url);return route.abort();}
    if(url.startsWith(BASE)) {
      if(missingApp&&url.includes('/assets/app.js'))return route.abort();
      if(missingImage&&url.includes('/'+pinned.path))return route.abort();
      return route.continue();
    }
    if(fixtures.has(withoutHash(url))&&request.isNavigationRequest()) {
      assert.equal(request.headers().referer,undefined,'source links omit Referer');
      sources.push(withoutHash(url));
      return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Notice source fixture</title><p>Local link test only; no remote notice was authenticated.</p>'});
    }
    unknown.push(url);return route.abort();
  });
  if(javaScriptEnabled)await context.addInitScript(({theme,blockedStorage})=>{
    if(blockedStorage){Object.defineProperty(window,'localStorage',{get(){throw Error('storage unavailable');}});return;}
    localStorage.setItem('site:theme',theme);
    localStorage.setItem('hsc2027:physics:0','1');localStorage.setItem('hsc2027:ict:1','1');
    localStorage.setItem('unrelated:notice-test','keep');
  },{theme,blockedStorage});
  const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.url().startsWith(BASE)&&response.status()>=400)failures.push({url:response.url(),status:response.status()});});
  if(javaScriptEnabled)await page.clock.install({time:new Date(time)});
  return {context,page,unknown,sources,errors,failures};
}
function quiet(result,expectedSources=[]) {
  assert.deepEqual(result.unknown,[],'no real third-party/source/feedback request');
  assert.deepEqual(result.errors,[]);assert.deepEqual(result.failures,[]);
  assert.deepEqual(result.sources,expectedSources);
}
async function home(page,{image=true}={}) {
  const response=await page.goto(BASE+'index.html#college-notice');assert.equal(response.status(),200);
  const notice=page.locator('#college-notice');await notice.scrollIntoViewIfNeeded();
  assert.equal(await notice.count(),1);assert.equal(await notice.isVisible(),true);
  const text=await notice.textContent();
  for(const phrase of ['নোটিশে বলা হয়েছে','HSC ২০২৬ সাপ্লিমেন্টারি','১–৮ ডিসেম্বর ২০২৬','উভয় দিনসহ','সরকারি ছুটির দিন ব্যতীত অফিসের সকল কার্যক্রম যথারীতি চালু থাকবে','ছবিতে লেখা তারিখ'])assert.ok(text.includes(phrase),phrase);
  assert.equal(await notice.locator('time[datetime="2026-11-30"]').count(),1);
  assert.doesNotMatch(text,/যাচাই|সতর্কতা|পরের তারিখ|নিশ্চিত বর্তমান|এখন বন্ধ|বর্তমানে বন্ধ|চালু হয়েছে/);
  assert.equal(await notice.locator('[role="alert"],.archive-warning,.notice-copy-caveat').count(),0);
  assert.equal(await page.locator('#parents-meeting .meet-row').count(),2);
  if(image){await page.waitForFunction(()=>{const img=document.querySelector('#college-notice img');return img.complete&&img.naturalWidth===998&&img.naturalHeight===1422;});}
  assert.equal(await fits(page),true);
  return text;
}
async function audit(page,label) {
  await page.evaluate(()=>document.fonts.ready);
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const violations=await page.evaluate(async()=> (await axe.run(document,{rules:{'target-size':{enabled:true}}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})));
  assert.deepEqual(violations,[],label);audits++;
}
const stored=page=>page.evaluate(()=>Object.entries(localStorage).filter(([key])=>key.startsWith('hsc2027:')||key==='unrelated:notice-test').sort());
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});
  try {
    fs.mkdirSync(screenshots,{recursive:true});
    for(const width of [320,1440])for(const theme of ['light','dark']) {
      const result=await setup(browser,{width,theme}),{context,page}=result;
      await home(page);const before=await stored(page);
      await audit(page,`home notice ${width}px ${theme}`);
      await page.locator('#college-notice').screenshot({path:path.join(screenshots,`home-${width}-${theme}.png`)});
      await page.locator('#college-notice a[href="college-info.html#shared-notices"]').focus();await page.keyboard.press('Enter');
      await page.waitForURL(BASE+'college-info.html#shared-notices',{waitUntil:'load'});
      const details=page.locator('#shared-notices');assert.equal(await details.isVisible(),true);
      assert.match(await details.textContent(),/Temp-এর পিন করা কপি/);
      assert.match(await details.textContent(),/দুই সাইটের একই নোটিশ এখানে একবার রাখা হয়েছে/);
      assert.doesNotMatch(await details.textContent(),/যাচাই|সতর্কতা|পরের তারিখ/);
      assert.equal(await fits(page),true);await audit(page,`notice sources ${width}px ${theme}`);
      await details.screenshot({path:path.join(screenshots,`sources-${width}-${theme}.png`)});
      // Source tabs are user activated and isolated; every one is fulfilled locally.
      const expected=[];
      for(const url of sourceUrls) {
        const pending=context.waitForEvent('page');await details.locator(`a[href="${url}"]`).focus();await page.keyboard.press('Enter');
        const popup=await pending;await popup.waitForURL(url,{waitUntil:'load'});
        assert.equal(await popup.title(),'Notice source fixture');assert.equal(await popup.evaluate(()=>window.opener),null);
        await popup.close();expected.push(withoutHash(url));
      }
      await page.addStyleTag({content:'*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'});
      assert.equal(await fits(page),true,'notice source text-spacing reflow');
      assert.deepEqual(await stored(page),before,'notice/source navigation never changes tracker meaning or storage');
      await details.locator('a[href="index.html#college-notice"]').first().click();
      await page.waitForURL(BASE+'index.html#college-notice',{waitUntil:'load'});
      const imageTab=context.waitForEvent('page');await page.locator('#college-notice figure a').focus();await page.keyboard.press('Enter');
      const imagePage=await imageTab;await imagePage.waitForURL(BASE+pinned.path,{waitUntil:'load'});
      assert.equal(await imagePage.evaluate(()=>window.opener),null);
      assert.equal(await imagePage.locator('img').evaluate(img=>img.naturalWidth),998);
      await imagePage.close();
      await page.addStyleTag({content:'*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'});
      assert.equal(await fits(page),true,'notice home text-spacing reflow');
      quiet(result,expected);await context.close();
    }
    for(const mode of ['no-js','blocked-storage','missing-app','missing-image']) {
      const result=await setup(browser,{javaScriptEnabled:mode!=='no-js',blockedStorage:mode==='blocked-storage',missingApp:mode==='missing-app',missingImage:mode==='missing-image'});
      const {context,page}=result;await home(page,{image:mode!=='missing-image'});
      await page.locator('#college-notice a[href="college-info.html#shared-notices"]').click();
      await page.waitForURL(BASE+'college-info.html#shared-notices',{waitUntil:'load'});
      assert.match(await page.locator('#shared-notices').textContent(),/ছবিতে লেখা তারিখ/);
      assert.equal(await page.locator('#shared-notices a[href="'+pinnedUrl+'"]').isVisible(),true);
      assert.equal(await fits(page),true,mode);quiet(result);await context.close();
    }
    let staticText;
    for(const time of ['2026-11-19T12:00:00+06:00','2026-11-30T23:59:59+06:00','2026-12-01T00:00:00+06:00','2026-12-08T23:59:59+06:00','2026-12-09T00:00:00+06:00']) {
      const result=await setup(browser,{time}),{context,page}=result;
      const text=await home(page);if(staticText===undefined)staticText=text;else assert.equal(text,staticText,time);
      await page.clock.fastForward(120000);
      assert.equal(await page.locator('#college-notice').textContent(),staticText,'time passing cannot authenticate or reopen classes');
      assert.equal(await page.locator('#college-notice [data-state],#college-notice [aria-live]').count(),0);
      quiet(result);await context.close();
    }
    console.log(`College notice browser checks passed: one dated secondary copy, correct office exception, static before/during/after-period copy without warning boxes, preserved parents notice/progress, 320px/1440px and both themes, enlarged text spacing, keyboard/isolated source and full-image tabs, no-JS/blocked-storage/missing-script/missing-image fallbacks; ${audits} default axe + target-size audits. All source tabs used exact local fixtures; no real third-party/feedback/student request sent.`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
