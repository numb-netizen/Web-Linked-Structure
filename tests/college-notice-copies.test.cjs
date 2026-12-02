'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const copy = require('../scripts/college-notice-copies.cjs');
const {aliasHtml} = require('../scripts/web-routes.cjs');
const {makeManifest} = require('../scripts/offline-manifest.cjs');
const root = path.resolve(__dirname,'..'), site = path.join(root,'site');
const read = name => fs.readFileSync(path.join(site,name),'utf8');
const clone = () => structuredClone(copy.data);

test('secondary copies retain their future document date, inclusive range and unverified status independently of official evidence', () => {
  assert.equal(copy.validate(copy.data),copy.data);
  const {reviewDate,notice:n} = copy.data;
  assert.equal(reviewDate,'2026-11-19');assert.ok(n.documentDate > reviewDate);
  assert.equal(n.documentDate,'2026-11-30');
  assert.equal(n.startsOn,'2026-12-01');assert.equal(n.endsOn,'2026-12-08');
  assert.equal((Date.parse(n.endsOn)-Date.parse(n.startsOn))/864e5+1,8);
  assert.equal(n.examScope,'HSC ২০২৬ সাপ্লিমেন্টারি');
  assert.equal(n.referenceNumber,null,'handwriting is not guessed from the secondary page');
  assert.equal(n.officialPublicationVerified,false);assert.equal(n.currentApplicabilityVerified,false);
  const board=require('../scripts/college-public-sources.cjs').data;
  assert.equal(board.publicationCutoff,'2026-11-19');
  assert.equal(board.boardNotices.length,5,'a secondary college notice is not inserted into the official-board inventory');
});

test('review/date/examination/verification changes require deliberate new review, not a silent clock advance or guessed number', () => {
  for(const mutate of [
    d=>d.reviewDate='2026-12-02',d=>d.reviewDateBn='২ ডিসেম্বর ২০২৬',d=>d.schemaVersion=2,
    d=>d.notice.documentDate='2026-11-19',d=>d.notice.startsOn='2026-11-30',d=>d.notice.endsOn='2026-12-09',
    d=>d.notice.dateRangeBn='১–১৫ ডিসেম্বর ২০২৬',d=>d.notice.examScope='HSC ২০২৭',d=>d.notice.referenceNumber='২০২৬/৭৭'
  ]) { const bad=clone();mutate(bad);assert.throws(()=>copy.validate(bad)); }
  for(const field of ['officialPublicationVerified','currentApplicabilityVerified'])for(const value of [true,'false',null]) {
    const bad=clone();bad.notice[field]=value;assert.throws(()=>copy.validate(bad),/not a verified current/);
  }
});

test('only the exact selected source links and pinned image provenance are accepted', () => {
  for(const source of copy.data.sources)for(const field of ['pageUrl','listedImageUrl']) {
    for(const value of [source[field].replace('https:','http:'),source[field].replace('.bond','.bond.evil.example').replace('.cyou','.cyou.evil.example'),source[field]+'?tracking=1']) {
      const bad=clone();bad.sources.find(s=>s.id===source.id)[field]=value;
      assert.throws(()=>copy.validate(bad),/exact user-selected/);
    }
  }
  const inventory=clone();inventory.sources.reverse();assert.throws(()=>copy.validate(inventory),/exact user-selected/);
  const missing=clone();missing.sources.pop();assert.throws(()=>copy.validate(missing),/inventory/);
  for(const [field,value] of [['path','../notice.jpg'],['repository','numb-netizen/other'],['commit','main'],['sourcePath','site/index.html'],['gitBlob','0'.repeat(40)],['sha256','0'.repeat(64)],['bytes',80677],['width',999],['height',1421]]) {
    const bad=clone();bad.notice.image[field]=value;assert.throws(()=>copy.validate(bad),/reviewed pinned notice image/);
  }
  for(const mutate of [d=>d.phone='not for this import',d=>d.notice.studentResults=[],d=>d.notice.image.script='<script>bad</script>',d=>d.sources[0].embed=true]) {
    const bad=clone();mutate(bad);assert.throws(()=>copy.validate(bad),/provenance\/privacy scope/);
  }
});

