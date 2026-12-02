// User-requested secondary notice copies, separate from verified official-board publications.
// No upstream code, live scraper, countdown, reopening claim or change to the official-source cutoff.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const data = require('../data/college-notice-copies.json');
const {replaceBlock} = require('./college-archive.cjs');
const root = path.resolve(__dirname,'..');
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external = (url,label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(label)} ↗</a>`;
const pinnedSources = [
  ['bond','https://chugc.bond/#college-notice','https://chugc.bond/assets/class-suspended-notice-2026.jpg'],
  ['cyou','https://chugc.cyou/notices/#college-notice','https://chugc.cyou/assets/photos/class-suspended-notice-2026.jpg']
];
function keys(value,expected) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).sort().join('|') !== [...expected].sort().join('|')) throw Error('Unexpected notice-copy fields; review provenance/privacy scope');
}
function validate(input) {
  keys(input,['schemaVersion','reviewDate','reviewDateBn','sources','notice']);
  if (input.schemaVersion !== 1 || input.reviewDate !== '2026-11-19' || input.reviewDateBn !== '১৯ নভেম্বর ২০২৬') throw Error('Keep the pinned review date; a future document date is not today');
  if (!Array.isArray(input.sources) || input.sources.length !== pinnedSources.length) throw Error('Review changed notice source inventory');
  input.sources.forEach((s,i) => {
    keys(s,['id','label','pageUrl','listedImageUrl']);
    const [id,pageUrl,imageUrl] = pinnedSources[i];
    if (s.id !== id || s.pageUrl !== pageUrl || s.listedImageUrl !== imageUrl || typeof s.label !== 'string' || !s.label.trim()) throw Error('Only the exact user-selected Bond/Cyou notice sources');
  });
  const n = input.notice;
  keys(n,['id','title','documentDate','documentDateBn','referenceNumber','startsOn','endsOn','dateRangeBn','examScope','officialPublicationVerified','currentApplicabilityVerified','image']);
  if (n.id !== 'class-closure-2026-12' || typeof n.title !== 'string' || !n.title.trim() || n.documentDate !== '2026-11-30' || n.documentDateBn !== '৩০ নভেম্বর ২০২৬' || n.startsOn !== '2026-12-01' || n.endsOn !== '2026-12-08' || n.dateRangeBn !== '১–৮ ডিসেম্বর ২০২৬' || n.examScope !== 'HSC ২০২৬ সাপ্লিমেন্টারি') throw Error('Review changed notice dates or examination scope against the actual image');
  if (n.referenceNumber !== null) throw Error('Do not guess the handwritten notice number from secondary-page text');
  if (n.officialPublicationVerified !== false || n.currentApplicabilityVerified !== false || n.documentDate <= input.reviewDate) throw Error('This future-dated secondary copy is not a verified current/official publication');
  const image = n.image;
  keys(image,['path','repository','commit','sourcePath','gitBlob','sha256','bytes','width','height','alt']);
  if (image.path !== 'assets/class-closure-notice-2026-12.jpg' || image.repository !== 'numb-netizen/Temp' || image.commit !== '9c51b787dd3c7ebbc70f81a347cde1db6cdf3dad' || image.sourcePath !== 'site/assets/class-closure-notice-2026-12.jpg' || image.gitBlob !== 'b6b0f84009fd0f2c3d706d81899a12d01fbf3ed2' || image.sha256 !== '2a0b2b40ff4977c76d36bfdd6d16eebf37e4c80ad53020a32e4147cb1172a6ad' || image.bytes !== 80676 || image.width !== 998 || image.height !== 1422 || typeof image.alt !== 'string' || !image.alt.trim()) throw Error('Only the reviewed pinned notice image; no remote image substitution');
  const bytes = fs.readFileSync(path.join(root,'site',image.path));
  const blob = crypto.createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
  if (bytes.length !== image.bytes || crypto.createHash('sha256').update(bytes).digest('hex') !== image.sha256 || blob !== image.gitBlob) throw Error('Notice image bytes no longer match the pinned source');
  return input;
}
function imageSource(input) {
  const image = input.notice.image;
  return `https://github.com/${image.repository}/blob/${image.commit}/${image.sourcePath}`;
}
function sourceLinks(input) {
  return input.sources.map(s=>external(s.pageUrl,s.label)).join(' · ');
}
function renderHome(input = data) {
  validate(input);
  const n = input.notice, image = n.image;
  return `<section class="exam-section notice-section notice-copy" id="college-notice" aria-labelledby="notice-copy-title">
  <div class="wrap">
    <div class="exam-heading"><div><p class="eyebrow">কলেজ নোটিশ · অনুলিপি</p><h2 class="title" id="notice-copy-title">পাঠদান ও শ্রেণি কার্যক্রম <span class="grad">বন্ধের নোটিশ</span></h2></div><a class="exam-notice-link" href="${esc(image.path)}" target="_blank" rel="noopener noreferrer">নোটিশের ছবি দেখো ↗</a></div>
    <p class="meet-lead">নোটিশে বলা হয়েছে, <strong>${esc(n.examScope)}</strong> পরীক্ষার কারণে চুনারুঘাট সরকারি কলেজের পাঠদান ও শ্রেণি কার্যক্রম <strong>${esc(n.dateRangeBn)}</strong> বন্ধ থাকবে। <strong>সরকারি ছুটির দিন ব্যতীত অফিসের সকল কার্যক্রম যথারীতি চালু থাকবে</strong>।</p>
    <div class="meet-layout"><div>
      <dl class="notice-copy-facts"><div><dt>ছবিতে লেখা তারিখ</dt><dd><time datetime="${esc(n.documentDate)}">${esc(n.documentDateBn)}</time></dd></div><div><dt>পাঠদান বন্ধের সময়সীমা</dt><dd>${esc(n.dateRangeBn)} · উভয় দিনসহ</dd></div><div><dt>পরীক্ষা</dt><dd>${esc(n.examScope)}</dd></div></dl>
      <p class="notice-copy-sources">নোটিশের পাঠ: ${sourceLinks(input)}</p>
      <p class="notice-copy-links"><a href="college-info.html#shared-notices">নোটিশের ছবি ও উৎস →</a><a href="#parents-meeting">অভিভাবক সমাবেশের নোটিশ ↓</a></p>
    </div><figure class="meet-figure notice-copy-image"><a href="${esc(image.path)}" target="_blank" rel="noopener noreferrer"><img src="${esc(image.path)}" width="${image.width}" height="${image.height}" loading="lazy" alt="${esc(image.alt)}"></a><figcaption>নোটিশের অনুলিপি। পূর্ণ আকারে দেখতে ছবিতে চাপো।</figcaption></figure></div>
  </div>
</section>`;
}
function renderSources(input = data) {
  validate(input);
  const n = input.notice;
  return `<section class="college-section archive-section" id="shared-notices" aria-labelledby="shared-notices-title">
  <p class="archive-kicker">Bond ও Cyou · নোটিশের সূত্র</p><h2 id="shared-notices-title">নোটিশের ছবি ও উৎস</h2>
  <p><strong>${esc(n.title)}</strong>। ছবিতে লেখা তারিখ <time datetime="${esc(n.documentDate)}">${esc(n.documentDateBn)}</time>; উল্লিখিত পরীক্ষা <strong>${esc(n.examScope)}</strong>।</p>
  <p>নোটিশের পাঠ: ${sourceLinks(input)}। এই সাইটে ছবির ফাইলটি ${external(imageSource(input),'Temp-এর পিন করা কপি')} থেকে যুক্ত হয়েছে। দুই সাইটের একই নোটিশ এখানে একবার রাখা হয়েছে।</p>
  <h3>আগের নোটিশ ও তথ্য</h3><ul><li><a href="index.html#parents-meeting">অভিভাবক সমাবেশ-২০২৬</a> · বিজ্ঞপ্তি ২০২৬/৬৫ · ১৭ নভেম্বর ২০২৬ · সমাবেশ ২৯ ও ৩০ নভেম্বর।</li><li><a href="#archive-info">পুরোনো কলেজ-সাইটের নোটিশ ও তথ্য</a>।</li></ul>
  <p class="archive-jumps"><a href="index.html#college-notice">পাঠদান বন্ধের নোটিশ →</a><a href="index.html#parents-meeting">অভিভাবক সমাবেশের নোটিশ →</a></p>
</section>`;
}
function generate(check = false) {
  const stale = [];
  for (const [name,marker,render] of [['index.html','COLLEGE NOTICE COPIES',renderHome],['college-info.html','SHARED NOTICE SOURCES',renderSources]]) {
    const file = path.join(root,'site',name), old = fs.readFileSync(file,'utf8'), next = replaceBlock(old,marker,render());
    if (old !== next) { stale.push(name); if (!check) fs.writeFileSync(file,next); }
  }
  return stale;
}
if (require.main === module) {
  const check = process.argv.includes('--check'), stale = generate(check);
  if (check && stale.length) { console.error('Stale secondary-notice blocks: '+stale.join(', ')); process.exitCode = 1; }
  else console.log(check ? 'Secondary notice copies and source limits are up to date' : `Updated ${stale.length} notice-copy pages`);
}
module.exports = {data,validate,renderHome,renderSources,generate};
