'use strict';
// Mirror exactly five CURRENT, already published/tested installers to GHCR.
// This is a download-only OCI artifact, NOT a runnable container or an npm app.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const {execFileSync, spawnSync} = require('node:child_process');
const config = require('../data/app-release.json');
const lite = require('../data/lite-release.json');
const signed = require('../data/android-signed-release.json');
const {packageNotices} = require('./license-policy.cjs');
const root = path.resolve(__dirname, '..');
const repository = 'numb-netizen/Web-Linked-Structure';
const registry = 'ghcr.io/numb-netizen/web-linked-structure-apps';
const artifactType = 'application/vnd.chugc.study-portal.installers.v1';
const workflows = {android:'android-signing.yml', full:'app-release.yml', lite:'desktop-lite.yml'};
const kinds = Object.keys(workflows);
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
function command(file, args, options = {}) {
  try { return execFileSync(file, args, {encoding:'utf8', maxBuffer:32 * 1024 ** 2, ...options}); }
  catch { throw Error(`${file} failed; publication stopped without printing tokens or signed download URLs.`); }
}
const api = endpoint => JSON.parse(command('gh', ['api', endpoint]));
async function digest(file) {
  const sum=crypto.createHash('sha256');
  for await (const bytes of fs.createReadStream(file)) sum.update(bytes);
  return sum.digest('hex');
}
function inputs(env) {
  assert.match(env.SOURCE_COMMIT || '', /^[a-f0-9]{40}$/);
  const runs={};
  for (const kind of kinds) { const id=env[`${kind.toUpperCase()}_RUN`]; assert.match(id || '', /^[1-9][0-9]*$/); runs[kind]=id; }
  assert.equal(config.version,lite.version);
  return {sourceCommit:env.SOURCE_COMMIT, version:config.version, runs};
}
function manualContext(env) {
  assert.equal(env.GITHUB_ACTIONS,'true'); assert.equal(env.GITHUB_REPOSITORY,repository);
  assert.equal(env.GITHUB_REF,'refs/heads/main'); assert.equal(env.GITHUB_EVENT_NAME,'workflow_dispatch');
  assert.equal(env.GITHUB_WORKFLOW_REF,`${repository}/.github/workflows/app-packages.yml@refs/heads/main`);
}
function operationMode(env) {
  assert.ok(['publish','verify_existing'].includes(env.PACKAGE_MODE));
  if (env.PACKAGE_MODE==='publish') assert.equal(env.CONFIRM_PACKAGE_PUBLISH,'true','Explicit publication approval required.');
  return env.PACKAGE_MODE;
}
function names(kind, version=config.version) {
  const full=`CHUGC-Study-Portal-${version}`, light=`CHUGC-Study-Portal-Lite-${version}`;
  if (kind==='android') return [`${full}-android-release.apk`,'ANDROID-VERIFICATION.txt','ANDROID-SIGNING-CERT.der','BUILD-INFO.json','SHA256SUMS.txt'];
  if (kind==='full') return [`${full}-android-debug.apk`,`${full}-windows-x64-setup.exe`,`${full}-linux-x86_64.AppImage`,'ANDROID-VERIFICATION.txt','BUILD-INFO.json','SHA256SUMS.txt'];
  assert.equal(kind,'lite');
  return [`${light}-windows-x64.zip`,`${light}-linux.deb`,'BUILD-INFO.json','TEST-RESULTS.json','SHA256SUMS.txt','START-HERE.txt'];
}
const tagFor = (kind,version) => `study-portal-${kind==='lite'?'lite-':''}v${version}${kind==='android'?'-android-signed':''}`;
function validateRun(run, jobResponse, kind, expected) {
  assert.equal(run.path,`.github/workflows/${workflows[kind]}`);
  assert.equal(run.repository.full_name,repository); assert.equal(run.head_branch,'main');
  assert.equal(String(run.id),expected.runs[kind]); assert.equal(run.head_sha,expected.sourceCommit);
  assert.equal(run.status,'completed'); assert.equal(run.conclusion,'success');
  if (kind==='android') assert.equal(run.event,'workflow_dispatch','Only protected manual signing produces a release APK.');
  const jobs=jobResponse.jobs;
  assert.equal(jobResponse.total_count,jobs.length,'Refuse truncated native job evidence.');
  const required=kind==='android'?['check','release-test','sign','install']:kind==='full'?['validate','android','candidate']:['validate','linux','windows','candidate'];
  for (const name of required) assert.equal(jobs.find(job=>job.name===name)?.conclusion,'success',`${kind}: ${name} must pass.`);
  if (kind==='full') assert.equal(jobs.filter(job=>job.name.startsWith('desktop (') && job.conclusion==='success').length,2);
  for (const job of jobs) assert.ok(job.conclusion==='success' || (job.name==='draft' && job.conclusion==='skipped'),'No pending/failed native job may be substituted.');
}
function validateRelease(release, kind, expected) {
  assert.equal(release.tag_name,tagFor(kind,expected.version));
  assert.equal(release.target_commitish,expected.sourceCommit,'Release target must be the producing source.');
  assert.equal(release.draft,false,'Publish and review native Releases separately before mirroring them.');
  assert.equal(release.prerelease,true);
  assert.ok(Number.isSafeInteger(release.id) && release.id>0);
  assert.deepEqual(release.assets.map(item=>item.name).sort(),names(kind,expected.version).sort(),'Only the exact public asset allowlist is accepted.');
  for (const asset of release.assets) {
    assert.match(asset.digest || '',/^sha256:[a-f0-9]{64}$/,'GitHub-reported SHA-256 is required.');
    assert.ok(Number.isSafeInteger(asset.size) && asset.size>0 && asset.size<2*1024**3);
    assert.equal(asset.state,'uploaded');
  }
}
async function verifyFiles(directory, assets) {
  assert.deepEqual(fs.readdirSync(directory).sort(),assets.map(item=>item.name).sort(),'No missing, extra or private staging file.');
  for (const asset of assets) {
    const file=path.join(directory,asset.name), stat=fs.lstatSync(file);
    assert.ok(stat.isFile() && !stat.isSymbolicLink()); assert.equal(stat.size,asset.size);
    assert.equal('sha256:'+await digest(file),asset.digest,`${asset.name}: GitHub asset digest mismatch.`);
  }
  const checked=new Set(), sums=fs.readFileSync(path.join(directory,'SHA256SUMS.txt'),'utf8');
  assert.ok(sums.endsWith('\n'));
  for (const line of sums.trimEnd().split('\n')) {
    const match=/^([a-f0-9]{64})  ([A-Za-z0-9_.-]+)$/.exec(line);
    assert.ok(match,'Unsafe or invalid checksum line.');
    const [,sum,name]=match;
    assert.ok(name!=='SHA256SUMS.txt' && !checked.has(name)); checked.add(name);
    const asset=assets.find(item=>item.name===name); assert.ok(asset,'Checksum names an unexpected file.');
    assert.equal(asset.digest,'sha256:'+sum,'Release checksums must match GitHub digests.');
  }
  assert.deepEqual([...checked].sort(),assets.map(item=>item.name).filter(name=>name!=='SHA256SUMS.txt').sort());
}
function validateBuild(info, kind, expected, assets) {
  assert.equal(info.schemaVersion,1); assert.equal(info.repository,repository);
  assert.equal(info.sourceCommit,expected.sourceCommit); assert.equal(info.version,expected.version);
  assert.equal(info.workflowRun,`https://github.com/${repository}/actions/runs/${expected.runs[kind]}`);
  const artifactRecord = item => {
    const asset=assets.find(asset=>asset.name===item.file); assert.ok(asset);
    assert.equal(item.sha256,asset.digest.slice(7)); assert.equal(item.bytes,asset.size);
  };
  if (kind==='android') {
    assert.equal(info.file,names(kind,expected.version)[0]);
    assert.equal(info.sha256,assets.find(asset=>asset.name===info.file).digest.slice(7));
    for (const key of ['applicationId','versionCode','minSdk']) assert.equal(info.android[key],config.android[key]);
    assert.equal(info.android.debuggable,false); assert.equal(info.android.debugSigned,false);
    assert.equal(info.android.certificateSha256,signed.android.certificateSha256,'Never rotate the persistent Android key.');
    assert.equal(assets.find(asset=>asset.name==='ANDROID-SIGNING-CERT.der').digest,'sha256:'+signed.android.certificateSha256);
    assert.equal(info.releasePayloadTests.releaseOfflineInstrumentation,'passed');
    assert.equal(info.releasePayloadTests.sourceCommit,expected.sourceCommit);
    assert.equal(info.releasePayloadTests.signer,'throwaway-test-key');
    assert.equal(info.automaticProgressMigration,false);
  } else {
    assert.equal(info.automaticBinaryUpdates,false); assert.equal(info.windows.authenticodeSigned,false);
    assert.equal(info.artifacts.length,kind==='full'?3:2);
    assert.deepEqual(info.artifacts.map(item=>item.file).sort(),names(kind,expected.version).filter(name=>/\.(?:apk|exe|AppImage|zip|deb)$/.test(name)).sort());
    for (const item of info.artifacts) artifactRecord(item);
    if (kind==='full') assert.equal(info.android.debugSigned,true,'The Full archive APK must remain honestly debug-labeled.');
    else { assert.equal(info.bundledBrowserEngine,false); assert.equal(info.bundledFrameworkRuntime,false); }
  }
}
function readJson(file) { return JSON.parse(fs.readFileSync(file,'utf8')); }
async function stage(directory, expected) {
  const mode=operationMode(process.env);
  command('git',['merge-base','--is-ancestor',expected.sourceCommit,'HEAD'],{cwd:root});
  if (mode==='publish') command('git',['diff','--exit-code',expected.sourceCommit,'HEAD','--','site','android','desktop','desktop-lite','LICENSE','LICENSES',
    'THIRD-PARTY-NOTICES.txt','data/app-release.json','data/lite-release.json','scripts/license-policy.cjs','scripts/offline-manifest.cjs'],{cwd:root});
  const website=api(`repos/${repository}/actions/workflows/site-tests.yml/runs?head_sha=${expected.sourceCommit}&status=success&per_page=100`);
  assert.ok(website.workflow_runs.some(run=>run.head_sha===expected.sourceCommit && run.head_branch==='main'
    && run.status==='completed' && run.conclusion==='success'),'Exact-source main website regression must pass.');
  fs.mkdirSync(directory,{recursive:false});
  // Verify historical bytes against their EXACT producing snapshot, not a later
  // download-page update. Publication still rejects changed packaged inputs above.
  const nativeRoot=path.join(directory,'native-source'), archive=path.join(directory,'native-source.tar');
  fs.mkdirSync(nativeRoot);
  fs.writeFileSync(archive,command('git',['archive','--format=tar',expected.sourceCommit],
    {cwd:root,encoding:null,maxBuffer:128*1024**2}));
  command('tar',['-xf',archive,'-C',nativeRoot]);
  require(path.join(nativeRoot,'scripts/app-release.cjs')).checkConfiguration();
  require(path.join(nativeRoot,'scripts/lite-release.cjs')).checkConfiguration();
  const bundle=path.join(directory,'bundle'); fs.mkdirSync(bundle);
  const records={}, files=[];
  const add = (source, name) => { assert.match(name,/^[A-Za-z0-9_.-]+$/); fs.copyFileSync(source,path.join(bundle,name),fs.constants.COPYFILE_EXCL); };
  for (const kind of kinds) {
    const run=api(`repos/${repository}/actions/runs/${expected.runs[kind]}`);
    const jobs=api(`repos/${repository}/actions/runs/${expected.runs[kind]}/jobs?filter=latest&per_page=100`);
    validateRun(run,jobs,kind,expected);
    const release=api(`repos/${repository}/releases/tags/${tagFor(kind,expected.version)}`);
    validateRelease(release,kind,expected);
    let object=api(`repos/${repository}/git/ref/tags/${release.tag_name}`).object;
    for (let depth=0;object.type==='tag' && depth<3;depth++) object=api(`repos/${repository}/git/tags/${object.sha}`).object;
    assert.equal(object.type,'commit'); assert.equal(object.sha,expected.sourceCommit,'Never retarget a native tag.');
    const destination=path.join(directory,kind); fs.mkdirSync(destination);
    command('gh',['release','download',release.tag_name,'--repo',repository,'--dir',destination]);
    await verifyFiles(destination,release.assets);
    const info=readJson(path.join(destination,'BUILD-INFO.json'));
    validateBuild(info,kind,expected,release.assets);
    if (kind==='android') {
      // Reverify the PUBLIC non-debuggable APK/certificate/payload. No signing secrets.
      command('python3',['scripts/android_signing.py','verify-output','--directory',destination,
        '--fingerprint',signed.android.certificateSha256],{cwd:nativeRoot,env:{...process.env,GITHUB_SHA:expected.sourceCommit}});
      for (const file of [info.file,'ANDROID-VERIFICATION.txt','ANDROID-SIGNING-CERT.der']) add(path.join(destination,file),file);
    } else if (kind==='full') {
      for (const item of info.artifacts.filter(item=>item.platform!=='android')) add(path.join(destination,item.file),item.file);
    } else {
      const {verifyWindowsTree,verifyLinuxPackage,verifyReport}=require(path.join(nativeRoot,'scripts/lite-release.cjs'));
      const windowsTree=path.join(directory,'windows-tree'); fs.mkdirSync(windowsTree);
      // Native candidate verification already rejected traversal/symlinks; recheck before extraction too.
      const entries=command('unzip',['-Z1',path.join(destination,lite.windows.file)]).trim().split(/\r?\n/);
      for (const name of entries) assert.ok(name && !name.startsWith('/') && !name.includes('\\') && !name.split('/').some(part=>part==='..' || part.startsWith('.')));
      command('unzip',['-q',path.join(destination,lite.windows.file),'-d',windowsTree]);
      verifyWindowsTree(windowsTree); verifyLinuxPackage(path.join(destination,lite.linux.file));
      const results=readJson(path.join(destination,'TEST-RESULTS.json'));
      assert.equal(results.tests.length,2);
      assert.deepEqual(results.tests.map(item=>item.platform).sort(),['linux','windows']);
      for (const result of results.tests) {
        assert.equal(result.sourceCommit,expected.sourceCommit); assert.equal(result.workflowRun,info.workflowRun);
        const tested=info.artifacts.find(item=>item.platform===result.platform);
        assert.deepEqual(result.artifact,{file:tested.file,bytes:tested.bytes,sha256:tested.sha256});
        verifyReport(result.firstLaunch,result.platform,false); verifyReport(result.afterRestart,result.platform,true);
      }
      for (const item of info.artifacts) add(path.join(destination,item.file),item.file);
      add(path.join(destination,'TEST-RESULTS.json'),'LITE-TEST-RESULTS.json');
      add(path.join(destination,'START-HERE.txt'),'LITE-START-HERE.txt');
    }
    add(path.join(destination,'BUILD-INFO.json'),`${kind.toUpperCase()}-BUILD-INFO.json`);
    records[kind]={releaseId:release.id,tag:release.tag_name,url:release.html_url,workflowRun:info.workflowRun,
      assets:release.assets.map(asset=>({file:asset.name,bytes:asset.size,sha256:asset.digest.slice(7)}))};
  }
  for (const notice of packageNotices) {
    fs.writeFileSync(path.join(bundle,notice.file),command('git',['show',`${expected.sourceCommit}:${notice.source}`],{cwd:root}));
  }
  fs.writeFileSync(path.join(bundle,'README.txt'),`CHUGC Study Portal ${expected.version} — DOWNLOAD-ONLY installer bundle\n\nThis OCI artifact is not a Docker application: do not docker run it.\nIt contains exactly five installers: signed Android; unsigned Windows Full/Lite; Linux Full/Lite.\nOrdinary downloads and installation instructions: https://chugc.cc.cd/android-app/\nVerify every file: sha256sum -c SHA256SUMS.txt\nWindows: Get-FileHash <file> -Algorithm SHA256, compare SHA256SUMS.txt.\n\nKeep existing app data/progress; do not uninstall or clear data to update.\nOld debug Android keys differ; a release-signed APK cannot update a debug installation.\nNo automatic migration, sync, binary update or Play Store/SmartScreen certification.\nLite requires shared OS WebView/framework libraries; see LITE-START-HERE.txt.\nMixed-source licensing applies: read LICENSE.txt, THIRD-PARTY-NOTICES.txt and\nLICENSE-AGPL-3.0-legacy.txt. Existing AGPL/third-party rights remain; historical\nreleases/candidates are not relicensed or included in this new-version mirror.\n\nExact source: https://github.com/${repository}/tree/${expected.sourceCommit}\nOriginal producing runs, release asset digests and provenance: PACKAGE-INFO.json\n`);
  for (const file of fs.readdirSync(bundle).sort()) files.push({file,bytes:fs.statSync(path.join(bundle,file)).size,sha256:await digest(path.join(bundle,file))});
  assert.equal(files.filter(item=>/\.(apk|exe|AppImage|zip|deb)$/.test(item.file)).length,5);
  assert.ok(!files.some(item=>item.file.endsWith('-android-debug.apk')),'Never mirror the unstable debug APK as a user-facing app.');
  const info={schemaVersion:1,repository,version:expected.version,sourceCommit:expected.sourceCommit,
    reference:`${registry}:${expected.version}`,artifactType,downloadOnly:true,executableContainer:false,
    automaticBinaryUpdates:false,androidCertificateSha256:signed.android.certificateSha256,releases:records,files};
  fs.writeFileSync(path.join(bundle,'PACKAGE-INFO.json'),JSON.stringify(info,null,2)+'\n');
  const sums=[];
  for (const file of fs.readdirSync(bundle).sort()) sums.push(`${await digest(path.join(bundle,file))}  ${file}`);
  fs.writeFileSync(path.join(bundle,'SHA256SUMS.txt'),sums.join('\n')+'\n');
  await verifyBundle(bundle);
  console.log(`Verified current-source native releases and staged five installers: ${info.reference}`);
  return info;
}
function bundleFiles() {
  const binaryFiles=[names('android')[0],...names('full').filter(file=>/\.(exe|AppImage)$/.test(file)),...names('lite').filter(file=>/\.(zip|deb)$/.test(file))];
  return [...binaryFiles,'ANDROID-VERIFICATION.txt','ANDROID-SIGNING-CERT.der','ANDROID-BUILD-INFO.json','FULL-BUILD-INFO.json',
    'LITE-BUILD-INFO.json','LITE-TEST-RESULTS.json','LITE-START-HERE.txt',...packageNotices.map(item=>item.file),'README.txt'];
}
async function verifyBundle(directory) {
  const info=readJson(path.join(directory,'PACKAGE-INFO.json'));
  assert.equal(info.schemaVersion,1); assert.equal(info.repository,repository); assert.equal(info.version,config.version);
  assert.match(info.sourceCommit,/^[a-f0-9]{40}$/); assert.equal(info.reference,`${registry}:${config.version}`);
  assert.equal(info.artifactType,artifactType); assert.equal(info.downloadOnly,true); assert.equal(info.executableContainer,false);
  assert.equal(info.androidCertificateSha256,signed.android.certificateSha256);
  const expected=bundleFiles();
  assert.deepEqual(info.files.map(item=>item.file).sort(),expected.sort(),'Bundle has an exact public allowlist, not arbitrary files.');
  assert.deepEqual(fs.readdirSync(directory).sort(),[...expected,'PACKAGE-INFO.json','SHA256SUMS.txt'].sort());
  const assets=[];
  for (const file of [...expected,'PACKAGE-INFO.json','SHA256SUMS.txt']) {
    const absolute=path.join(directory,file),stat=fs.lstatSync(absolute);
    assert.ok(stat.isFile() && !stat.isSymbolicLink());
    const sha256=await digest(absolute); const declared=info.files.find(item=>item.file===file);
    if (declared) { assert.equal(declared.bytes,stat.size); assert.equal(declared.sha256,sha256); }
    assets.push({name:file,size:stat.size,digest:'sha256:'+sha256});
  }
  await verifyFiles(directory,assets);
  return {info,assets};
}
function absentTag(result) {
  // A timeout, DNS error, denied token or registry outage must NOT mean unused.
  return result.status!==0 && /(?:\b404\b|\bNAME_UNKNOWN\b|\bMANIFEST_UNKNOWN\b|: not found(?:\s|$))/i.test(String(result.stderr))
    && !/unauthorized|denied|forbidden|timeout|connection|\b(?:401|403|50[0-9])\b/i.test(String(result.stderr));
}
function validateManifest(manifest,assets) {
  assert.equal(manifest.schemaVersion,2); assert.equal(manifest.artifactType,artifactType);
  assert.equal(manifest.mediaType,'application/vnd.oci.image.manifest.v1+json');
  assert.deepEqual(manifest.layers.map(layer=>layer.annotations?.['org.opencontainers.image.title']).sort(),assets.map(asset=>asset.name).sort());
  for (const layer of manifest.layers) {
    const asset=assets.find(asset=>asset.name===layer.annotations['org.opencontainers.image.title']);
    assert.equal(layer.digest,asset.digest); assert.equal(layer.size,asset.size);
  }
}
// Public byte verification is independent of authenticated staging/publication.
// The child gets an empty registry config, an isolated HOME and no workflow token.
async function anonymousReadback(immutable, directory, expectedAssets, env=process.env, run=spawnSync) {
  assert.match(immutable,new RegExp('^'+registry.replaceAll('.','\\.')+'@sha256:[a-f0-9]{64}$'));
  fs.mkdirSync(directory,{mode:0o700});
  const anonymousConfig=path.join(directory,'config.json'), manifestFile=path.join(directory,'manifest.json');
  fs.writeFileSync(anonymousConfig,'{"auths":{}}\n',{mode:0o600});
  const childEnv={PATH:env.PATH,HOME:directory,DOCKER_CONFIG:directory,TMPDIR:directory,LANG:'C.UTF-8'};
  const options={encoding:'utf8',maxBuffer:32*1024**2,timeout:180000,env:childEnv};
  const flags=['--registry-config',anonymousConfig];
  const result={anonymousManifestAccessVerified:false,anonymousDigestPinnedPullVerified:false,anonymousPullVerified:false};
  const fetched=run('oras',['manifest','fetch',...flags,immutable,'--output',manifestFile],options);
  if (fetched.status!==0) return {result};
  assert.equal('sha256:'+await digest(manifestFile),immutable.split('@')[1],'Anonymous manifest must match the pinned registry digest.');
  const manifest=readJson(manifestFile);
  assert.equal(manifest.schemaVersion,2); assert.equal(manifest.artifactType,artifactType);
  assert.equal(manifest.mediaType,'application/vnd.oci.image.manifest.v1+json');
  assert.deepEqual(manifest.layers.map(layer=>layer.annotations?.['org.opencontainers.image.title']).sort(),
    [...bundleFiles(),'PACKAGE-INFO.json','SHA256SUMS.txt'].sort(),'Reject unsafe/unexpected names before extracting any registry blob.');
  if (expectedAssets) validateManifest(manifest,expectedAssets);
  result.anonymousManifestAccessVerified=true;
  const pulled=path.join(directory,'files');
  const downloaded=run('oras',['pull',...flags,immutable,'--output',pulled],options);
  if (downloaded.status!==0) return {result};
  const bundle=await verifyBundle(pulled);
  validateManifest(manifest,bundle.assets);
  if (expectedAssets) assert.deepEqual(bundle.assets,expectedAssets,'Anonymous blobs must match the verified Release bytes.');
  result.anonymousDigestPinnedPullVerified=true;
  result.anonymousPullVerified=true; // Unlike the original manifest-only flag, this now requires actual installer bytes.
  result.installerHashes=bundle.assets.filter(asset=>/\.(apk|exe|AppImage|zip|deb)$/.test(asset.name))
    .map(asset=>({file:asset.name,bytes:asset.size,sha256:asset.digest.slice(7)}));
  assert.equal(result.installerHashes.length,5);
  return {result,info:bundle.info};
}
function publicVerificationContext(env) {
  assert.equal(env.GITHUB_ACTIONS,'true'); assert.equal(env.GITHUB_REPOSITORY,repository);
  assert.equal(env.GITHUB_EVENT_NAME,'workflow_dispatch'); assert.match(env.GITHUB_REF || '',/^refs\/heads\/.+$/);
  assert.equal(env.GITHUB_WORKFLOW_REF,`${repository}/.github/workflows/app-packages.yml@${env.GITHUB_REF}`);
  assert.equal(operationMode(env),'verify_existing','The branch-capable public check never publishes.');
}
function validatePublicationRecord(record, expected) {
  assert.equal(record.schemaVersion,1); assert.equal(record.repository,repository);
  assert.equal(record.version,expected.version); assert.equal(record.sourceCommit,expected.sourceCommit);
  assert.equal(record.reference,`${registry}:${expected.version}`); assert.match(record.digest,/^sha256:[a-f0-9]{64}$/);
  assert.equal(record.immutableReference,`${registry}@${record.digest}`);
  assert.equal(record.downloadOnly,true); assert.equal(record.executableContainer,false);
  assert.deepEqual(Object.keys(record.releases).sort(),[...kinds].sort());
  for (const kind of kinds) {
    const release=record.releases[kind];
    assert.ok(Number.isSafeInteger(release.id) && release.id>0);
    assert.equal(release.tag,tagFor(kind,expected.version));
    assert.equal(release.workflowRun,`https://github.com/${repository}/actions/runs/${expected.runs[kind]}`);
  }
  const installerNames=bundleFiles().filter(file=>/\.(apk|exe|AppImage|zip|deb)$/.test(file));
  assert.deepEqual(record.installers.map(item=>item.file).sort(),installerNames.sort());
  for (const item of record.installers) {
    assert.ok(kinds.includes(item.kind)); assert.equal(item.releaseId,record.releases[item.kind].id);
    assert.ok(names(item.kind).includes(item.file)); assert.match(item.sha256,/^[a-f0-9]{64}$/);
    assert.ok(Number.isSafeInteger(item.bytes) && item.bytes>0 && item.bytes<2*1024**3);
  }
}
async function verifyPublishedPackage(directory, env=process.env) {
  publicVerificationContext(env);
  const expected=inputs(env),record=readJson(path.join(root,'data/app-packages.json'));
  validatePublicationRecord(record,expected);
  const anonymous=await anonymousReadback(record.immutableReference,directory,null,env);
  if (anonymous.info) {
    assert.equal(anonymous.info.sourceCommit,record.sourceCommit);
    for (const kind of kinds) {
      const actual=anonymous.info.releases[kind],original=record.releases[kind];
      assert.equal(actual.releaseId,original.id); assert.equal(actual.tag,original.tag); assert.equal(actual.workflowRun,original.workflowRun);
    }
    const byName=rows=>rows.map(item=>({file:item.file,bytes:item.bytes,sha256:item.sha256})).sort((a,b)=>a.file.localeCompare(b.file));
    assert.deepEqual(byName(anonymous.result.installerHashes),byName(record.installers),'Anonymous installer bytes must match the reviewed publication record.');
  }
  const result={schemaVersion:1,reference:record.reference,digest:record.digest,immutableReference:record.immutableReference,
    sourceCommit:record.sourceCommit,version:record.version,installers:5,downloadOnly:true,uploaded:false,
    ...anonymous.result};
  fs.writeFileSync(path.join(env.RUNNER_TEMP,'app-packages-public-download.json'),JSON.stringify(result,null,2)+'\n');
  console.log('::notice title=Anonymous app packages result::'+JSON.stringify(result));
  assert.equal(result.anonymousDigestPinnedPullVerified,true,'Anonymous actual-file download is NOT verified. Do not claim public installer access.');
  return result;
}
async function publish(directory, env=process.env) {
  manualContext(env);
  operationMode(env);
  const {info,assets}=await verifyBundle(directory);
  assert.equal(info.sourceCommit,env.SOURCE_COMMIT);
  const registryConfig=path.join(env.RUNNER_TEMP,'oras-auth.json');
  const orasArgs=(operation,args)=>[...operation.split(' '),'--registry-config',registryConfig,...args];
  const existing=spawnSync('oras',orasArgs('resolve',[info.reference]),{encoding:'utf8'});
  if (env.PACKAGE_MODE==='publish') {
    assert.ok(absentTag(existing),'Refusing an existing tag or uncertain registry response. Never overwrite immutable bytes.');
    command('oras',orasArgs('push',[info.reference,'--artifact-type',artifactType,
      '--annotation',`org.opencontainers.image.source=https://github.com/${repository}`,
      '--annotation',`org.opencontainers.image.revision=${info.sourceCommit}`,
      '--annotation',`org.opencontainers.image.version=${info.version}`,
      '--annotation','org.opencontainers.image.title=CHUGC Study Portal — download-only installers',
      '--annotation','org.opencontainers.image.description=Five installer files, not a runnable Docker image. Mixed-source notices included.',
      ...assets.map(asset=>`${asset.name}:application/octet-stream`)]),{cwd:directory});
  } else assert.equal(existing.status,0,'No existing version to verify. Verification never creates one.');
  const registryDigest=command('oras',orasArgs('resolve',[info.reference])).trim();
  assert.match(registryDigest,/^sha256:[a-f0-9]{64}$/);
  const immutable=`${registry}@${registryDigest}`;
  validateManifest(JSON.parse(command('oras',orasArgs('manifest fetch',[immutable]))),assets);
  const pulled=fs.mkdtempSync(path.join(env.RUNNER_TEMP,'ghcr-pull-'));
  command('oras',orasArgs('pull',[immutable,'--output',pulled]));
  const pulledBundle=await verifyBundle(pulled);
  assert.deepEqual(pulledBundle.assets,assets,'A digest-pinned pull must restore identical bytes.');
  const {result:anonymous}=await anonymousReadback(immutable,path.join(env.RUNNER_TEMP,'ghcr-anonymous-pull'),assets,env);
  const result={schemaVersion:1,reference:info.reference,digest:registryDigest,immutableReference:immutable,
    sourceCommit:info.sourceCommit,version:info.version,installers:5,downloadOnly:true,
    uploaded:env.PACKAGE_MODE==='publish',authenticatedDigestPinnedPullVerified:true,...anonymous,
    packageUrl:'https://github.com/users/numb-netizen/packages/container/package/web-linked-structure-apps',
    settingsUrl:'https://github.com/users/numb-netizen/packages/container/web-linked-structure-apps/settings'};
  const output=path.join(env.RUNNER_TEMP,'app-packages-result.json');
  fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n'); console.log(JSON.stringify(result,null,2));
  console.log('::notice title=App packages result::'+JSON.stringify(result).replaceAll('%','%25'));
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY,
    `## Download-only installer package\n\n- Reference: \`${info.reference}\`\n- Digest: \`${registryDigest}\`\n- Five installers, signed Android + unsigned Windows Full/Lite + Linux Full/Lite.\n- Authenticated digest-pinned pull and every file hash verified.\n- Anonymous manifest: **${anonymous.anonymousManifestAccessVerified?'verified':'NOT verified'}**.\n- Anonymous actual-file pull and rehash: **${anonymous.anonymousDigestPinnedPullVerified?'verified':'NOT verified — review package visibility and blob access'}**.\n- [Package](${result.packageUrl}) · [Visibility settings](${result.settingsUrl})\n\nNo historical release/tag/asset was changed. No latest tag or runnable image was created.\n`);
  if (!anonymous.anonymousDigestPinnedPullVerified) console.log('::warning::GHCR upload verified, but anonymous actual-file download is not verified. Owner visibility/network review may be required.');
  return result;
}
module.exports={inputs,manualContext,operationMode,names,tagFor,validateRun,validateRelease,verifyFiles,validateBuild,verifyBundle,
  absentTag,validateManifest,anonymousReadback,publicVerificationContext,validatePublicationRecord,registry,artifactType};
if (require.main===module) (async()=>{
  const [operation,directory]=process.argv.slice(2);
  assert.ok(directory && path.resolve(directory)!==root);
  if (operation==='verify-public') return verifyPublishedPackage(path.resolve(directory));
  manualContext(process.env);
  if (operation==='stage') await stage(path.resolve(directory),inputs(process.env));
  else if (operation==='publish') await publish(path.resolve(directory));
  else throw Error('Usage: app-packages.cjs stage NEW_DIRECTORY | publish BUNDLE_DIRECTORY | verify-public NEW_DIRECTORY');
})().catch(error=>{console.error(error.message);process.exitCode=1;});
