'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const policy = require('../scripts/license-policy.cjs');
const {makeManifest} = require('../scripts/offline-manifest.cjs');
const {renderFooter} = require('../scripts/site-shell.cjs');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const sha256 = text => crypto.createHash('sha256').update(text).digest('hex');

test('permission-based notice is bilingual, prospective, scoped to authorized original rights and permits personal study', () => {
  const license = read('LICENSE');
  for (const text of ['সর্বস্বত্ব সংরক্ষিত', 'prior written permission', 'নিজের পড়াশোনা', 'Permitted without asking:',
    'official maintainer-provided app releases', "GitHub's Terms of Service", 'copy, republish or distribute',
    'modify it or create derivative', 'run or host it on another', 'use it commercially', 'WITHOUT WARRANTY']) assert.ok(license.includes(text), text);
  assert.match(license, /copyright holders control the necessary\nrights and have authorized/);
  assert.match(license, /NOT a claim\nthat every item in this mixed repository is ours or exclusively proprietary/);
  assert.match(license, /does not limit applicable law, public-domain information/);
  assert.ok(license.includes('https://chugc.cc.cd/'));
  assert.ok(license.includes(policy.repository + '/issues'));
  assert.doesNotMatch(license, /Every later version is covered by this notice|for those versions only/);
});

test('the exact legacy AGPL licence and pre-policy source are preserved without withdrawing any old grant', () => {
  const {license, legacy, notices} = policy.loadPolicy();
  assert.equal(policy.legacyCommit, '748c5037fbdaa6e5a6576a9baf5bf774c1e9733c');
  assert.equal(sha256(legacy), '8486a10c4393cee1c25392769ddd3b2d6c242d6ec7928e1414efff7dfb2f07ef');
  assert.match(legacy, /^\s+GNU AFFERO GENERAL PUBLIC LICENSE\n/);
  assert.match(legacy, /END OF TERMS AND CONDITIONS/);
  for (const text of ['existing and subsequent lawful recipients', 'not retroactively relicensed',
    'cannot withdraw an AGPL/GPL permission', 'automatically relicense inherited AGPL code',
    'those portions remain subject to their applicable original licence']) assert.ok(license.includes(text), text);
  for (const text of [policy.legacyCommit, policy.legacySha256, 'source-availability and copyleft obligations']) assert.ok(notices.includes(text), text);
  assert.ok(read('docs/app-beta3-builds.md').includes('Their original supplied licensing terms and exact package bytes remain unchanged.'));
});

test('third-party notices preserve real font files, upstream terms, source-derived material and public-domain rights', () => {
  const notices = read('THIRD-PARTY-NOTICES.txt');
  for (const file of ['site/assets/fonts/bengali-numerals.woff2', 'site/assets/fonts/OFL.txt', 'site/assets/fonts/OFL-noto-sans-bengali.txt',
    'docs/temp-content-sync.md', 'docs/ict-topic-mcq.md', 'docs/college-photo.md', 'docs/bangla-mcq.md']) {
    assert.ok(notices.includes(file), file); assert.ok(fs.existsSync(path.join(root, file)), file);
  }
  for (const text of ['Indian Type Foundry', 'The Noto Project Authors', 'SIL Open Font License 1.1', 'Apache License 2.0',
    'Electron and Chromium', 'WEBVIEW2-SDK-LICENSE.txt', 'No exclusive ownership', 'respective rights holders', 'source material, facts or public-domain information']) assert.ok(notices.toLowerCase().includes(text.toLowerCase()), text);
  assert.match(read('android/gradlew'), /SPDX-License-Identifier: Apache-2.0/);
  assert.match(read('site/assets/fonts/OFL.txt'), /Copyright \(c\) 2015 Indian Type Foundry/);
  assert.match(read('site/assets/fonts/OFL-noto-sans-bengali.txt'), /Copyright 2022 The Noto Project Authors/);
});

