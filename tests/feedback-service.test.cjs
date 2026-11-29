'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {checkService, endpoint, contentType} = require('../scripts/check-feedback-service.cjs');
const source = fs.readFileSync(path.join(__dirname, '../site/assets/feedback.js'), 'utf8');
function harness(fetcher = async () => Response.json({accepted:true}), legacy = false) {
  const button = {disabled:true}, status = {textContent:''}, lengthHint = {textContent:''}, calls = [], timers = new Map(), listeners = {};
  let timerId = 0, resets = 0, emailValid = true;
  const form = {
    elements: {title:{value:'  একটি সমস্যা  '}, body:{value:'  বাংলা <b>@name</b> & পরামর্শ  '}, name:{value:''},
      email:{value:'',checkValidity:() => emailValid}, website:{value:''}},
    querySelector: () => button,
    addEventListener: (name, callback) => { assert.ok(['submit','input'].includes(name)); listeners[name] = callback; },
    reset: () => { resets++; for (const input of Object.values(form.elements)) input.value = ''; }
  };
  if (legacy) { delete form.elements.name; delete form.elements.email; }
  const context = {document:{getElementById:id => id === 'feedback-form' ? form : id === 'feedback-status' ? status : id === 'feedback-length' && !legacy ? lengthHint : null},
    location:{pathname:'/feedback/', search:'?private=not-sent', hash:'#not-sent'}, AbortController,
    setTimeout:(callback,delay) => { assert.equal(delay,15000); const id=++timerId; timers.set(id,callback); return id; },
    clearTimeout:id => timers.delete(id),
    fetch:async (url,options) => { calls.push({url,options}); return fetcher(url,options); }};
  vm.runInNewContext(source, context, {filename:'feedback.js'});
  return {form,button,status,lengthHint,calls,timers,send:() => listeners.submit({preventDefault(){}}),
    input:() => listeners.input(),setEmailValidity:value => { emailValid=value; },resets:() => resets};
}
// Synthetic contact is assembled only in isolated test memory, never a published address or live submission.
const contactEmail = () => ['feedback-fixture','example.invalid'].join(String.fromCharCode(64));
function fillContact(h) { h.form.elements.name.value='পরীক্ষার নাম'; h.form.elements.email.value=contactEmail(); }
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
    ['site/feedback.html', text => text.replace('href="index.html"','href="https://github.com/owner/repo/issues/new"')],
    ['site/feedback.html', text => text.replace('name="email" type="email"','name="email" type="email" required')]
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

