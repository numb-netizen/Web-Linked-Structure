'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=require('../scripts/college-public-sources.cjs');
const read=file=>fs.readFileSync(path.join(__dirname,'..','site',file),'utf8');
const clone=()=>JSON.parse(JSON.stringify(source.data));

test('only fetched official-board publications on/before the explicit review cutoff are promoted',()=>{
  source.validate(source.data);
  assert.equal(source.data.publicationCutoff,'2026-11-19');
  assert.deepEqual(source.data.boardNotices.map(n=>n.url),['https://sylhetboard.gov.bd/notices/2033','https://sylhetboard.gov.bd/notices/2031','https://sylhetboard.gov.bd/notices/2030','https://sylhetboard.gov.bd/notices/2029','https://sylhetboard.gov.bd/notices/2020']);
  const invalid=clone();invalid.boardNotices[0].date='2026-02-31';assert.throws(()=>source.validate(invalid),/future\/unreviewed/);
  const cutoff=clone();cutoff.publicationCutoff='2026-12-01';assert.throws(()=>source.validate(cutoff),/dated source review/);
  const replaced=clone();replaced.boardNotices[4].url='https://sylhetboard.gov.bd/notices/2040';assert.throws(()=>source.validate(replaced),/Unexpected board/);
  const future=clone();future.boardNotices[0].date='2026-11-25';assert.throws(()=>source.validate(future),/future/);
  const spoof=clone();spoof.boardNotices[0].url='https://sylhetboard.gov.bd.evil.example/notices/2033';assert.throws(()=>source.validate(spoof),/official-board/);
  const social=clone();social.verifiedTeacherSocialLinks.push('https://www.facebook.com/same-name');assert.throws(()=>source.validate(social),/unverified social/);
});

test('board notice summaries distinguish their year/cohort and never invent current fee/deadline/eligibility instructions',()=>{
  const html=source.renderNotices();
  assert.match(html,/id="board-updates"/);
  for(const text of ['স্বয়ংক্রিয় live feed','কলেজের নিজস্ব নতুন নোটিশের তালিকা নয়','HSC ২০২৭-এর চূড়ান্ত রুটিন নয়','মূল নথি, পরের সংশোধনী','এখনো সময় আছে বা সবাই আবেদনযোগ্য—এমন দাবি করা হচ্ছে না','একাদশ · ২০২৬–২৭ শিক্ষাবর্ষ'])assert.ok(html.includes(text),text);
  assert.match(html,/datetime="2026-11-19"/);assert.match(html,/datetime="2026-11-15"/);
  assert.doesNotMatch(html,/<form|<input|<iframe|<script|href="(?:tel:|mailto:)/i);
  assert.match(html,/তালিকার ক্রমিক ১৭৫–১৭৬/);assert.match(html,/১২৯৪১২/);
  assert.match(html,/২০২৭ সালের কেন্দ্রের নিশ্চয়তা নয়/);
});

test('attachment links and review depth are pinned; unread PDFs cannot be silently certified',()=>{
  const notices=source.data.boardNotices;
  assert.deepEqual(notices.map(n=>n.attachmentReviewed),[false,false,false,true,true]);
  for(const notice of notices){
    assert.ok(source.renderNotices().includes(`href="${notice.attachmentUrl}"`));
    const changed=clone();changed.boardNotices.find(n=>n.id===notice.id).attachmentUrl+='?redirect=elsewhere';
    assert.throws(()=>source.validate(changed),/attachment URL/);
  }
  const spoof=clone();spoof.boardNotices[0].attachmentUrl='https://sylhetboard.gov.bd.evil.example/document.pdf';assert.throws(()=>source.validate(spoof),/attachment URL/);
  const depth=clone();depth.boardNotices[0].attachmentReviewed=true;assert.throws(()=>source.validate(depth),/unreviewed attachment/);
  const duplicate=clone();duplicate.boardNotices[4]=duplicate.boardNotices[3];assert.throws(()=>source.validate(duplicate),/Unexpected board/);
  const html=source.renderNotices();
  for(const text of ['বোর্ড-নির্ধারিত ফির অতিরিক্ত অর্থ আদায় না করার নির্দেশনা','নতুন ফি, আবেদনের যোগ্যতা বা এখনো সময় আছে—এমন দাবি করা হয়নি','PDF-এর ভেতরের তথ্য এখানে যাচাই করা হয়নি','নোটিশ ও সংযুক্ত PDF পড়ে'])assert.ok(html.includes(text),text);
  assert.equal((html.match(/নোটিশ ও সংযুক্ত PDF পড়ে/g)||[]).length,2);
});

test('teacher evidence refers to four existing records and uses document dates, not assumed current appointments',()=>{
  const html=source.renderTeacherEvidence();
  for(const id of ['teacher-history-one','teacher-history-two','teacher-political-one','teacher-political-two'])assert.ok(html.includes(`href="#${id}"`));
  for(const text of ['MAHBUBA AKTER','MD. ROBIUL HOSSAIN','BABUL SHEIKH','TANVIR HASIB','প্রকাশকালীন উল্লেখ','বর্তমান নিয়োগ, পদোন্নতি বা কর্মস্থলের নতুন ঘোষণা নয়','বইভিত্তিক পরিচিতি ও যোগাযোগ বদলানো হয়নি'])assert.ok(html.includes(text),text);
  assert.match(html,/datetime="2026-08-07"/);assert.match(html,/datetime="2026-08-12"/);
  assert.doesNotMatch(html,/<img|<iframe|href="(?:tel:|mailto:|https:\/\/(?:www\.)?facebook\.com)/);
  assert.doesNotMatch(html,/@gmail|01924110872|01753847847|01624170920|1009|1011/,'no extra email/phone/examiner code copied from PDFs');
});

test('source schema rejects copying personal contacts, student results or examiner codes',()=>{
  for(const field of ['email','phone','mobile','studentResults','examinerCode','facebookAccount']){
    const bad=clone();bad.teacherEvidence[0].teachers[0][field]='not for this site';
    assert.throws(()=>source.validate(bad),/personal\/student/);
  }
});

test('new blocks are escaped, deterministic and linked reciprocally without replacing booklet/archive/gallery records',()=>{
  assert.deepEqual(source.generate(true),[]);
  const bad=clone();bad.teacherEvidence[0].teachers[0].sourceName='<script>x</script>';
  assert.match(source.renderTeacherEvidence(bad),/&lt;script&gt;x&lt;\/script&gt;/);
  const college=read('college-info.html'),teachers=read('teachers.html');
  assert.ok(college.includes(source.renderNotices()));assert.ok(teachers.includes(source.renderTeacherEvidence()));
  for(const id of ['photo-gallery','archive-info','college-contact'])assert.ok(college.includes(`id="${id}"`));
  assert.equal((teachers.match(/<details class="teacher-card" id=/g)||[]).length,14);
  assert.equal((teachers.match(/<details class="council-card">/g)||[]).length,4);
  assert.match(college,/href="teachers.html#board-teacher-evidence"/);
  assert.match(teachers,/href="college-info.html#board-updates"/);
  assert.match(read('index.html'),/href="college-info.html#board-updates"/);
  assert.match(teachers,/যাচাইকৃত Facebook\/profile link এখনো যোগ করা হয়নি/);
});
