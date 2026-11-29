// Validate the exact packaged-app expressions at both Linux's local origin AND Windows's
// same-as-public virtual origin. Real Windows CI additionally tests actual WebView2 with messaging off.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {chromium} = require('playwright-core');
const checks = require('../desktop-lite/smoke-checks.json');
const BASE = 'http://127.0.0.1:8765/';
const {endpoint} = require('../scripts/check-feedback-service.cjs');
const windows = fs.readFileSync(path.resolve(__dirname,'../desktop-lite/windows/Program.cs'),'utf8').match(/public const string Origin = "([^"]+)";/)[1];
(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'chugc-lite-browser-'));
  try {
    for (const [platform,origin] of [['linux',BASE],['windows',windows]]) for (const restart of [false, true]) {
      const context = await chromium.launchPersistentContext(path.join(profile,platform), {headless: true, reducedMotion: 'reduce',
        executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox']});
      const errors = [], external = [], missing = [];
      try {
        await context.route('**/*', async route => {
          const url = new URL(route.request().url());
          if (url.origin !== new URL(origin).origin) {external.push(url.href);return route.abort();}
          if (origin === BASE) return route.continue();
          // Windows virtual-host fixture uses ONLY flat site/ files, not the expanded website.
          const response = await route.fetch({url:new URL(url.pathname.slice(1)+url.search,BASE).href,maxRedirects:0});
          if (response.status()>=400) missing.push(url.href);
          return route.fulfill({response});
        });
        if (platform === 'windows') await context.addInitScript(() => {
          const chrome = window.chrome || (window.chrome = {});
          Object.defineProperty(chrome,'webview',{value:{postMessage(){throw Error('WebView2 messaging remains disabled');}},configurable:true});
        });
        const page = context.pages()[0] || await context.newPage();
        page.on('pageerror', error => errors.push(error.message));
        for (let i = 0; i < checks.length; i++) {
          await page.goto(origin + checks[i].page);
          assert.equal(page.url(),origin + checks[i].page,'native flat URLs must not redirect to web-only directories');
          const expression = restart && i === 0 ? "localStorage.getItem('hsc2027:physics:0') === '1' && localStorage.getItem('site:theme') === 'dark'" : checks[i].check;
          if (checks[i].setup) {
            await page.addScriptTag({path:path.join(__dirname, 'fixtures', checks[i].setup)});
            await page.waitForFunction('window.__feedbackSmokeError || window.__feedbackSmokePassed === true');
          }
          assert.equal(await page.evaluate(expression), true, platform+': '+checks[i].name);
        }
        assert.deepEqual(errors, []);assert.deepEqual(missing, [],'the native fixture must not need generated web routes');
        assert.deepEqual(external, [endpoint],
          'only the intentional offline feedback probe was attempted, intercepted and aborted; no production submission');
        console.log(`PASS ${platform} shared native Lite smoke expressions; process restart = ${restart}; unchanged flat URLs/origin`);
      } finally { await context.unrouteAll({behavior:'wait'}); await context.close(); }
    }
  } finally { fs.rmSync(profile, {recursive: true, force: true}); }
})().catch(error => { console.error(error); process.exitCode = 1; });
