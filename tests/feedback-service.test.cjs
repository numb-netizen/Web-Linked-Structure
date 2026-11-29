'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {checkService, endpoint, contentType} = require('../scripts/check-feedback-service.cjs');
const source = fs.readFileSync(path.join(__dirname, '../site/assets/feedback.js'), 'utf8');
function harness(fetcher = async () => Response.json({accepted:true})) {
  const button = {disabled:true}, status = {textContent:''}, calls = [], timers = new Map();
  let submit, timerId = 0, resets = 0;
  const form = {
    elements: {title:{value:'  একটি সমস্যা  '}, body:{value:'  বাংলা <b>@name</b> & পরামর্শ  '}, website:{value:''}},
    querySelector: () => button,
    addEventListener: (name, callback) => { assert.equal(name, 'submit'); submit = callback; },
    reset: () => { resets++; for (const input of Object.values(form.elements)) input.value = ''; }
  };
  const context = {document:{getElementById:id => id === 'feedback-form' ? form : id === 'feedback-status' ? status : null},
    location:{pathname:'/feedback/', search:'?private=not-sent', hash:'#not-sent'}, AbortController,
    setTimeout:(callback,delay) => { assert.equal(delay,15000); const id=++timerId; timers.set(id,callback); return id; },
    clearTimeout:id => timers.delete(id),
    fetch:async (url,options) => { calls.push({url,options}); return fetcher(url,options); }};
  vm.runInNewContext(source, context, {filename:'feedback.js'});
  return {form,button,status,calls,timers,send:() => submit({preventDefault(){}}),resets:() => resets};
}
const bodyOf = h => JSON.parse(h.calls[0].options.body);
const retained = h => { assert.notEqual(h.form.elements.body.value,''); assert.equal(h.resets(),0); assert.equal(h.button.disabled,false); assert.equal(h.timers.size,0); };

test('manual release transport gate is static and makes no production request', () => {
  const previous = global.fetch;
  global.fetch = () => { throw Error('No production transport probe is allowed'); };
  try {
    assert.deepEqual(checkService(), {endpoint,contentType,site:'WLS',privateFeedback:true,productionRequests:0,queueItemsRead:0,liveDeliveryVerified:false});
  } finally { global.fetch = previous; }
});

test('static gate rejects a different deployment, JSON request content type and public Issue fallback', () => {
  const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  for (const [file,change] of [
    ['site/assets/feedback.js', text => text.replace(endpoint,'https://wrong.invalid/exec')],
    ['site/assets/feedback.js', text => text.replace(contentType,'application/json')],
    ['site/feedback.html', text => text.replace('href="index.html"','href="https://github.com/owner/repo/issues/new"')]
  ]) assert.throws(() => checkService(name => name === file ? change(read(name)) : read(name)));
});

test('POST uses the exact Apps Script deployment, simple text/plain and only the five requested JSON fields', async () => {
  const h = harness(); h.form.elements.website.value = 'honeypot test value';
  await h.send();
  const {url,options} = h.calls[0];
  assert.equal(url,endpoint); assert.equal(options.method,'POST');
  assert.deepEqual(Object.fromEntries(Object.entries(options.headers)), {'Content-Type':'text/plain;charset=utf-8'});
  assert.deepEqual(bodyOf(h), {title:'একটি সমস্যা',body:'বাংলা <b>@name</b> & পরামর্শ',site:'WLS',page:'/feedback/',website:'honeypot test value'});
  assert.equal(options.credentials,'omit'); assert.equal(options.redirect,'follow'); assert.equal(options.referrerPolicy,'no-referrer');
  assert.notEqual(options.mode,'no-cors'); assert.ok(options.signal instanceof AbortSignal);
  assert.equal(h.form.elements.body.value,''); assert.equal(h.resets(),1);
  assert.match(h.status.textContent,/গ্রহণ করা হয়েছে/); assert.match(h.status.textContent,/শুধু সাইট পরিচালকের কাছে/);
  assert.equal(h.timers.size,0); assert.equal(h.button.disabled,false);
});

