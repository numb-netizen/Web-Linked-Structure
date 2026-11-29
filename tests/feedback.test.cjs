'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const site = path.join(__dirname, '../site');
const read = p => fs.readFileSync(path.join(site,p), 'utf8');
test('feedback stays out of navigation, with a prominent in-flow home invitation and footer links', () => {
  const files = fs.readdirSync(site).filter(n => n.endsWith('.html') && n !== 'googleb7da7b15e33059e0.html');
  for (const file of files) {
    const html = read(file), nav = html.match(/<nav>[\s\S]*?<\/nav>/)[0], footer = html.match(/<footer>[\s\S]*?<\/footer>/)[0];
    assert.doesNotMatch(nav, /feedback\.html|feedback-cta/, file);
    assert.match(footer, /href="feedback\.html"/, file);
    assert.match(nav, /href="tracker\.html"/, file);
  }
  const home = read('index.html');
  assert.match(home, /<section class="feedback-invite"/);
  assert.match(home, /class="btn btn-p feedback-banner-link" href="feedback\.html"/);
  assert.ok(home.indexOf('feedback-invite') > home.indexOf('</header>'));
  assert.doesNotMatch(read('assets/feedback.css'), /position\s*:\s*(fixed|sticky|absolute)/);
});
test('feedback has a private notice, hidden non-focusable honeypot and honest no-JavaScript instructions', () => {
  const html = read('feedback.html');
  assert.match(html, /<form[^>]*id="feedback-form"/);
  assert.match(html, /name="title"[^>]*required[^>]*maxlength="120"/);
  assert.match(html, /name="body"[^>]*required[^>]*maxlength="500"/);
  assert.match(html, /type="submit" disabled/);
  assert.match(html, /aria-describedby="feedback-privacy-notice feedback-help"/);
  assert.match(html, /<div hidden aria-hidden="true">[\s\S]*?id="feedback-website" name="website" type="text" tabindex="-1" autocomplete="off"/);
  for (const text of ['শুধু সাইট পরিচালকের কাছে যায়','Google Apps Script','security/advisories/new','JavaScript চালু করে']) assert.ok(html.includes(text),text);
  assert.doesNotMatch(html,/github\.com\/[^\s"<>]+\/issues|প্রকাশ্য.*Issue|১৫ মিনিট|ঘণ্টায় সর্বোচ্চ ৫/);
  const manifest = require('../scripts/offline-manifest.cjs').makeManifest(site).files;
  for (const asset of ['feedback.html','assets/feedback.css','assets/feedback.js']) assert.ok(manifest.some(x => x.path === asset), asset);
});
test('security policy distinguishes private feedback/security reports from voluntarily opened public issues', () => {
  const policy = fs.readFileSync(path.join(__dirname,'../SECURITY.md'),'utf8');
  assert.match(policy, /security\/advisories\/new/);
  assert.match(policy, /feedback\.html/);
  assert.match(policy, /শুধু সাইট পরিচালকের কাছে যায়/);
  assert.match(policy, /Windows Full\/Lite এখনো unsigned/);
  assert.match(policy, /Android release-signed beta/);
  assert.match(policy, /non-debuggable/);
  assert.match(policy, /archive-এর Android beta\.1\/beta\.2 debug APK-গুলো debug-signed\/debuggable/);
  assert.match(policy, /সবার জন্য দৃশ্যমান/);
});
test('feedback exposes no recipient address, token or public issue fallback while private-security routing stays explicit', () => {
  const html = read('feedback.html'), js = read('assets/feedback.js');
  assert.ok(html.includes('https://github.com/numb-netizen/Temp/security/advisories/new'));
  assert.ok(html.includes('সক্রিয় Temp'));
  assert.doesNotMatch(js + html, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|mailto:|GITHUB_TOKEN|SERVICE_ROLE_KEY|supabase/i);
  for (const token of ["credentials:'omit'", "redirect:'follow'", '15000', 'button.disabled', 'form.reset()']) assert.ok(js.includes(token), token);
  assert.match(html, /assets\/feedback\.js\?v=5/);
});


test('name/email are separate labeled optional fields with opt-in contact wording and a shared budget hint', () => {
  const html=read('feedback.html');
  for (const [field,type,maximum] of [['name','text',80],['email','email',254]]) {
    const input=html.match(new RegExp('<input[^>]*id="feedback-'+field+'"[^>]*>'))[0];
    assert.ok(input.includes('name="'+field+'"') && input.includes('type="'+type+'"'));
    assert.ok(input.includes('maxlength="'+maximum+'"')); assert.doesNotMatch(input,/\brequired\b/);
    assert.ok(html.includes('<label for="feedback-'+field+'">'));
    assert.ok(input.includes('aria-describedby="feedback-contact-help feedback-length"'));
  }
  assert.ok(html.includes('চাইলে নাম ও ইমেইল দিতে পারো'));
  assert.ok(html.includes('না দিলেও মতামত পাঠানো যাবে'));
  assert.ok(html.includes('মতামত ও ঐচ্ছিক যোগাযোগের তথ্য (লেবেলসহ) মিলিয়ে সর্বোচ্চ ৫০০ অক্ষর'));
  assert.doesNotMatch(html,/ব্যক্তিগত তথ্য (?:লিখো না|দিও না|নয়)/);
  assert.match(html,/পাসওয়ার্ড, গোপন তথ্য বা অন্যের যোগাযোগের তথ্য দিও না/);
});