test('whitespace-only message/contact edits and a changed honeypot are not erased in flight', async () => {
  for (const name of ['title','body','name','email','website']) {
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
  fillContact(h);
  const pending = h.send(); assert.equal(h.timers.size,1); [...h.timers.values()][0](); await pending;
  retained(h); assert.equal(h.calls[0].options.signal.aborted,true); assert.match(h.status.textContent,/নিশ্চিত হওয়া যায়নি/);
  assert.equal(h.form.elements.name.value,'পরীক্ষার নাম'); assert.equal(h.form.elements.email.value,contactEmail());
});


test('optional name and email are appended readably to body, not silently ignored extra API keys', async () => {
  for (const [name,email] of [['পরীক্ষার নাম',''],['',contactEmail()],['পরীক্ষার নাম',contactEmail()]]) {
    const h=harness(); h.form.elements.name.value='  '+name+'  '; h.form.elements.email.value='  '+email+'  ';
    await h.send();
    const expected=['বাংলা <b>@name</b> & পরামর্শ','যোগাযোগ (ঐচ্ছিক)\n'+[name && 'নাম: '+name,email && 'ইমেইল: '+email].filter(Boolean).join('\n')].join('\n\n');
    assert.equal(bodyOf(h).body,expected);
    assert.deepEqual(Object.keys(bodyOf(h)).sort(),['body','page','site','title','website']);
    assert.equal(h.form.elements.name.value,''); assert.equal(h.form.elements.email.value,'');
    assert.equal(h.lengthHint.textContent,'যোগাযোগের তথ্যসহ ০ / ৫০০ অক্ষর।');
  }
});

test('blank optional contact stays anonymous and does not change the old five-field message', async () => {
  const h=harness(); h.form.elements.name.value='   '; h.form.elements.email.value='   ';
  await h.send(); assert.equal(bodyOf(h).body,'বাংলা <b>@name</b> & পরামর্শ');
  assert.doesNotMatch(bodyOf(h).body,/যোগাযোগ|ইমেইল|নাম:/);
});

test('invalid email, overlong contact and control characters never send or erase contact', async () => {
  for (const [field,value,valid] of [['name','x'.repeat(81),true],['email','x'.repeat(255),true],
    ['name','first\nsecond',true],['email','contact\u0000fixture',true],['email','not-an-address',false]]) {
    const h=harness(); h.form.elements[field].value=value; h.setEmailValidity(valid); await h.send();
    assert.equal(h.calls.length,0); retained(h); assert.equal(h.form.elements[field].value,value);
  }
});

test('contact cannot substitute for required feedback text', async () => {
  const h=harness(); fillContact(h); h.form.elements.body.value='   '; await h.send();
  assert.equal(h.calls.length,0); retained(h); assert.equal(h.form.elements.email.value,contactEmail());
});

test('contact and its labels share the existing 500-character transport budget without truncation', async () => {
  const suffix='\n\nযোগাযোগ (ঐচ্ছিক)\nনাম: পরীক্ষার নাম';
  for (const over of [0,1]) {
    const h=harness(); h.form.elements.name.value='পরীক্ষার নাম'; h.form.elements.body.value='x'.repeat(500-suffix.length+over);
    const original=h.form.elements.body.value; h.input(); await h.send();
    if (!over) { assert.equal(bodyOf(h).body,original+suffix); assert.equal(bodyOf(h).body.length,500); }
    else {
      assert.equal(h.calls.length,0); retained(h); assert.equal(h.form.elements.body.value,original);
      assert.equal(h.form.elements.name.value,'পরীক্ষার নাম'); assert.match(h.status.textContent,/যোগাযোগের তথ্যসহ/);
      assert.equal(h.lengthHint.textContent,'যোগাযোগের তথ্যসহ ৫০১ / ৫০০ অক্ষর।');
    }
  }
});

test('the visible counter includes only entered feedback and optional contact, not subject or honeypot', () => {
  const h=harness(); fillContact(h); h.input(); const before=h.lengthHint.textContent;
  h.form.elements.title.value='অন্য বিষয়'; h.form.elements.website.value='honeypot fixture'; h.input();
  assert.equal(h.lengthHint.textContent,before); assert.equal(h.calls.length,0);
});

test('rate-limit, malformed acknowledgement and offline errors preserve both optional contact fields', async () => {
  for (const fetcher of [async () => Response.json({error:'rate_limit'}),async () => new Response('not-json'),
    async () => Response.json({accepted:false}),async () => { throw Error('offline fixture'); }]) {
    const h=harness(fetcher); fillContact(h); await h.send(); retained(h);
    assert.equal(h.form.elements.name.value,'পরীক্ষার নাম'); assert.equal(h.form.elements.email.value,contactEmail());
  }
});

test('contact changed during a successful pending request stays unsent and clearly marked', async () => {
  for (const field of ['name','email']) {
    let finish; const h=harness(() => new Promise(resolve => { finish=resolve; })); fillContact(h);
    const pending=h.send(); h.form.elements[field].value+='changed'; const edited=h.form.elements[field].value;
    finish(Response.json({accepted:true})); await pending; retained(h);
    assert.equal(h.form.elements[field].value,edited); assert.match(h.status.textContent,/পরিবর্তনগুলো পাঠানো হয়নি/);
    assert.ok(!bodyOf(h).body.includes('changed'));
  }
});

test('an older cached form without contact inputs or a counter can still send anonymous feedback', async () => {
  const h=harness(undefined,true); await h.send();
  assert.equal(bodyOf(h).body,'বাংলা <b>@name</b> & পরামর্শ'); assert.equal(h.resets(),1); assert.equal(h.button.disabled,false);
});