test('HTTP-200 rate_limit JSON keeps the message and uses the exact one-hour retry text', async () => {
  const h = harness(async () => Response.json({error:'rate_limit'}));
  await h.send(); retained(h);
  assert.equal(h.status.textContent,'এক ঘণ্টা পরে আবার চেষ্টা করো');
});

test('HTTP 429 is also a rate limit even when the response is not JSON', async () => {
  const h = harness(async () => new Response('not-json',{status:429}));
  await h.send(); retained(h); assert.equal(h.status.textContent,'এক ঘণ্টা পরে আবার চেষ্টা করো');
});

test('only literal accepted true on a successful HTTP response can clear the form', async () => {
  for (const data of [{accepted:false},{accepted:'true'},{accepted:1},{},null,[]]) {
    const h = harness(async () => Response.json(data)); await h.send(); retained(h);
    assert.match(h.status.textContent,/নিশ্চিত হওয়া যায়নি/);
  }
  const failed = harness(async () => Response.json({accepted:true},{status:503}));
  await failed.send(); retained(failed); assert.match(failed.status.textContent,/নিশ্চিত হওয়া যায়নি/);
});

test('conflicting rate-limit and accepted fields never produce false acceptance', async () => {
  const h = harness(async () => Response.json({accepted:true,error:'rate_limit'}));
  await h.send(); retained(h); assert.equal(h.status.textContent,'এক ঘণ্টা পরে আবার চেষ্টা করো');
});

test('validation, server, invalid JSON and network failures all keep the written text', async () => {
  for (const fetcher of [async () => Response.json({error:'invalid'},{status:400}), async () => new Response('',{status:503}),
    async () => new Response('not json'), async () => { throw new TypeError('offline test'); }]) {
    const h = harness(fetcher); await h.send(); retained(h);
    assert.doesNotMatch(h.status.textContent,/গ্রহণ করা হয়েছে/);
  }
});

test('blank or overlong fields make no network request and keep the form enabled', async () => {
  for (const [name,value] of [['title','   '],['body','  '],['title','x'.repeat(121)],['body','x'.repeat(501)]]) {
    const h = harness(); h.form.elements[name].value = value; await h.send();
    assert.equal(h.calls.length,0); assert.equal(h.resets(),0); assert.equal(h.button.disabled,false);
    assert.equal(h.form.elements[name].value,value);
  }
});

test('pending submits are serialized and changed text survives a successful acknowledgement', async () => {
  let finish;
  const h = harness(() => new Promise(resolve => { finish=resolve; }));
  const pending = h.send(); assert.equal(h.button.disabled,true); await h.send(); assert.equal(h.calls.length,1);
  h.form.elements.body.value='আমার নতুন লেখা'; finish(Response.json({accepted:true})); await pending;
  retained(h); assert.equal(h.form.elements.body.value,'আমার নতুন লেখা');
});

test('whitespace-only title/body edits and a changed honeypot are not erased in flight', async () => {
  for (const name of ['title','body','website']) {
    let finish;
    const h = harness(() => new Promise(resolve => { finish=resolve; }));
    const pending = h.send(); h.form.elements[name].value += ' '; const edited=h.form.elements[name].value;
    finish(Response.json({accepted:true})); await pending; retained(h); assert.equal(h.form.elements[name].value,edited);
  }
});

test('timeout aborts the request, restores the button and preserves the message', async () => {
  const h = harness((_url,options) => new Promise((_resolve,reject) => {
    options.signal.addEventListener('abort',() => reject(Error('test timeout')), {once:true});
  }));
  const pending = h.send(); assert.equal(h.timers.size,1); [...h.timers.values()][0](); await pending;
  retained(h); assert.equal(h.calls[0].options.signal.aborted,true); assert.match(h.status.textContent,/নিশ্চিত হওয়া যায়নি/);
});
