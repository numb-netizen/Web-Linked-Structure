'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const downloads=require('../scripts/app-downloads.cjs');
const full=require('../scripts/app-release.cjs');
const lite=require('../scripts/lite-release.cjs');
const signed=require('../data/android-signed-release.json');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
function job(workflow,name){return workflow.split(`\n  ${name}:\n`)[1].split(/\n  [a-z][a-z-]+:\n/)[0];}

test('published beta.3 pointers identify the verified new source, not historical same-version candidates; archives remain reachable',()=>{
  assert.equal(downloads.checkPublishedDownloads(),downloads.published);
  assert.equal(full.config.version,'1.0.0-beta.3');assert.equal(full.config.android.versionCode,3);
  assert.equal(lite.config.version,full.config.version);
  assert.equal(signed.version,'1.0.0-beta.3');assert.equal(signed.android.versionCode,3);
  const record=require('../data/app-packages.json'),html=read('site/android-app.html');
  assert.equal(record.sourceCommit,'5e7d39aad85386b918d95ac781f14df92033160f');
  assert.notEqual(record.sourceCommit,'748c5037fbdaa6e5a6576a9baf5bf774c1e9733c');
  assert.equal(record.sourceCommit,signed.sourceCommit);assert.equal(record.releases.android.id,signed.releaseId);
  for(const kind of ['full','lite']){
    const publication=downloads.published[kind];assert.equal(publication.version,record.version);
    assert.equal(publication.sourceCommit,record.sourceCommit);assert.equal(publication.releaseId,record.releases[kind].id);
    for(const file of Object.values(publication.files))assert.ok(html.includes(downloads.downloadUrl(kind,file)));
    const future=structuredClone(downloads.published);future[kind].version='1.0.0-beta.999';
    assert.throws(()=>downloads.checkPublishedDownloads(future),'a future version bump alone cannot advance the public record');
  }
  for(const tag of ['study-portal-v1.0.0-beta.1','study-portal-lite-v1.0.0-beta.1','study-portal-v1.0.0-beta.2',
    'study-portal-lite-v1.0.0-beta.2','study-portal-v1.0.0-beta.2-android-signed'])assert.ok(html.includes('/releases/tag/'+tag));
  assert.equal(full.checkConfiguration(),full.config);assert.equal(lite.checkConfiguration(),lite.config);
});

test('published download records fail closed on wrong host/repository, tag, source, identity or future filenames',()=>{
  for(const change of [r=>r.schemaVersion=2,r=>r.repository='someone/else',r=>r.full.tag+='-other',r=>r.lite.sourceCommit='main',
    r=>r.full.releaseId=0,r=>r.full.files.android=full.config.android.file.replace('-android-debug.apk','-android-release.apk'),r=>r.lite.files.windows='https://example.org/app.zip',r=>r.full.files.secret='private.keystore']){
    const record=structuredClone(downloads.published);change(record);assert.throws(()=>downloads.checkPublishedDownloads(record));
  }
});

test('Full and Lite candidates always receive native-verified checksums/provenance before a separately authorized draft',()=>{
  for(const [file,native,artifact] of [['app-release.yml','validate, android, desktop','chugc-full-tested-candidate'],['desktop-lite.yml','validate, linux, windows','chugc-lite-tested-candidate']]){
    const workflow=read('.github/workflows/'+file),candidate=job(workflow,'candidate'),draft=job(workflow,'draft');
    assert.ok(candidate.includes(`needs: [${native}]`));assert.ok(candidate.includes('contents: read'));
    assert.ok(candidate.includes('--prepare release'));assert.match(candidate, /actions\/upload-artifact@[a-f0-9]{40} # v7\./);
    assert.ok(candidate.includes(`name: ${artifact}`));assert.ok(candidate.includes('retention-days: 30'));
    assert.doesNotMatch(candidate,/contents: write|gh release|secrets\.|prepare_release|^    if:/m);
    assert.ok(draft.includes('needs: candidate'));assert.ok(draft.includes('inputs.prepare_release'));
    assert.ok(draft.includes(`name: ${artifact}`));assert.match(draft,/--draft --prerelease/);
    assert.doesNotMatch(workflow,/--draft=false|--clobber|gh release delete/);
  }
});

test('app update preparation keeps stable identities, origins, profiles and the existing Android signer',()=>{
  assert.equal(full.config.android.applicationId,signed.android.applicationId);
  assert.equal(signed.android.certificateSha256,'b272f92a219ddaa5e9e3b9fc25a5a3d8544080e4bb381e0c7bbe858d301a8fc8');
  assert.ok(read('android/app/src/main/java/bd/edu/hsc2027/NavigationPolicy.java').includes('HOME = "https://hsc2027.de5.net/"'));
  assert.ok(read('desktop/package.json').includes('"appId": "bd.edu.chugc.studyportal.desktop"'));
  const windows=read('desktop-lite/windows/Program.cs');
  assert.ok(windows.includes('Origin = "https://chugc.cc.cd/"'));assert.ok(windows.includes('CHUGCStudyPortalLite'));
  assert.ok(windows.includes('IsWebMessageEnabled = false'));
  assert.ok(read('desktop-lite/linux/hsc-lite.py').includes('chugc-study-portal-lite'));
  assert.ok(read('site/assets/web-routes.js').includes('window.chrome.webview'));
  assert.ok(read('docs/app-beta3-builds.md').includes('not a new public release'));
});