test('one home copy presents attributed notice text, printed date, inclusive range and office exception without warnings or a countdown', () => {
  const html=copy.renderHome();
  for(const text of ['নোটিশে বলা হয়েছে','HSC ২০২৬ সাপ্লিমেন্টারি','১–৮ ডিসেম্বর ২০২৬','উভয় দিনসহ','সরকারি ছুটির দিন ব্যতীত অফিসের সকল কার্যক্রম যথারীতি চালু থাকবে','ছবিতে লেখা তারিখ','datetime="2026-11-30"','নোটিশের পাঠ:','href="college-info.html#shared-notices"','href="#parents-meeting"']) assert.ok(html.includes(text),text);
  assert.equal((read('index.html').match(/id="college-notice"/g)||[]).length,1);
  assert.doesNotMatch(html,/<script\b|\bhidden\b|aria-live|data-(?:start|end|state|chapter|subject)|class="meet-row"|setInterval|localStorage|fetch\(/i);
  assert.doesNotMatch(html,/warning|caveat|যাচাই|সতর্কতা|পরের তারিখ|নিশ্চিত বর্তমান|চালু হয়েছে|এখন বন্ধ|বর্তমানে বন্ধ/i);
  assert.doesNotMatch(read('assets/app.js'),/college-notice|class-closure/,'no implicit resumed/open status can be calculated for the imported copy');
});

test('source details give the actual text/image sources and older-notice links without display warnings or unsupported authenticity claims', () => {
  const html=copy.renderSources();
  for(const text of ['id="shared-notices"','ছবিতে লেখা তারিখ','datetime="2026-11-30"','HSC ২০২৬ সাপ্লিমেন্টারি','নোটিশের পাঠ:','9c51b787dd3c7ebbc70f81a347cde1db6cdf3dad','Temp-এর পিন করা কপি','দুই সাইটের একই নোটিশ এখানে একবার রাখা হয়েছে','href="index.html#parents-meeting"','বিজ্ঞপ্তি ২০২৬/৬৫','১৭ নভেম্বর ২০২৬','href="#archive-info"']) assert.ok(html.includes(text),text);
  assert.doesNotMatch(html,/warning|caveat|যাচাই|সতর্কতা|পরের তারিখ|মূল প্রকাশনা নিশ্চিত|২০২৬\/৭৭|48\.77|৪৮.৭৭|933|৯৩৩|455|৪৫৫|domain-renewal|recent-sources/i);
  assert.ok(read('college-info.html').indexOf('id="shared-notices"') < read('college-info.html').indexOf('id="board-updates"'));
});

test('rendered copies escape editable text and load only a local image with isolated explicit external links', () => {
  for(const html of [copy.renderHome(),copy.renderSources()]) {
    assert.doesNotMatch(html,/<(?:script|iframe|embed|object|form|input|video|audio)\b|(?:src|poster)="https?:/i);
    for(const [a] of html.matchAll(/<a\b[^>]*href="https:[^>]*>/g)) {
      assert.match(a,/target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"/);
    }
  }
  const dirty=clone();dirty.sources[0].label='<script>x</script>&"';dirty.notice.image.alt='" onload="alert(1)<img>';
  const html=copy.renderHome(dirty);
  assert.match(html,/&lt;script&gt;x&lt;\/script&gt;&amp;&quot;/);
  assert.match(html,/alt="&quot; onload=&quot;alert\(1\)&lt;img&gt;"/);
  assert.doesNotMatch(html,/<script|<img[^>]*\sonload="/);
  const css=read('assets/college-notice.css');
  assert.doesNotMatch(css,/@import|https?:|animation:|display:none|visibility:hidden/);
  assert.match(css,/min-height:44px/);assert.match(css,/object-fit:contain/);
  assert.doesNotMatch(css,/warning|caveat|alert/i);
});

test('the unmodified 998×1422 JPEG has the pinned source blob, byte count and SHA-256 and is locally linked', () => {
  const image=copy.data.notice.image,bytes=fs.readFileSync(path.join(site,image.path));
  assert.equal(bytes.length,80676);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),image.sha256);
  assert.equal(crypto.createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex'),image.gitBlob);
  assert.equal(bytes.readUInt16BE(0),0xffd8);
  let dimensions;
  for(let offset=2;offset<bytes.length;) {
    assert.equal(bytes[offset],0xff);const marker=bytes[offset+1],size=bytes.readUInt16BE(offset+2);
    if([0xc0,0xc1,0xc2].includes(marker)){dimensions=[bytes.readUInt16BE(offset+7),bytes.readUInt16BE(offset+5)];break;}
    assert.ok(size>=2);offset+=size+2;
  }
  assert.deepEqual(dimensions,[image.width,image.height]);
  assert.match(copy.renderHome(),/<img src="assets\/class-closure-notice-2026-12\.jpg" width="998" height="1422" loading="lazy" alt="[^"]+">/);
});

test('flat/no-JS/offline sources include both new local assets without duplicating parents rows or changing the legacy notice hooks', () => {
  const manifest=makeManifest(site),committed=JSON.parse(read('offline-manifest.json'));
  assert.deepEqual(manifest,committed);assert.equal(manifest.files.length,127);
  for(const file of ['index.html','college-info.html','assets/college-notice.css','assets/class-closure-notice-2026-12.jpg','assets/parents-meeting-notice-2026.jpg']) assert.ok(manifest.files.some(f=>f.path===file),file);
  assert.ok(manifest.files.every(f=>!/^https?:|\.mp4$|\.pdf$/.test(f.path)));
  const home=read('index.html');assert.ok(home.includes(copy.renderHome()));assert.ok(read('college-info.html').includes(copy.renderSources()));
  assert.equal((home.match(/class="meet-row" data-start=/g)||[]).length,2);
  assert.match(home,/href="#college-notice"/);assert.match(home,/href="#parents-meeting"/);
  assert.ok(home.indexOf('id="departments"')<home.indexOf('id="college-notice"'));
  assert.ok(home.indexOf('id="college-notice"')<home.indexOf('id="parents-meeting"'));
  for(const page of ['routine.html','college-routine.html'])assert.match(read(page),/href="index.html#college-notice"/);
  const alias=aliasHtml('college-info',read('college-info.html'));
  assert.match(alias,/href="\/#college-notice"/);assert.match(alias,/href="#archive-info"/);
  assert.doesNotMatch(alias,/<base\b/);
});

test('copy blocks regenerate deterministically and Pages refuses stale sources before manifest generation or upload', () => {
  assert.deepEqual(copy.generate(true),[]);
  execFileSync(process.execPath,['scripts/college-notice-copies.cjs','--check'],{cwd:root});
  const workflow=fs.readFileSync(path.join(root,'.github/workflows/pages.yml'),'utf8');
  const check=workflow.indexOf('node scripts/college-notice-copies.cjs --check');assert.ok(check>0);
  assert.ok(check<workflow.indexOf('node scripts/offline-manifest.cjs site'));
  assert.ok(check<workflow.indexOf('uses: actions/upload-pages-artifact@'));
  const tests=fs.readFileSync(path.join(root,'.github/workflows/site-tests.yml'),'utf8');
  assert.match(tests,/study-routines college-notice bangla-mcq/);
});
