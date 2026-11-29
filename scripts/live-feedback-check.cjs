'use strict';
// Opt-in maintainer check, NOT a regression fixture. One real POST, never a retry.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {endpoint, contentType} = require('./check-feedback-service.cjs');
const repository = 'numb-netizen/Web-Linked-Structure';
const formUrl = 'https://chugc.cc.cd/feedback/';

function context(env) {
  assert.equal(env.GITHUB_ACTIONS, 'true');
  assert.equal(env.GITHUB_REPOSITORY, repository);
  assert.equal(env.GITHUB_REF, 'refs/heads/main');
  assert.equal(env.GITHUB_EVENT_NAME, 'workflow_dispatch');
  assert.equal(env.GITHUB_WORKFLOW_REF, `${repository}/.github/workflows/live-feedback-check.yml@refs/heads/main`);
  assert.equal(env.GITHUB_RUN_ATTEMPT, '1', 'Reruns must not submit another feedback message.');
  assert.equal(env.CONFIRM_ONE_FEEDBACK, 'SEND_ONE_TEST', 'Explicit consent is required.');
  assert.match(env.FEEDBACK_TEST_ID || '', /^WLS-LIVE-[a-f0-9]{16}$/);
  return env.FEEDBACK_TEST_ID;
}
function payload(marker) {
  assert.match(marker, /^WLS-LIVE-[a-f0-9]{16}$/);
  return {title: `[TEST] WLS feedback ${marker}`,
    body: `অনুমতিপ্রাপ্ত একবারের delivery পরীক্ষা। এটি শিক্ষার্থীর মতামত নয়; উত্তর প্রয়োজন নেই। Test ID: ${marker}`,
    site: 'WLS', page: '/feedback/', website: ''};
}
function responseRoute(value) {
  try {
    const url = new URL(value);
    return url.origin === 'https://script.googleusercontent.com' && !url.username && !url.password
      && !url.hash && url.pathname === '/macros/echo' && [...url.searchParams].length === 2
      && ['user_content_key', 'lib'].every(key => url.searchParams.getAll(key).length === 1 && url.searchParams.get(key));
  } catch { return false; }
}
function requestAllowed(request, state, expected) {
  const url = new URL(request.url);
  if (url.origin === new URL(formUrl).origin && request.method === 'GET') return true;
  if (request.url === endpoint && request.method === 'POST') {
    assert.equal(state.armed, true, 'No production POST before explicit form submission.');
    assert.equal(state.posts, 0, 'A second production POST is forbidden.');
    assert.deepEqual(JSON.parse(request.postData), expected, 'Only the marked anonymous five-field test is allowed.');
    const headers = Object.fromEntries(Object.entries(request.headers).map(([key, value]) => [key.toLowerCase(), value]));
    assert.equal(headers['content-type'], contentType);
    assert.equal(headers.referer, undefined);
    assert.equal(headers.cookie, undefined);
    state.posts++;
    return true;
  }
  return request.method === 'GET' && state.posts === 1 && Boolean(responseRoute(request.url));
}
async function run(env = process.env) {
  const marker = context(env), expected = payload(marker);
  const report = {schemaVersion: 1, marker, formUrl, sourceCommit: env.GITHUB_SHA,
    workflowRun: `https://github.com/${repository}/actions/runs/${env.GITHUB_RUN_ID}`,
    attemptedFormSubmissions: 0, forwardedPosts: 0, browserAcknowledged: false,
    mailboxDeliveryVerified: false, optionalContactBlank: true, response: null, phase: 'launch',
    endpointHttpStatus: null, corsErrorObserved: false, error: null};
  const state = {armed: false, posts: 0};
  let browser;
  try {
    // Require only AFTER checking consent/context, so offline unit tests cannot submit.
    const {chromium} = require('playwright-core');
    browser = await chromium.launch({headless: true, executablePath: env.CHROME_PATH || '/usr/bin/google-chrome',
      args: ['--no-sandbox', '--disable-background-networking']});
    const browserContext = await browser.newContext({serviceWorkers: 'block'});
    const page = await browserContext.newPage();
    page.on('console', message => {
      if (message.type() === 'error' && /CORS policy|cross-origin/i.test(message.text())) report.corsErrorObserved = true;
    });
    const cdp = await browserContext.newCDPSession(page);
    await cdp.send('Fetch.enable', {patterns: [{urlPattern: '*', requestStage: 'Request'}]});
    cdp.on('Fetch.requestPaused', async ({requestId, request}) => {
      try {
        if (requestAllowed(request, state, expected)) return await cdp.send('Fetch.continueRequest', {requestId});
        await cdp.send('Fetch.failRequest', {requestId, errorReason: 'BlockedByClient'});
      } catch {
        report.error = 'A request violated the single-test allowlist; it was blocked.';
        await cdp.send('Fetch.failRequest', {requestId, errorReason: 'BlockedByClient'}).catch(() => {});
      }
    });
    const responseReads = [];
    page.on('response', response => {
      if (response.url() === endpoint) report.endpointHttpStatus = response.status();
      if (responseRoute(response.url()) || (response.url() === endpoint && response.status() !== 302)) responseReads.push((async () => {
        // Never save opaque Google redirect tokens or arbitrary server-returned data.
        const observed = {httpStatus: response.status(), accepted: false, rateLimited: false};
        try { const data = await response.json(); observed.accepted = data?.accepted === true; observed.rateLimited = data?.error === 'rate_limit'; } catch {}
        report.response = observed;
      })());
    });
    const scriptResponse = page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.origin === new URL(formUrl).origin && url.pathname === '/assets/feedback.js';
    }).catch(() => null);
    report.phase = 'load_form';
    const navigation = await page.goto(formUrl, {waitUntil: 'networkidle', timeout: 60000});
    assert.equal(navigation.status(), 200, 'The production form must load.');
    report.phase = 'verify_source';
    const loadedScript = await scriptResponse;
    assert.ok(loadedScript, 'The deployed feedback script must be observed.');
    assert.equal(loadedScript.status(), 200);
    const digest = value => crypto.createHash('sha256').update(value).digest('hex');
    assert.equal(digest(await loadedScript.body()), digest(fs.readFileSync(path.join(__dirname, '../site/assets/feedback.js'))),
      'Refuse a stale/unreviewed deployed feedback script.');
    const form = page.locator('#feedback-form'), button = form.locator('button[type="submit"]');
    await button.waitFor({state: 'visible'});
    assert.equal(await button.isEnabled(), true);
    await form.locator('[name="title"]').fill(expected.title);
    await form.locator('[name="body"]').fill(expected.body);
    assert.equal(await form.locator('[name="name"]').inputValue(), '');
    assert.equal(await form.locator('[name="email"]').inputValue(), '');
    assert.equal(await form.locator('[name="website"]').inputValue(), '');
    state.armed = true;
    report.phase = 'submit';
    report.attemptedFormSubmissions = 1;
    await button.click(); // Exactly one click. No fetch replacement, reload or retry.
    report.phase = 'await_ack';
    await page.waitForFunction(() => {
      const status = document.getElementById('feedback-status');
      return status?.textContent && status.textContent !== 'পাঠানো হচ্ছে…'
        && !document.querySelector('#feedback-form button[type="submit"]').disabled;
    }, null, {timeout: 25000});
    await Promise.all(responseReads);
    const status = await page.locator('#feedback-status').innerText();
    report.browserAcknowledged = !report.error && state.posts === 1
      && status.includes('গ্রহণ করা হয়েছে') && await form.locator('[name="body"]').inputValue() === ''
      && report.response?.httpStatus >= 200 && report.response.httpStatus < 300
      && report.response.accepted === true && !report.response.rateLimited;
    report.formStatus = status; // Form-owned fixed copy, not the remote message body.
    if (!report.browserAcknowledged && !report.error) report.error = 'The browser did not confirm acceptance. Do not retry automatically.';
  } catch {
    report.error ||= 'The live browser check could not complete. Delivery is uncertain; do not retry automatically.';
  } finally {
    report.forwardedPosts = state.posts;
    if (browser) await browser.close();
    const output = env.FEEDBACK_REPORT || path.join(env.RUNNER_TEMP || '.cache', 'live-feedback-result.json');
    fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
    console.log('::notice title=Live feedback result::' + JSON.stringify(report).replaceAll('%', '%25'));
  }
  return report;
}
module.exports = {context, payload, responseRoute, requestAllowed, formUrl};
if (require.main === module) run().then(report => { if (!report.browserAcknowledged) process.exitCode = 1; })
  .catch(() => { console.error('Live-test consent/context guard rejected execution; no browser was started.'); process.exitCode = 1; });