test('one deterministic, escaped script-free policy page contains exact notices and the full unmodified AGPL', () => {
  const texts = policy.loadPolicy(), html = policy.renderPolicy(texts);
  assert.equal(html, read(policy.output));
  assert.deepEqual(policy.generate({check: true}), []);
  assert.doesNotMatch(html, /<(?:script|form|iframe|video|audio)\b|\s(?:onclick|onerror|onload)=/i);
  assert.match(html, /<html lang="bn">/);
  assert.match(html, /id="legacy-license" lang="en"/);
  assert.ok(html.includes(policy.repository + '/tree/' + policy.legacyCommit));
  const unsafe = '<script>alert("do not execute")</script> & \'quote\'';
  const escaped = policy.renderPolicy({license: unsafe, notices: unsafe, legacy: unsafe});
  assert.doesNotMatch(escaped, /<script>/);
  assert.equal((escaped.match(/&lt;script&gt;/g) || []).length, 3);
  assert.equal((escaped.match(/&amp; &#39;quote&#39;/g) || []).length, 3);
  assert.match(escaped, /alert\(&quot;do not execute&quot;\)/);
});

test('generation detects notice drift without writing and refuses changes to the preserved legacy text', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'chugc-policy-test-'));
  try {
    for (const notice of policy.packageNotices) {
      const file = path.join(temporary, notice.source);
      fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, read(notice.source));
    }
    assert.deepEqual(policy.generate({root: temporary, check: true}), [policy.output]);
    assert.equal(fs.existsSync(path.join(temporary, policy.output)), false, 'check mode must not create files');
    assert.deepEqual(policy.generate({root: temporary}), [policy.output]);
    assert.deepEqual(policy.generate({root: temporary, check: true}), []);
    const before = fs.readFileSync(path.join(temporary, policy.output));
    fs.appendFileSync(path.join(temporary, 'LICENSE'), '\nTest-only notice edit.\n');
    assert.deepEqual(policy.generate({root: temporary, check: true}), [policy.output]);
    assert.deepEqual(fs.readFileSync(path.join(temporary, policy.output)), before);
    fs.appendFileSync(path.join(temporary, 'LICENSES/AGPL-3.0-legacy.txt'), '\nDo not alter the original.\n');
    assert.throws(() => policy.generate({root: temporary}), /preserve the exact pre-policy AGPL/);
  } finally { fs.rmSync(temporary, {recursive: true, force: true}); }
});

test('every shared footer links to the local offline notice outside the temporary credit group', () => {
  const footer = renderFooter(), link = '<a class="usage-license-link" href="assets/project-license.html">ব্যবহার ও লাইসেন্স</a>';
  assert.ok(footer.includes(link)); assert.ok(footer.indexOf(link) < footer.indexOf('id="temporary-credit"'));
  const pages = fs.readdirSync(path.join(root, 'site')).filter(file => file.endsWith('.html') && !file.startsWith('google'));
  assert.equal(pages.length, 37);
  for (const file of pages) {
    const html = read('site/' + file);
    assert.equal(html.split(link).length - 1, 1, file);
    assert.ok(html.includes(renderFooter()), file);
  }
  const manifest = makeManifest(path.join(root, 'site'));
  const entry = manifest.files.find(file => file.path === 'assets/project-license.html');
  assert.ok(entry); assert.equal(entry.sha256, sha256(read(policy.output)));
  assert.equal(entry.size, Buffer.byteLength(read(policy.output)));
  assert.deepEqual(JSON.parse(read('site/offline-manifest.json')), manifest);
});

test('current metadata and all desktop packages ship neutral names with policy, third-party and legacy notices', () => {
  const pkg = JSON.parse(read('desktop/package.json')), lock = JSON.parse(read('desktop/package-lock.json'));
  assert.equal(pkg.license, 'UNLICENSED'); assert.equal(pkg.private, true);
  assert.equal(lock.packages[''].license, pkg.license);
  assert.equal(lock.packages['node_modules/electron'].license, 'MIT', 'do not relabel dependency licences');
  const csproj = read('desktop-lite/windows/HscLite.csproj'), win = read('desktop-lite/windows/build.ps1');
  const linux = read('desktop-lite/linux/build-deb.sh');
  for (const notice of policy.packageNotices) {
    assert.ok(pkg.build.extraResources.some(file => file.from === '../' + notice.source && file.to === notice.file), notice.file);
    assert.ok(csproj.includes(`Include="../../${notice.source}" Link="${notice.file}"`), notice.file);
    assert.ok(win.includes(notice.source), notice.source); assert.ok(linux.includes(notice.source), notice.source);
  }
  for (const source of [JSON.stringify(pkg), csproj, win, read('scripts/lite-release.cjs'), read('desktop-lite/START-HERE.txt')]) assert.doesNotMatch(source, /LICENSE-GPL-3\.0\.txt|license":\s*"GPL-3\.0-or-later"/);
  assert.match(read('.gitattributes'), /^LICENSES\/\*\* text eol=lf$/m);
  assert.match(read('.gitattributes'), /^THIRD-PARTY-NOTICES\.txt text eol=lf$/m);
});

test('policy validation and CI stay read-only and retain private reporting without importing stale Android claims', () => {
  assert.ok(read('.github/workflows/pages.yml').includes('node scripts/license-policy.cjs --check'));
  const ci = read('.github/workflows/site-tests.yml');
  assert.ok(ci.includes("'LICENSE'")); assert.ok(ci.includes("'LICENSES/**'")); assert.ok(ci.includes("'THIRD-PARTY-NOTICES.txt'"));
  assert.ok(ci.includes('for suite in license-policy android web-linked'));
  assert.match(ci, /contents: read/);
  const security = read('SECURITY.md');
  assert.ok(security.includes('https://github.com/numb-netizen/Temp/security/advisories/new'));
  assert.ok(security.includes('release-signed')); assert.ok(security.includes('Windows Full/Lite এখনো unsigned'));
  assert.ok(security.includes('এই রিপোর নিজস্ব private reporting এখনো বন্ধ'));
  assert.ok(read('docs/licensing-policy.md').includes('a1d73686e479d0014276fb023f5b4110d0e4f147'));
});
