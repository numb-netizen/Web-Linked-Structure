// Reviewed public board documents, not a live scraper or a current appointment/payment instruction.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const data = require('../data/college-public-sources.json');
const {replaceBlock} = require('./college-archive.cjs');
const root = path.resolve(__dirname, '..');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link = (url,label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(label)} ↗</a>`;
// Keep the dated cutoff; a later entry in the board's shared sidebar is not
// evidence of publication by this date. Extend only this manually reviewed list.
const reviewedNotices = [
  ['board-2033','2026-11-19','supplementary-1_merged.pdf',false],
  ['board-2031','2026-11-15','Notice_05.pdf',false],
  ['board-2030','2026-11-15','REGI%2026-27.pdf',false],
  ['board-2029','2026-11-12','CamScanner%2011-12-2026%2014.46.pdf',true],
  ['board-2020','2026-11-08','Notice11.pdf',true]
];
function validate(input) {
  if (input.schemaVersion !== 1 || input.publicationCutoff !== '2026-11-19') throw Error('Publication cutoff needs a dated source review');
  if (input.verifiedTeacherSocialLinks.length) throw Error('Do not publish unverified social links');
  const docs = [...input.boardNotices, input.institutionEvidence, ...input.teacherEvidence];
  for (const doc of docs) {
    const url = new URL(doc.url);
    if (url.protocol !== 'https:' || !['sylhetboard.gov.bd','www.sylhetboard.gov.bd'].includes(url.hostname) || url.port || url.username || url.password || url.search || url.hash) throw Error('Only reviewed official-board URLs');
    if (!/^2026-\d{2}-\d{2}$/.test(doc.date) || Number.isNaN(Date.parse(doc.date)) || new Date(doc.date).toISOString().slice(0,10) !== doc.date || doc.date > input.publicationCutoff) throw Error('Do not promote future/unreviewed publications');
  }
  if (input.boardNotices.length !== reviewedNotices.length || input.teacherEvidence.length !== 2) throw Error('Review changed source inventory');
  input.boardNotices.forEach((n,index) => {
    const [id,date,attachment,attachmentReviewed] = reviewedNotices[index];
    if (n.id !== id || n.date !== date || n.url !== 'https://sylhetboard.gov.bd/notices/'+id.slice(6) || !n.note || !n.scope) throw Error('Unexpected board notice/date/order');
    if (n.attachmentUrl !== 'https://sylhetboard.gov.bd/public/attachment/2026/11/'+attachment || n.attachmentReviewed !== attachmentReviewed) throw Error('Unexpected attachment URL or unreviewed attachment status');
  });
  const teachers = input.teacherEvidence.flatMap(e=>e.teachers);
  if (teachers.length !== 4 || new Set(teachers.map(t=>t.id)).size !== 4) throw Error('Expected four existing teacher references');
  for (const t of teachers) if (!/^teacher-(?:history|political)-(?:one|two)$/.test(t.id) || !t.name || !t.sourceName || !t.designation) throw Error('Reference existing reviewed teacher cards only');
  // No new personal contact, examiner code, student result or social profile is copied from PDFs.
  const forbidden = /(?:phone|mobile|email|examinerCode|student|facebook|account)/i;
  function fields(value) { for (const [key,v] of Object.entries(value)) { if (forbidden.test(key)) throw Error('Do not import extra personal/student fields'); if(v && typeof v==='object') fields(v); } }
  fields(input);
  return input;
}
function renderNotices(input=data) {
  validate(input);
  const evidence=input.institutionEvidence;
  return `<section class="college-section archive-section" id="board-updates" aria-labelledby="board-updates-title">
  <p class="archive-kicker">সিলেট শিক্ষা বোর্ড · মূল উৎসের লিংক</p><h2 id="board-updates-title">বোর্ডের প্রকাশিত বিজ্ঞপ্তি ও নতুন পাওয়া সূত্র</h2>
  <p>প্রকাশের তারিখ ধরে <time datetime="${esc(input.publicationCutoff)}">${esc(input.publicationCutoffBn)}</time> পর্যন্ত কয়েকটি প্রাসঙ্গিক নথির উল্লেখ। এটি স্বয়ংক্রিয় live feed বা কলেজের নিজস্ব নতুন নোটিশের তালিকা নয়।</p>
  <div class="archive-warning"><p>শিক্ষাবর্ষ ও পরীক্ষার সাল আগে মিলিয়ে দেখো। নিচের HSC ২০২৬ সাপ্লিমেন্টারি নোটিশগুলো HSC ২০২৭-এর চূড়ান্ত রুটিন নয়। মূল নথি, পরের সংশোধনী ও কলেজের নির্দেশনা না দেখে কোনো আবেদন, অর্থপ্রদান বা পরীক্ষার সিদ্ধান্ত নিও না।</p></div>
  <div class="archive-notices">${input.boardNotices.map(n=>`<article><p class="archive-kicker"><time datetime="${esc(n.date)}">${esc(n.dateBn)}</time> · ${esc(n.scope)}</p><h3>${esc(n.title)}</h3><p>${esc(n.note)}</p><p>${link(n.url,'বোর্ডের মূল নোটিশ')} · ${link(n.attachmentUrl,'সংযুক্ত PDF')}</p><p class="college-note">${n.attachmentReviewed ? 'নোটিশ ও সংযুক্ত PDF পড়ে এই সংক্ষিপ্ত উল্লেখ করা হয়েছে; পরের সংশোধনীও মিলিয়ে দেখো।' : 'নোটিশের শিরোনাম ও সংযুক্তির লিংক দেখা হয়েছে; PDF-এর ভেতরের তথ্য এখানে যাচাই করা হয়নি।'}</p></article>`).join('')}</div>
  <details class="archive-contact"><summary>EIIN-এর অতিরিক্ত প্রাতিষ্ঠানিক সূত্র দেখো</summary><div><p>${link(evidence.url,evidence.title+' (PDF)')} · <time datetime="${esc(evidence.date)}">${esc(evidence.dateBn)}</time>। ${esc(evidence.reference)}-এ <span lang="en">${esc(evidence.institution)}</span> ও EIIN <strong>${esc(evidence.eiin)}</strong> উল্লিখিত। এটি ২০২৬ সালের নথি, ২০২৭ সালের কেন্দ্রের নিশ্চয়তা নয়।</p></div></details>
  <p class="archive-jumps">${link('https://sylhetboard.gov.bd/corner/hsc','বোর্ডের HSC কর্নারে পরের বিজ্ঞপ্তি দেখো')}<a href="teachers.html#board-teacher-evidence">শিক্ষকতথ্যের বোর্ড-সূত্র →</a></p>
