// Manually reviewed official links, not a syllabus certification or a live notice scraper.
// node scripts/academic-public-sources.cjs [--check]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const data = require('../data/academic-public-sources.json');
const {replaceBlock} = require('./college-archive.cjs');
const root = path.resolve(__dirname, '..');
const REVIEW_DATE = '2026-11-19';
const CATALOGUE_URL = 'https://nctb.gov.bd/pages/static-pages/6922e145933eb65569e2b37b';
// Exact file IDs transcribed from the NCTB table. Four listed HTTP URLs are
// upgraded only to HTTPS; their host, file ID, path and query are unchanged.
const BOOKS = [
  ['literature', 'bangla', '1Bfyt8NADDsRtpNt--mdDDzc29EV5Nnsu', 'sharing', 'https:'],
  ['supplementary', 'bangla', '1-uzjMdBX2dDj9OJoBZMdUhG3kNyCxOWS', 'drive_link', 'http:'],
  ['english', 'english', '1H7XcLs60Lv-tZ22W1tq-7IeYzJvXqvnq', 'drive_link', 'http:'],
  ['ict-bangla', 'ict', '1u8XBDqaTmWk64_Zw_Xye9mcu_V0u4csv', 'drive_link', 'http:'],
  ['ict-english', 'ict', '1LbJrtKjddc9FE80RkNhYZbcSf1sGazlQ', 'drive_link', 'http:']
];
const SUBJECTS = {bangla: 'বাংলার প্রস্তুতি', english: 'English-এর প্রস্তুতি', ict: 'ICT-এর প্রস্তুতি'};
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const external = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(label)} ↗</a>`;
function exactKeys(value, keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).sort().join('|') !== [...keys].sort().join('|')) throw Error('Unexpected academic-source fields; review source/privacy scope first');
}
function dateOnOrBefore(value, cutoff) {
  const parsed = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0,10) !== value || value > cutoff) throw Error('Invalid or future academic-source date');
}
function validate(input) {
  exactKeys(input, ['schemaVersion','reviewDate','reviewDateBn','cohort','catalogue','textbooks','curriculumUrl','banglaNoticeUrl','boardHscUrl','syllabusAuditComplete','hsc2027FinalRoutineVerified','currentCollegeRoutineVerified','collegeNoticeUrl','collegeDirectFetchVerified']);
  if (input.schemaVersion !== 1 || input.reviewDate !== REVIEW_DATE || input.reviewDateBn !== '১৯ নভেম্বর ২০২৬' || input.cohort !== '২০২৫–২৬') throw Error('Review date/cohort changes require a new dated source audit');
  exactKeys(input.catalogue, ['title','url','contentUpdatedAt','contentUpdatedAtBn']);
  dateOnOrBefore(input.catalogue.contentUpdatedAt, input.reviewDate);
  if (input.catalogue.url !== CATALOGUE_URL || input.catalogue.contentUpdatedAt !== '2026-05-07' || input.catalogue.contentUpdatedAtBn !== '৭ মে ২০২৬' || !input.catalogue.title) throw Error('Unexpected NCTB catalogue/date; do not use a site-wide footer date');
  if (!Array.isArray(input.textbooks) || input.textbooks.length !== BOOKS.length) throw Error('Review changed textbook inventory');
  input.textbooks.forEach((book, index) => {
    exactKeys(book, ['id','title','subjectPage','listedUrl','viewerUrl']);
    const [id, subject, fileId, query, scheme] = BOOKS[index];
    const url = `https://drive.google.com/file/d/${fileId}/view?usp=${query}`;
    if (book.id !== id || book.subjectPage !== subject || !book.title || book.viewerUrl !== url || book.listedUrl !== url.replace('https:',scheme)) throw Error('Only the exact reviewed NCTB-listed book URLs/IDs are allowed');
  });
  const official = {
    curriculumUrl: 'https://nctb.gov.bd/pages/files/6922dbc6933eb65569e0c702',
    banglaNoticeUrl: 'https://nctb.gov.bd/pages/notices/695b9e5235ce18e1c05af63d',
    boardHscUrl: 'https://sylhetboard.gov.bd/corner/hsc',
    collegeNoticeUrl: 'https://chugc.edu.bd/?page_id=17'
  };
  for (const [field, url] of Object.entries(official)) if (input[field] !== url) throw Error('Only reviewed official academic entry points are allowed');
  for (const field of ['syllabusAuditComplete','hsc2027FinalRoutineVerified','currentCollegeRoutineVerified','collegeDirectFetchVerified']) if (input[field] !== false) throw Error('Readable attachments/current college evidence required before changing unverified status');
  return input;
}
function renderTextbooks(input = data) {
  validate(input);
  return `<section class="college-section archive-section" id="academic-sources" aria-labelledby="academic-sources-title">
  <p class="archive-kicker">NCTB · ${esc(input.cohort)} শিক্ষাবর্ষ</p><h2 id="academic-sources-title">পাঠ্যবইয়ের মূল লিংক ও যাচাইয়ের সীমা</h2>
  <p>HSC ২০২৭-এর লক্ষ্য ব্যাচ: <strong>${esc(input.cohort)} শিক্ষাবর্ষে ভর্তিকৃত শিক্ষার্থী</strong>। ${external(input.catalogue.url,'NCTB-এর এই শিক্ষাবর্ষের পাঠ্যবইয়ের তালিকা')}-তে নিচের পাঁচটি বই আছে। তালিকার পাতায় কনটেন্ট হালনাগাদের তারিখ <time datetime="${esc(input.catalogue.contentUpdatedAt)}">${esc(input.catalogue.contentUpdatedAtBn)}</time>; এই সাইটে সূত্র মিলিয়ে দেখা <time datetime="${esc(input.reviewDate)}">${esc(input.reviewDateBn)}</time>। এটি বইগুলো নতুন প্রকাশের ঘোষণা নয়।</p>
  <div class="archive-warning"><p><strong>বইয়ের লিংক পাওয়া মানে পূর্ণ সিলেবাস যাচাই নয়।</strong> বইগুলোর পুরো পাঠ ও সূচি পড়া যায়নি; কোনো বিষয়ের সম্পূর্ণ HSC ২০২৭ পাঠ্যসূচি বা পত্রভিত্তিক অধ্যায় এই যাচাইয়ে নিশ্চিত হয়নি। সাইটের চেকলিস্ট ও অগ্রগতি শুধু দৃশ্যমান নির্বাচিত প্রস্তুতির বিষয়ের।</p><p>নিচের লিংকগুলো বাইরের Google Drive-এ খুলবে; বই বড় হওয়ায় Drive স্ক্যান করতে না পারার সতর্কতা দেখাতে পারে। এখানে বই আপলোড, স্বয়ংক্রিয় ডাউনলোড বা অফলাইনে সংরক্ষণ করা হয়নি; কেবল NCTB-এর দেওয়া লিংক দেখানো হচ্ছে।</p></div>
  <div class="archive-notices">${input.textbooks.map(book => `<article><h3>${esc(book.title)}</h3><p>${external(book.viewerUrl,'NCTB তালিকার বইটি খোলো')}</p><a href="${esc(book.subjectPage)}.html#official-textbooks">${esc(SUBJECTS[book.subjectPage])} →</a></article>`).join('')}</div>
  <details class="archive-contact"><summary>কোন তথ্য এখনো যাচাই বাকি?</summary><div><p>${external(input.banglaNoticeUrl,'বাংলা প্রথম পত্রের NCTB নোটিশ')} ও ${external(input.curriculumUrl,'উচ্চমাধ্যমিক শিক্ষাক্রমের পাতা')}-র সংযুক্তির পূর্ণ বিষয়বস্তু এই যাচাইয়ে পড়া যায়নি। শুধু পাতার শিরোনাম দিয়ে অধ্যায়ের তালিকা নিশ্চিত করা হয়নি।</p><p>কলেজের পুরোনো অফিসিয়াল সাইট সরাসরি খোলা যায়নি। সার্চে দেখা পুরোনো লেখাকে নতুন নোটিশ বলা হয়নি; নতুন কার্যকর ক্লাস রুটিনও এই সূত্র থেকে নিশ্চিত করা যায়নি। ${external(input.collegeNoticeUrl,'কলেজের নোটিশ পাতা (নাও খুলতে পারে)')}।</p></div></details>
  <p class="archive-jumps"><a href="#board-updates">বোর্ডের বিজ্ঞপ্তি ও পরীক্ষার সাল মিলিয়ে দেখো ↓</a><a href="college-routine.html#routine-source-status">বইভিত্তিক ক্লাস রুটিন ও তার সীমা →</a><a href="hsc-2027-routine.html#routine-source-status">সম্ভাব্য পরীক্ষার রুটিন · চূড়ান্ত নয় →</a><a href="tracker.html">নির্বাচিত বিষয়ের অগ্রগতি →</a></p>
</section>`;
}
function renderSubjectSources(subject, input = data) {
  validate(input);
  if (!Object.hasOwn(SUBJECTS, subject)) throw Error('Unknown textbook subject');
  const books = input.textbooks.filter(book => book.subjectPage === subject);
  return `<aside class="tip public-study-source" id="official-textbooks" aria-labelledby="official-textbooks-title">
  <h2 id="official-textbooks-title">NCTB-এর ${esc(input.cohort)} শিক্ষাবর্ষের পাঠ্যবই</h2>
  <ul>${books.map(book => `<li>${external(book.viewerUrl,book.title)}</li>`).join('')}</ul>
  <p>${external(input.catalogue.url,'মূল সরকারি তালিকা')} · সূত্র মিলিয়ে দেখা <time datetime="${esc(input.reviewDate)}">${esc(input.reviewDateBn)}</time>। বইগুলো বাইরের Drive-এ খুলবে; স্বয়ংক্রিয় ডাউনলোড বা অফলাইন কপি নেই। বইয়ের পূর্ণ পাঠ ও সূচি পড়ে যাচাই করা যায়নি; এগুলো এই চেকলিস্টকে পূর্ণ সিলেবাসের স্বীকৃতি দেয় না। <a href="college-info.html#academic-sources">যাচাইয়ের বিস্তারিত ও সীমা →</a></p>
</aside>`;
}
function renderRoutineStatus(kind, input = data) {
  validate(input);
  if (!['college','hsc2027'].includes(kind)) throw Error('Unknown routine source kind');
  const explanation = kind === 'college'
    ? `নিচের টেবিল আগের কলেজ-বইয়ের পৃষ্ঠা ৪৬ থেকে নেওয়া। বর্তমানে এটিই কার্যকর ক্লাস রুটিন কি না, এই যাচাইয়ে নিশ্চিত করা যায়নি; কলেজের পুরোনো অফিসিয়াল সাইট সরাসরি খোলা যায়নি। নতুন রুটিন হিসেবে টেবিল বা সময় বদলানো হয়নি। ${external(input.collegeNoticeUrl,'কলেজের নোটিশ পাতা (নাও খুলতে পারে)')} ও কলেজের সরাসরি নির্দেশনার সঙ্গে মিলিয়ে নাও।`
    : `এই পাতায় আগের সংবাদভিত্তিক সম্ভাব্য সূচি আছে; HSC ২০২৭-এর চূড়ান্ত সরকারি রুটিন এই যাচাইয়ে নিশ্চিত করা যায়নি। নিচের সংবাদসূত্রকে সরকারি বোর্ড-ঘোষণা বলা হচ্ছে না। HSC ২০২৬ সাপ্লিমেন্টারি পরীক্ষার রুটিন বা ২০২৬–২৭ ভর্তি-শিক্ষাবর্ষের নোটিশ এই ব্যাচের রুটিন নয়। ${external(input.boardHscUrl,'বোর্ডের HSC কর্নারে মূল বিজ্ঞপ্তি দেখো')}।`;
  return `<aside class="info-panel" id="routine-source-status" aria-label="রুটিনের সূত্র যাচাইয়ের সীমা"><p><strong>সূত্র মিলিয়ে দেখা: <time datetime="${esc(input.reviewDate)}">${esc(input.reviewDateBn)}</time> · যাচাইয়ের সীমা</strong></p><p>${explanation}</p><p><a href="college-info.html#academic-sources">পাঠ্যবইয়ের সরকারি লিংক ও অন্য সূত্রের যাচাই →</a></p></aside>`;
}
function renderPreview(input = data) {
  validate(input);
  return `<p class="portal-availability-note" id="verified-study-sources"><a href="college-info.html#academic-sources">NCTB-এর ${esc(input.cohort)} শিক্ষাবর্ষের বাংলা, English ও ICT বইয়ের মূল লিংক →</a> · তালিকা পাওয়া গেছে, পূর্ণ সিলেবাস যাচাই এখনো বাকি।</p>`;
}
function generate(check = false) {
  const blocks = [
    ['college-info.html','ACADEMIC PUBLIC SOURCES',renderTextbooks()],
    ['index.html','ACADEMIC SOURCE PREVIEW',renderPreview()],
    ...Object.keys(SUBJECTS).map(subject => [`${subject}.html`,'SUBJECT TEXTBOOK SOURCES',renderSubjectSources(subject)]),
    ['college-routine.html','ROUTINE SOURCE STATUS',renderRoutineStatus('college')],
    ['hsc-2027-routine.html','ROUTINE SOURCE STATUS',renderRoutineStatus('hsc2027')]
  ];
  const stale = [];
  for (const [name, marker, rendered] of blocks) {
    const file = path.join(root,'site',name), old = fs.readFileSync(file,'utf8'), next = replaceBlock(old,marker,rendered);
    if (next !== old) { stale.push(name); if (!check) fs.writeFileSync(file,next); }
  }
  return stale;
}
if (require.main === module) {
  const check = process.argv.includes('--check'), stale = generate(check);
  if (check && stale.length) { console.error('Stale academic-source blocks: '+stale.join(', ')); process.exitCode = 1; }
  else console.log(check ? 'Reviewed academic-source blocks are up to date' : `Updated ${stale.length} academic-source pages`);
}
module.exports = {data, validate, renderTextbooks, renderSubjectSources, renderRoutineStatus, renderPreview, generate};
