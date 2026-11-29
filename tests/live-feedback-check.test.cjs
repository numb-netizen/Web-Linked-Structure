'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {context, payload, responseRoute, requestAllowed, formUrl} = require('../scripts/live-feedback-check.cjs');
const {endpoint, contentType} = require('../scripts/check-feedback-service.cjs');
const repository = 'numb-netizen/Web-Linked-Structure';
const marker = 'WLS-LIVE-0123456789abcdef';
const approved = {GITHUB_ACTIONS:'true', GITHUB_REPOSITORY:repository, GITHUB_REF:'refs/heads/main',
  GITHUB_EVENT_NAME:'workflow_dispatch', GITHUB_WORKFLOW_REF:`${repository}/.github/workflows/live-feedback-check.yml@refs/heads/main`,
  GITHUB_RUN_ATTEMPT:'1', CONFIRM_ONE_FEEDBACK:'SEND_ONE_TEST', FEEDBACK_TEST_ID:marker};

test('live feedback requires explicit one-test consent on manual main, never CI or a rerun', () => {
  assert.equal(context(approved), marker);
  for (const [key,value] of Object.entries({GITHUB_ACTIONS:'false',GITHUB_REPOSITORY:'other/repo',GITHUB_REF:'refs/heads/working',
    GITHUB_EVENT_NAME:'push',GITHUB_WORKFLOW_REF:'untrusted',GITHUB_RUN_ATTEMPT:'2',CONFIRM_ONE_FEEDBACK:'DO_NOT_SEND',
    FEEDBACK_TEST_ID:'a free form title'})) assert.throws(() => context({...approved,[key]:value}), key);
});

test('live test is unambiguously marked, anonymous and within the approved five-field API', () => {
  const body = payload(marker);
  assert.deepEqual(Object.keys(body).sort(), ['body','page','site','title','website']);
  assert.equal(body.page, new URL(formUrl).pathname);
  assert.equal(body.site, 'WLS'); assert.equal(body.website,'');
  assert.ok(body.title.includes(marker) && body.title.includes('[TEST]') && body.title.length <= 120);
  assert.ok(body.body.includes(marker) && body.body.length <= 500);
  assert.doesNotMatch(JSON.stringify(body), /@|name|email|যোগাযোগ \(ঐচ্ছিক\)/);
});

test('live allowlist permits only one exact anonymous POST, without headers or body rewrites', () => {
  const expected=payload(marker), state={armed:false,posts:0};
  const post={url:endpoint,method:'POST',postData:JSON.stringify(expected),headers:{'Content-Type':contentType}};
  assert.throws(() => requestAllowed(post,state,expected));
  state.armed=true;
  for (const patch of [{postData:JSON.stringify({...expected,body:'different'})}, {headers:{'Content-Type':'application/json'}},
    {headers:{'Content-Type':contentType,Referer:'https://unwanted.invalid/'}},
    {headers:{'Content-Type':contentType,Cookie:'not allowed'}}]) assert.throws(() => requestAllowed({...post,...patch},state,expected));
  assert.equal(state.posts,0);
  assert.equal(requestAllowed(post,state,expected),true); assert.equal(state.posts,1);
  assert.throws(() => requestAllowed(post,state,expected), /second production POST/);
  assert.equal(requestAllowed({...post,method:'OPTIONS'},state,expected),false);
  assert.equal(requestAllowed({...post,url:endpoint+'?other=1'},state,expected),false);
  assert.equal(requestAllowed({...post,url:'https://other.invalid/'},state,expected),false);
});

test('Google response GET stays narrowly scoped and does not authorize other subresources', () => {
  const url='https://script.googleusercontent.com/macros/echo?user_content_key=fixture&lib=test';
  assert.ok(responseRoute(url));
  for (const value of [url+'&extra=1',url+'&lib=duplicate',url+'#fragment',url.replace('https:','http:'),
    url.replace('script.googleusercontent.com','other.invalid'),url.replace('lib=test','lib='),url.replace('/echo','/other')]) assert.ok(!responseRoute(value), value);
  assert.equal(requestAllowed({url,method:'GET'},{posts:0},payload(marker)),false);
  assert.equal(requestAllowed({url,method:'GET'},{posts:1},payload(marker)),true);
  assert.equal(requestAllowed({url,method:'POST'},{posts:1},payload(marker)),false);
});

test('normal tests stay offline; the live workflow has no automatic trigger, write scope or Gmail secrets', () => {
  const workflow=fs.readFileSync('.github/workflows/live-feedback-check.yml','utf8');
  const source=fs.readFileSync('scripts/live-feedback-check.cjs','utf8');
  assert.match(workflow,/default: DO_NOT_SEND/);
  assert.match(workflow,/cancel-in-progress: false/);
  assert.match(workflow,/github\.ref == 'refs\/heads\/main'/);
  assert.doesNotMatch(workflow,/\n  (?:push|pull_request|schedule|workflow_run):|secrets\.|contents: write|packages: write|issues:/);
  assert.match(source,/Exactly one click/);
  assert.doesNotMatch(source,/no-cors|page\.reload|window\.fetch\s*=|feedback-smoke/);
});