</section>`;
}
function renderTeacherEvidence(input=data) {
  validate(input);
  return `<section class="teacher-section archive-section" id="board-teacher-evidence" aria-labelledby="board-teacher-evidence-title">
  <p class="archive-kicker">আর্কাইভের বাইরেও প্রাতিষ্ঠানিক সূত্র</p><h2 id="board-teacher-evidence-title">বোর্ডের ২০২৬ সালের নথিতে শিক্ষকতথ্য</h2>
  <p>সিলেট শিক্ষা বোর্ডের নিচের পরীক্ষক তালিকায় এই চারজনের প্রতিষ্ঠানের নাম <span lang="en">CHUNARUGHAT GOVT. COLLEGE</span> আছে। দেখানো পদবি নথির প্রকাশকালীন উল্লেখ—বর্তমান নিয়োগ, পদোন্নতি বা কর্মস্থলের নতুন ঘোষণা নয়।</p>
  <div class="archive-notices">${input.teacherEvidence.map(e=>`<article><p class="archive-kicker"><time datetime="${esc(e.date)}">${esc(e.dateBn)}</time> · নথির তারিখ</p><h3>${esc(e.title)}</h3><ul>${e.teachers.map(t=>`<li><a href="#${esc(t.id)}">${esc(t.name)}</a> — নথিতে ${esc(t.designation)}<br><span lang="en">${esc(t.sourceName)}</span></li>`).join('')}</ul><p>${link(e.url,'বোর্ডের মূল PDF দেখো')}</p></article>`).join('')}</div>
  <p class="archive-warning">মূল PDF-এ থাকা ব্যক্তিগত ইমেইল, পরীক্ষক কোড বা বাড়তি ফোন এখানে নতুন করে কপি করা হয়নি। বইভিত্তিক পরিচিতি ও যোগাযোগ বদলানো হয়নি; কোনো Facebook account-এর সঙ্গে এই নামগুলোকে অনুমান করে মেলানোও হয়নি।</p>
  <p><a href="college-info.html#board-updates">বোর্ডের বিজ্ঞপ্তি ও প্রাতিষ্ঠানিক তথ্য →</a></p>
</section>`;
}
function generate(check=false) {
  const stale=[];
  for (const [name,marker,render] of [['college-info.html','COLLEGE PUBLIC SOURCES',renderNotices],['teachers.html','TEACHER BOARD SOURCES',renderTeacherEvidence]]) {
    const file=path.join(root,'site',name),old=fs.readFileSync(file,'utf8'),next=replaceBlock(old,marker,render());
    if(next!==old){stale.push(name);if(!check)fs.writeFileSync(file,next);}
  }
  return stale;
}
if(require.main===module){const check=process.argv.includes('--check'),stale=generate(check);if(check&&stale.length){console.error('Stale public-source blocks: '+stale.join(', '));process.exitCode=1;}else console.log(check?'Dated board sources are up to date':`Updated ${stale.length} board-source pages`);}
module.exports={data,validate,renderNotices,renderTeacherEvidence,generate};
