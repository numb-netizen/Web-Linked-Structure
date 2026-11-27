'use strict';
// One source for the script-free notice read by web users and all offline wrappers.
// Never edit the generated HTML or replace the preserved pre-policy AGPL text.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const repository = 'https://github.com/numb-netizen/Web-Linked-Structure';
const legacyCommit = '748c5037fbdaa6e5a6576a9baf5bf774c1e9733c';
const legacySha256 = '8486a10c4393cee1c25392769ddd3b2d6c242d6ec7928e1414efff7dfb2f07ef';
const output = 'site/assets/project-license.html';
const packageNotices = [
  {source: 'LICENSE', file: 'LICENSE.txt'},
  {source: 'THIRD-PARTY-NOTICES.txt', file: 'THIRD-PARTY-NOTICES.txt'},
  {source: 'LICENSES/AGPL-3.0-legacy.txt', file: 'LICENSE-AGPL-3.0-legacy.txt'},
];
const escape = text => String(text).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
function loadPolicy(root = ROOT) {
  const [license, notices, legacy] = packageNotices.map(({source}) => fs.readFileSync(path.join(root, source), 'utf8'));
  assert.equal(crypto.createHash('sha256').update(legacy).digest('hex'), legacySha256, 'preserve the exact pre-policy AGPL licence');
  return {license, notices, legacy};
}
function renderPolicy({license, notices, legacy}) {
  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<title>ব্যবহার ও লাইসেন্স · CHUGC Study Portal</title>
<link rel="stylesheet" href="style.css?v=3">
<link rel="stylesheet" href="numerals.css?v=1">
<style>
body{background:#f8f9fb;color:#172436}
.policy{width:min(100% - 32px,960px);margin-inline:auto;padding:36px 0 64px;overflow-wrap:anywhere}
.policy h1{color:inherit;font-size:clamp(1.8rem,5vw,2.6rem);line-height:1.4}
.policy h2{color:inherit;font-size:1.35rem;line-height:1.5}
.policy section{padding:24px 0 0}
.policy p{margin:16px 0;line-height:1.8}
.policy a{color:#075a58;text-decoration:underline;text-underline-offset:3px}
.policy .policy-home{display:inline-flex;align-items:center;min-height:44px}
.policy pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:.95rem;line-height:1.8;margin:0}
.policy details{border:1px solid #a4b8bd;border-radius:8px;padding:12px 16px;margin-top:12px}
.policy summary{display:flex;align-items:center;min-height:44px;cursor:pointer;font-weight:600}
.policy details[open] summary{margin-bottom:16px}
.policy a:focus-visible,.policy summary:focus-visible{outline:3px solid #075a58;outline-offset:4px}
@media(prefers-color-scheme:dark){body{background:#111b2a;color:#edf3fa}.policy a{color:#a7e7de}.policy a:focus-visible,.policy summary:focus-visible{outline-color:#a7e7de}}
@media print{body{background:#fff;color:#000}.policy{width:100%;padding:0}.policy details:not([open])>pre{display:block!important}.policy details::details-content{content-visibility:visible!important}.policy summary{break-after:avoid}}
</style>
</head>
<body>
<a class="skip-link" href="#policy">ব্যবহারনীতিতে যান</a>
<main class="policy" id="policy" tabindex="-1">
<a class="policy-home" href="../index.html">← হোমে ফিরুন</a>
<h1>ব্যবহার ও লাইসেন্স</h1>
<p>CHUGC Study Portal শিক্ষার্থীদের উদ্যোগ; কলেজের আনুষ্ঠানিক সাইট বা অ্যাপ নয়। নিচের নীতি শুধু প্রয়োজনীয় স্বত্ব ও অনুমোদন থাকা নতুন নিজস্ব অংশে প্রযোজ্য। পুরোনো লাইসেন্স ও অন্যদের উপাদানের অধিকার অক্ষত।</p>
<p>নিজের পড়াশোনায় সাইট ও অফিসিয়াল অ্যাপ ব্যবহার, লিংক শেয়ার এবং GitHub-এর শর্ত অনুযায়ী সেখানে দেখা/fork করা যায়। এই নীতির পরিধিতে আলাদা অনুমতি না থাকলে কপি, পরিবর্তন, পুনঃপ্রকাশ, অন্য সাইট/অ্যাপে ব্যবহার বা হোস্ট এবং বাণিজ্যিক ব্যবহারে আগাম লিখিত অনুমতি লাগে। এটি অন্য প্রযোজ্য লাইসেন্স বা আইনে পাওয়া অধিকার কমায় না।</p>
<p>এই পৃষ্ঠা JavaScript ছাড়াই ও bundled offline snapshot-এ পড়া যায়; কোনো ফর্ম, tracking বা স্বয়ংক্রিয় বাইরের request নেই। অনলাইনে <a href="${repository}">সোর্স সংগ্রহস্থল</a> ও <a href="${repository}/blob/main/docs/licensing-policy.md">পরিবর্তনের পরিধি</a> দেখা যায়।</p>
<section aria-labelledby="current-title">
<h2 id="current-title">পূর্ণ ব্যবহারনীতি <span lang="en">/ Current notice</span></h2>
<pre id="current-license">${escape(license)}</pre>
</section>
<section aria-labelledby="third-party-title">
<h2 id="third-party-title">অন্যদের উপাদান ও আগের অধিকার</h2>
<p>ফন্টের নিজস্ব <a href="fonts/OFL.txt" lang="en">Hind Siliguri OFL</a> ও <a href="fonts/OFL-noto-sans-bengali.txt" lang="en">Noto OFL</a> অক্ষত। অন্যের কাজকে আমাদের একক সম্পত্তি বলা হচ্ছে না।</p>
<details id="third-party"><summary>Third-party notices পড়ুন</summary><pre id="third-party-notices">${escape(notices)}</pre></details>
</section>
<section aria-labelledby="legacy-title">
<h2 id="legacy-title">আগের AGPL সংস্করণ</h2>
<p>নীতি পরিবর্তনের আগের <a href="${repository}/tree/${legacyCommit}">exact source snapshot</a> ও আগে বিতরণ করা build-এর সঙ্গে দেওয়া লাইসেন্স বহাল। এই নোটিশ পুরোনো release বা beta.3 candidate-কে retroactively relicence করে না। অনুমতি নেই এমন inherited AGPL অংশ ও অবদানেও আগের প্রযোজ্য শর্ত মানতে হবে।</p>
<details id="legacy"><summary>আগের সম্পূর্ণ GNU AGPL v3 পড়ুন</summary><pre id="legacy-license" lang="en">${escape(legacy)}</pre></details>
</section>
<section aria-labelledby="contact-title">
<h2 id="contact-title">অনুমতি ও নিরাপত্তা রিপোর্ট</h2>
<p>অনুমতির যোগাযোগ পূর্ণ নোটিশে দেওয়া আছে। সাধারণ <a href="${repository}/issues">GitHub Issue</a> প্রকাশ্য; ব্যক্তিগত তথ্য বা credentials দেবেন না। নিরাপত্তার দুর্বলতা <a href="https://github.com/numb-netizen/Temp/security/advisories/new">বিদ্যমান private report পথে</a> জানান (GitHub login প্রয়োজন); <a href="${repository}/blob/main/SECURITY.md">নিরাপত্তা নীতি</a> অনুসরণ করুন।</p>
</section>
</main>
</body>
</html>
`;
}
function generate({check = false, root = ROOT} = {}) {
  const expected = renderPolicy(loadPolicy(root)), file = path.join(root, output);
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === expected) return [];
  if (!check) { fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, expected); }
  return [output];
}
function checkPolicy() {
  assert.deepEqual(generate({check: true}), [], 'licence page is stale; run node scripts/license-policy.cjs');
}
module.exports = {repository, legacyCommit, legacySha256, packageNotices, output, loadPolicy, renderPolicy, generate, checkPolicy};
if (require.main === module) {
  try {
    const check = process.argv.includes('--check'), stale = generate({check});
    if (check && stale.length) { console.error('Licence page is stale. Run node scripts/license-policy.cjs'); process.exitCode = 1; }
    else console.log(check ? 'Licence page and preserved AGPL text match their sources.' : `Licence page updated: ${stale.length}`);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
