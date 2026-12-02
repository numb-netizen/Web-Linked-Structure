'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = require('../scripts/academic-public-sources.cjs');
const board = require('../scripts/college-public-sources.cjs');
const root = path.join(__dirname,'..');
const read = name => fs.readFileSync(path.join(root,'site',name),'utf8');
const clone = () => structuredClone(source.data);

test('academic evidence is for the 2025–26 admission cohort and retains a dated review ceiling', () => {
  source.validate(source.data);
  assert.equal(source.data.reviewDate,'2026-11-19');
  assert.equal(source.data.reviewDate,board.data.publicationCutoff);
  assert.equal(source.data.cohort,'২০২৫–২৬');
  assert.equal(source.data.catalogue.contentUpdatedAt,'2026-05-07');
  assert.equal(source.data.textbooks.length,5);
  for(const [field,value] of [['reviewDate','2026-12-01'],['cohort','২০২৬–২৭']]) {
    const bad=clone();bad[field]=value;assert.throws(()=>source.validate(bad),/date\/cohort/);
  }
  for(const date of ['2026-11-20','2026-02-31','2026-13-01','not-a-date']) {
    const bad=clone();bad.catalogue.contentUpdatedAt=date;assert.throws(()=>source.validate(bad),/Invalid or future/);
  }
  const footer=clone();footer.catalogue.contentUpdatedAt='2026-11-19';assert.throws(()=>source.validate(footer),/site-wide footer/);
});

test('exact official catalogue and book IDs are pinned, including original HTTP provenance', () => {
  const books=source.data.textbooks;
  assert.deepEqual(books.map(b=>b.id),['literature','supplementary','english','ict-bangla','ict-english']);
  assert.deepEqual(books.map(b=>b.subjectPage),['bangla','bangla','english','ict','ict']);
  for(const [index,book] of books.entries()) {
    const listed=new URL(book.listedUrl),viewer=new URL(book.viewerUrl);
    assert.equal(listed.protocol,index===0?'https:':'http:');
    assert.equal(viewer.protocol,'https:');
    assert.equal(viewer.href,book.listedUrl.replace(/^http:/,'https:'));
    for(const value of [book.viewerUrl.replace('drive.google.com','drive.google.com.evil.example'),book.viewerUrl+'&download=1',book.viewerUrl.replace('/view','/preview'),'http://drive.google.com/file/d/not-reviewed/view']) {
      const bad=clone();bad.textbooks[index].viewerUrl=value;assert.throws(()=>source.validate(bad),/exact reviewed/);
    }
  }
  const replaced=clone();replaced.textbooks[1].listedUrl=replaced.textbooks[1].viewerUrl;assert.throws(()=>source.validate(replaced),/exact reviewed/);
  const inventory=clone();inventory.textbooks.pop();assert.throws(()=>source.validate(inventory),/inventory/);
  const duplicate=clone();duplicate.textbooks[1]=duplicate.textbooks[0];assert.throws(()=>source.validate(duplicate),/exact reviewed/);
  for(const field of ['curriculumUrl','banglaNoticeUrl','boardHscUrl','collegeNoticeUrl']) {
    const bad=clone();bad[field]+='&login=not-allowed';assert.throws(()=>source.validate(bad),/official academic entry/);
  }
  const catalogue=clone();catalogue.catalogue.url='https://nctb.gov.bd.evil.example/book';assert.throws(()=>source.validate(catalogue),/NCTB catalogue/);
});

test('link discovery never silently certifies a complete syllabus, final exam routine or current college routine', () => {
  for(const field of ['syllabusAuditComplete','hsc2027FinalRoutineVerified','currentCollegeRoutineVerified','collegeDirectFetchVerified']) {
    assert.equal(source.data[field],false);
    for(const value of [true,'false',null]) {
      const bad=clone();bad[field]=value;assert.throws(()=>source.validate(bad),/evidence required/);
    }
  }
  for(const mutate of [d=>d.phone='not for this site',d=>d.textbooks[0].studentResults=[],d=>d.catalogue.script='<script>bad</script>']) {
    const bad=clone();mutate(bad);assert.throws(()=>source.validate(bad),/source\/privacy scope/);
  }
});

