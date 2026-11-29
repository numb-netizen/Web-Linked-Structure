'use strict';
// Static release gate only. Never submit feedback, probe a private queue or
// contact the Apps Script deployment just to test a release configuration.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const endpoint = 'https://script.google.com/macros/s/AKfycbw3tHCOgdv2brR87JVGsVRZuXZJgn1IpvnbTUnnEBWFLz_t72gqwdGFbe3HLa-LOe22/exec';
const contentType = 'text/plain;charset=utf-8';
const responseOrigin = 'https://script.googleusercontent.com';
function checkService(read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')) {
  const js = read('site/assets/feedback.js'), html = read('site/feedback.html');
  const native = read('desktop-lite/windows/Program.cs'), fixture = read('tests/fixtures/feedback-smoke.js');
  assert.ok(js.includes(endpoint) && fixture.includes(endpoint), 'form and offline fixture must use the exact approved deployment');
  assert.ok(native.includes(`public const string Feedback = "${endpoint}";`), 'Windows Lite must allow only the exact approved submit URL');
  assert.ok(js.includes(`'Content-Type':'${contentType}'`), 'POST must stay text/plain, not trigger a JSON preflight');
  assert.ok(js.includes("site:'WLS', page:location.pathname, website:website"), 'only the scoped page path and honeypot accompany title/body');
  for (const option of ["credentials:'omit'", "redirect:'follow'", "referrerPolicy:'no-referrer'"]) assert.ok(js.includes(option), option);
  assert.doesNotMatch(js, /application\/json|no-cors|supabase|GITHUB_TOKEN|SERVICE_ROLE_KEY|innerHTML|mailto:/i);
  assert.match(html, /<div hidden aria-hidden="true">[\s\S]*?name="website"[^>]*tabindex="-1"/);
  assert.ok(html.includes('শুধু সাইট পরিচালকের কাছে'));
  for (const [field,type] of [['name','text'],['email','email']]) {
    const input = html.match(new RegExp('<input[^>]*name="'+field+'"[^>]*>'));
    assert.ok(input && input[0].includes('type="'+type+'"'), 'missing separate optional '+field+' input');
    assert.doesNotMatch(input[0], /\brequired\b/, field+' must remain optional');
  }
  assert.ok(html.includes('না দিলেও মতামত পাঠানো যাবে'));
  assert.doesNotMatch(html, /github\.com\/[^\s"<>]+\/issues|প্রকাশ্য.*Issue|mailto:/i);
  assert.doesNotMatch(js + html, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  for (const guard of ['if (offline', 'method == "POST"', 'method != "GET"', '"script.googleusercontent.com"', '"/macros/echo"',
    '"user_content_key="', '"lib="', 'CoreWebView2WebResourceContext.Fetch', 'CoreWebView2WebResourceContext.XmlHttpRequest']) assert.ok(native.includes(guard), guard);
  return {endpoint, contentType, site: 'WLS', privateFeedback: true, productionRequests: 0, queueItemsRead: 0, liveDeliveryVerified: false};
}
if (require.main === module) {
  try { console.log('Static feedback transport contract (not a live delivery test):', JSON.stringify(checkService())); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = {checkService, endpoint, contentType, responseOrigin};
