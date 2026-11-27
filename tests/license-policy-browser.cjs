// Script-free legal reading, offline/native-flat and web-alias navigation.
// Serve site/ on :8765; all external requests and all submissions are blocked.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright-core');
const {loadPolicy} = require('../scripts/license-policy.cjs');
const {aliasHtml} = require('../scripts/web-routes.cjs');
const root = path.resolve(__dirname, '..');
const BASE = 'http://127.0.0.1:8765/';
const policyPath = 'assets/project-license.html';
const texts = loadPolicy();
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const spacing = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
let audits = 0;
async function audit(page, label) {
  await page.addScriptTag({path: require.resolve('axe-core/axe.min.js')});
  const result = await page.evaluate(async () => (await axe.run(document, {rules: {'target-size': {enabled: true}}})).violations.map(v => ({id: v.id, targets: v.nodes.map(n => n.target)})));
  assert.deepEqual(result, [], label); audits++;
}
async function assertNotice(page) {
  assert.equal(await page.locator('#current-license').textContent(), texts.license);
  assert.equal(await page.locator('#third-party-notices').textContent(), texts.notices);
  assert.equal(await page.locator('#legacy-license').textContent(), texts.legacy);
  assert.equal(await page.locator('h1').textContent(), 'ব্যবহার ও লাইসেন্স');
  for (const id of ['third-party', 'legacy']) {
    const details = page.locator('#' + id);
    await details.locator('summary').focus(); await page.keyboard.press('Enter');
    assert.equal(await details.getAttribute('open'), '', id + ': keyboard disclosure works without a script');
  }
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await fits(page), true);
  // addStyleTag waits for a script-driven load callback that never runs when JS
  // is disabled. The test harness inserts CSS directly; the page stays script-free.
  await page.evaluate(css => { const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style); }, spacing);
  assert.equal(await fits(page), true, 'expanded full licences reflow with increased text spacing');
}
async function close(context) { await context.unrouteAll({behavior: 'wait'}); await context.close(); }

(async () => {
  const browser = await chromium.launch({headless: true, executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox']});
  try {
    for (const width of [320, 1440]) for (const theme of ['light', 'dark']) for (const javaScriptEnabled of [true, false]) {
      const context = await browser.newContext({viewport: {width, height: 960}, javaScriptEnabled, colorScheme: theme, reducedMotion: 'reduce'});
      const external = [], errors = [];
      await context.route('**/*', route => {
        const request = route.request();
        if (request.url().startsWith(BASE) && ['GET', 'HEAD'].includes(request.method())) return route.continue();
        external.push(request.method() + ' ' + request.url()); return route.abort();
      });
      const page = await context.newPage(); page.on('pageerror', error => errors.push(error.message));
      await page.goto(BASE + 'index.html');
      await page.evaluate(() => { localStorage.setItem('hsc2027:physics:0', '1'); localStorage.setItem('unrelated:keep', 'yes'); });
      const before = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
      const link = page.locator('footer .usage-license-link');
      await link.focus(); await page.keyboard.press('Enter'); await page.waitForURL(BASE + policyPath, {waitUntil: 'load'});
      await assertNotice(page);
      assert.equal(await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort())), before, 'reading legal text never changes stored progress or preferences');
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), theme === 'dark' ? 'rgb(17, 27, 42)' : 'rgb(248, 249, 251)');
      if (javaScriptEnabled) await audit(page, `${width}px ${theme}: expanded policy`);
      assert.deepEqual(external, [], 'no remote requests or data submissions'); assert.deepEqual(errors, []);
      await close(context);
      console.log(`PASS policy ${width}px ${theme}, JS ${javaScriptEnabled}: exact text, keyboard, reflow, private local state`);
    }
    // A real directory index rebases the footer asset to /assets/; the native flat
    // snapshot keeps assets/... . Neither path needs a script to open the notice.
    for (const javaScriptEnabled of [true, false]) {
      const context = await browser.newContext({viewport: {width: 320, height: 960}, javaScriptEnabled, reducedMotion: 'reduce'});
      await context.route('**/*', route => route.request().url().startsWith(BASE) ? route.continue() : route.abort());
      await context.route(BASE + 'teachers/', route => route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: aliasHtml('teachers', fs.readFileSync(path.join(root, 'site/teachers.html'), 'utf8'))}));
      const page = await context.newPage(); await page.goto(BASE + 'teachers/');
      assert.equal(await page.locator('.usage-license-link').getAttribute('href'), '/' + policyPath);
      await page.locator('.usage-license-link').focus(); await page.keyboard.press('Enter'); await page.waitForURL(BASE + policyPath, {waitUntil: 'load'});
      assert.equal(await page.locator('#current-license').textContent(), texts.license);
      await close(context);
    }
    // Opening the already-bundled HTML from disk works with no JavaScript or HTTP.
    const context = await browser.newContext({javaScriptEnabled: false, viewport: {width: 320, height: 960}});
    const remote = [];
    await context.route('**/*', route => {
      if (route.request().url().startsWith('file:')) return route.continue();
      remote.push(route.request().url()); return route.abort();
    });
    const page = await context.newPage(); await page.goto(pathToFileURL(path.join(root, 'site', policyPath)).href);
    await assertNotice(page); assert.deepEqual(remote, []);
    await close(context);
    console.log(`License-policy browser checks passed: ${audits} expanded-notice axe audits; no-JS, file offline, alias/native-flat links and progress preservation.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