test('the public evidence section labels content date, review date, external books and incomplete scope separately', () => {
  const html=source.renderTextbooks();
  assert.match(html,/id="academic-sources" aria-labelledby="academic-sources-title"/);
  for(const text of ['২০২৫–২৬ শিক্ষাবর্ষে ভর্তিকৃত শিক্ষার্থী','কনটেন্ট হালনাগাদের তারিখ','datetime="2026-05-07"','datetime="2026-11-19"','বইগুলো নতুন প্রকাশের ঘোষণা নয়','বইয়ের লিংক পাওয়া মানে পূর্ণ সিলেবাস যাচাই নয়','বইগুলোর পুরো পাঠ ও সূচি পড়া যায়নি','দৃশ্যমান নির্বাচিত প্রস্তুতির বিষয়ের','Google Drive','স্ক্যান করতে না পারার সতর্কতা','সার্চে দেখা পুরোনো লেখাকে নতুন নোটিশ বলা হয়নি']) assert.ok(html.includes(text),text);
  assert.equal((html.match(/https:\/\/drive\.google\.com\/file\/d\//g)||[]).length,5);
  assert.doesNotMatch(html,/<(?:script|iframe|embed|object|form|input|img)\b|\sdownload(?:=|\s|>)/i);
  for(const match of html.matchAll(/<a\b[^>]*href="https:[^>]*>/g)) {
    assert.ok(match[0].includes('rel="noopener noreferrer"'));
    assert.ok(match[0].includes('referrerpolicy="no-referrer"'));
  }
});

test('each subject exposes only its books and links back to evidence without changing progress meaning', () => {
  for(const [subject,count] of [['bangla',2],['english',1],['ict',2]]) {
    const html=source.renderSubjectSources(subject),page=read(subject+'.html');
    assert.equal((html.match(/https:\/\/drive\.google\.com\/file\/d\//g)||[]).length,count,subject);
    assert.ok(page.includes(html),subject);
    assert.match(html,/href="college-info.html#academic-sources"/);
    assert.match(html,/পূর্ণ সিলেবাসের স্বীকৃতি দেয় না/);
    assert.doesNotMatch(html,/data-(?:chapter|subject)=|class="(?:chap|cnt)"|localStorage|fetch\(/);
    for(const book of source.data.textbooks) assert.equal(html.includes(book.viewerUrl),book.subjectPage===subject,book.id);
    assert.ok(source.renderTextbooks().includes(`href="${subject}.html#official-textbooks"`));
    assert.match(page,/syllabus.css\?v=2/);
  }
  assert.throws(()=>source.renderSubjectSources('bangla-2'),/Unknown textbook subject/);
});

test('routine status preserves booklet and proposed-news provenance without inventing an official 2027 decision', () => {
  const college=source.renderRoutineStatus('college'),hsc=source.renderRoutineStatus('hsc2027');
  for(const text of ['পৃষ্ঠা ৪৬','কার্যকর ক্লাস রুটিন কি না','সরাসরি খোলা যায়নি','টেবিল বা সময় বদলানো হয়নি']) assert.ok(college.includes(text),text);
  for(const text of ['সংবাদভিত্তিক সম্ভাব্য সূচি','চূড়ান্ত সরকারি রুটিন এই যাচাইয়ে নিশ্চিত করা যায়নি','HSC ২০২৬ সাপ্লিমেন্টারি','২০২৬–২৭ ভর্তি-শিক্ষাবর্ষ']) assert.ok(hsc.includes(text),text);
  assert.ok(read('college-routine.html').includes(college));assert.ok(read('hsc-2027-routine.html').includes(hsc));
  assert.throws(()=>source.renderRoutineStatus('final'),/Unknown routine/);
  assert.ok(read('college-routine.html').includes('assets/college-booklet/class-routine.jpg'));
  assert.ok(read('hsc-2027-routine.html').includes('এটি চূড়ান্ত রুটিন নয়'));
});

test('academic blocks are escaped, deterministic, reachable without JS and never include book downloads in the offline bundle', () => {
  assert.deepEqual(source.generate(true),[]);
  assert.ok(read('college-info.html').includes(source.renderTextbooks()));
  assert.ok(read('index.html').includes(source.renderPreview()));
  assert.match(read('college-info.html'),/href="#academic-sources"/);
  const dirty=clone();dirty.textbooks[0].title='<script>x</script>&"';
  const escaped=source.renderTextbooks(dirty);
  assert.match(escaped,/&lt;script&gt;x&lt;\/script&gt;&amp;&quot;/);
  assert.doesNotMatch(escaped,/<script>/);
  const manifest=require('../scripts/offline-manifest.cjs').makeManifest(path.join(root,'site')).files;
  assert.equal(manifest.length,127);
  assert.ok(manifest.some(f=>f.path==='college-info.html'));
  assert.ok(manifest.some(f=>f.path==='assets/syllabus.css'));
  assert.ok(manifest.every(f=>!/^https?:|\.pdf$|\/(?:literature|english-for-today)\.pdf$/i.test(f.path)));
});

test('Pages refuses stale academic evidence before generating an offline snapshot or uploading the site', () => {
  const workflow=fs.readFileSync(path.join(root,'.github/workflows/pages.yml'),'utf8');
  const check=workflow.indexOf('node scripts/academic-public-sources.cjs --check');
  assert.ok(check>0);
  assert.ok(check<workflow.indexOf('node scripts/offline-manifest.cjs site'));
  assert.ok(check<workflow.indexOf('uses: actions/upload-pages-artifact@'));
});
