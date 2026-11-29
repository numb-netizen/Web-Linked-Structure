'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const crypto=require('node:crypto');
const {inputs,manualContext,operationMode,names,tagFor,validateRun,validateRelease,verifyFiles,validateBuild,verifyBundle,
  absentTag,validateManifest,registry,artifactType}=require('../scripts/app-packages.cjs');
const config=require('../data/app-release.json');
const signer=require('../data/android-signed-release.json').android.certificateSha256;
const {packageNotices}=require('../scripts/license-policy.cjs');
const repository=config.repository, version=config.version, sourceCommit='a'.repeat(40), sha256='b'.repeat(64);
const expected={sourceCommit,version,runs:{android:'101',full:'102',lite:'103'}};
const clone=value=>JSON.parse(JSON.stringify(value));
const assets=kind=>names(kind).map(name=>({name,size:123,digest:'sha256:'+sha256,state:'uploaded'}));
const build=kind=>kind==='android'?{schemaVersion:1,repository,version,sourceCommit,workflowRun:`https://github.com/${repository}/actions/runs/101`,
  file:names('android')[0],sha256,android:{applicationId:config.android.applicationId,versionCode:config.android.versionCode,
    minSdk:config.android.minSdk,debuggable:false,debugSigned:false,certificateSha256:signer},
  releasePayloadTests:{sourceCommit,releaseOfflineInstrumentation:'passed',signer:'throwaway-test-key'},automaticProgressMigration:false}
  :{schemaVersion:1,repository,version,sourceCommit,workflowRun:`https://github.com/${repository}/actions/runs/${expected.runs[kind]}`,
    automaticBinaryUpdates:false,windows:{authenticodeSigned:false},android:{debugSigned:true},bundledBrowserEngine:false,
    bundledFrameworkRuntime:false,artifacts:names(kind).filter(file=>/\.(apk|exe|AppImage|zip|deb)$/.test(file)).map(file=>({file,bytes:123,sha256}))};

test('package publisher accepts only strict current-source run IDs and manually dispatched main',()=>{
  const env={SOURCE_COMMIT:sourceCommit,ANDROID_RUN:'101',FULL_RUN:'102',LITE_RUN:'103'};
  assert.deepEqual(inputs(env),expected);
  assert.equal(operationMode({PACKAGE_MODE:'verify_existing'}),'verify_existing');
  assert.equal(operationMode({PACKAGE_MODE:'publish',CONFIRM_PACKAGE_PUBLISH:'true'}),'publish');
  for(const value of [{PACKAGE_MODE:'publish'}, {PACKAGE_MODE:'publish',CONFIRM_PACKAGE_PUBLISH:'false'}, {PACKAGE_MODE:'anything'}]) assert.throws(()=>operationMode(value));
  for(const patch of [{SOURCE_COMMIT:'main'},{ANDROID_RUN:'0'},{FULL_RUN:'102; echo wrong'},{LITE_RUN:''}]) assert.throws(()=>inputs({...env,...patch}));
  const context={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repository,GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'workflow_dispatch',
    GITHUB_WORKFLOW_REF:`${repository}/.github/workflows/app-packages.yml@refs/heads/main`};
  manualContext(context);
  for(const [name,value] of Object.entries(context)) assert.throws(()=>manualContext({...context,[name]:value+'-wrong'}),name);
});

test('only completed exact-source native runs and all required real native jobs can qualify',()=>{
  const paths={android:'android-signing.yml',full:'app-release.yml',lite:'desktop-lite.yml'};
  const required={android:['check','release-test','sign','install','draft'],
    full:['validate','android','desktop (ubuntu-24.04, linux)','desktop (windows-2022, windows)','candidate','draft'],
    lite:['validate','linux','windows','candidate','draft']};
  for(const kind of Object.keys(paths)){
    const run={id:Number(expected.runs[kind]),path:'.github/workflows/'+paths[kind],repository:{full_name:repository},
      head_branch:'main',head_sha:sourceCommit,status:'completed',conclusion:'success',event:'workflow_dispatch'};
    const jobs={total_count:required[kind].length,jobs:required[kind].map(name=>({name,conclusion:name==='draft'?'skipped':'success'}))};
    validateRun(run,jobs,kind,expected);
    for(const patch of [{head_sha:'c'.repeat(40)},{conclusion:'failure'},{status:'in_progress'},{head_branch:'working'},{path:'.github/workflows/other.yml'}]) assert.throws(()=>validateRun({...run,...patch},jobs,kind,expected));
    const failed=clone(jobs);failed.jobs[0].conclusion='failure';assert.throws(()=>validateRun(run,failed,kind,expected));
    assert.throws(()=>validateRun(run,{...jobs,total_count:100},kind,expected));
    if(kind==='android') assert.throws(()=>validateRun({...run,event:'push'},jobs,kind,expected));
  }
});

test('release mirroring refuses drafts, old versions, retargeted releases, missing digests and unexpected/private assets',()=>{
  for(const kind of ['android','full','lite']){
    const release={id:123,tag_name:tagFor(kind,version),target_commitish:sourceCommit,draft:false,prerelease:true,assets:assets(kind)};
    validateRelease(release,kind,expected);
    for(const patch of [{draft:true},{prerelease:false},{target_commitish:'main'},{tag_name:tagFor(kind,'1.0.0-beta.1')},
      {assets:[...release.assets,{name:'private.p12',size:123,digest:'sha256:'+sha256}]}]) assert.throws(()=>validateRelease({...release,...patch},kind,expected));
    const corrupt=clone(release);corrupt.assets[0].digest=null;assert.throws(()=>validateRelease(corrupt,kind,expected));
  }
});

test('native provenance preserves Android signer, nondebuggable identity, source, version and unsigned-Windows honesty',()=>{
  for(const kind of ['android','full','lite']){
    const info=build(kind), publicAssets=assets(kind);
    if(kind==='android') publicAssets.find(asset=>asset.name==='ANDROID-SIGNING-CERT.der').digest='sha256:'+signer;
    validateBuild(info,kind,expected,publicAssets);
    for(const patch of [{sourceCommit:'c'.repeat(40)},{version:'1.0.0-beta.1'},{workflowRun:'https://untrusted.invalid/'}]) assert.throws(()=>validateBuild({...info,...patch},kind,expected,publicAssets));
    if(kind==='android'){
      for(const patch of [{certificateSha256:'d'.repeat(64)},{debuggable:true},{debugSigned:true},{versionCode:1},{applicationId:'other.app'}]) assert.throws(()=>validateBuild({...info,android:{...info.android,...patch}},kind,expected,publicAssets));
    }else assert.throws(()=>validateBuild({...info,windows:{authenticodeSigned:true}},kind,expected,publicAssets));
  }
});

async function fileFixture(){
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'wls-package-test-'));
  fs.writeFileSync(path.join(directory,'installer.zip'),'test bytes, never an actual package');
  const digest=crypto.createHash('sha256').update(fs.readFileSync(path.join(directory,'installer.zip'))).digest('hex');
  fs.writeFileSync(path.join(directory,'SHA256SUMS.txt'),`${digest}  installer.zip\n`);
  const records=fs.readdirSync(directory).map(name=>({name,size:fs.statSync(path.join(directory,name)).size,
    digest:'sha256:'+crypto.createHash('sha256').update(fs.readFileSync(path.join(directory,name))).digest('hex')}));
  return {directory,records};
}
test('all release bytes must match GitHub asset digests, local checksums and an exact regular-file allowlist',async()=>{
  const {directory,records}=await fileFixture();
  try{
    await verifyFiles(directory,records);
    fs.writeFileSync(path.join(directory,'private.key'),'not permitted');
    await assert.rejects(verifyFiles(directory,records),/private staging file/);fs.unlinkSync(path.join(directory,'private.key'));
    fs.writeFileSync(path.join(directory,'installer.zip'),'corrupt');await assert.rejects(verifyFiles(directory,records));
  }finally{fs.rmSync(directory,{recursive:true,force:true});}
  const second=await fileFixture();
  try{
    fs.unlinkSync(path.join(second.directory,'installer.zip'));fs.symlinkSync('SHA256SUMS.txt',path.join(second.directory,'installer.zip'));
    await assert.rejects(verifyFiles(second.directory,second.records));
  }finally{fs.rmSync(second.directory,{recursive:true,force:true});}
});

test('only explicit registry not-found permits a new immutable tag; auth/network errors never do',()=>{
  for(const stderr of ['error: NAME_UNKNOWN','error: MANIFEST_UNKNOWN','response status code 404: Not Found','reference: not found']) assert.equal(absentTag({status:1,stderr}),true);
  for(const stderr of ['401 unauthorized','403 forbidden','denied: not found','connection failed','timeout','response 503','404 connection failed','unexpected EOF']) assert.equal(absentTag({status:1,stderr}),false,stderr);
  assert.equal(absentTag({status:0,stderr:'not found'}),false);
});

test('OCI readback must contain the exact file names, hashes and sizes, never arbitrary layers',()=>{
  const publicAssets=assets('android');
  const manifest={schemaVersion:2,artifactType,mediaType:'application/vnd.oci.image.manifest.v1+json',layers:publicAssets.map(asset=>({digest:asset.digest,size:asset.size,annotations:{'org.opencontainers.image.title':asset.name}}))};
  validateManifest(manifest,publicAssets);
  for(const mutate of [copy=>copy.layers.pop(),copy=>copy.layers[0].digest='sha256:'+'d'.repeat(64),copy=>copy.layers[0].size++,
    copy=>copy.layers[0].annotations['org.opencontainers.image.title']='../private',copy=>copy.artifactType='runnable']){
    const copy=clone(manifest);mutate(copy);assert.throws(()=>validateManifest(copy,publicAssets));
  }
});

test('staged bundle contains exactly five user-facing binaries plus public provenance and source notices',async()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'wls-bundle-test-'));
  try{
    const files=[names('android')[0],...names('full').filter(file=>/\.(exe|AppImage)$/.test(file)),...names('lite').filter(file=>/\.(zip|deb)$/.test(file)),
      'ANDROID-VERIFICATION.txt','ANDROID-SIGNING-CERT.der','ANDROID-BUILD-INFO.json','FULL-BUILD-INFO.json','LITE-BUILD-INFO.json',
      'LITE-TEST-RESULTS.json','LITE-START-HERE.txt',...packageNotices.map(item=>item.file),'README.txt'];
    const records=[];
    for(const file of files){const bytes=Buffer.from(file);fs.writeFileSync(path.join(directory,file),bytes);records.push({file,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});}
    const info={schemaVersion:1,repository,version,sourceCommit,reference:`${registry}:${version}`,artifactType,downloadOnly:true,executableContainer:false,androidCertificateSha256:signer,files:records};
    fs.writeFileSync(path.join(directory,'PACKAGE-INFO.json'),JSON.stringify(info));
    const sums=fs.readdirSync(directory).sort().map(file=>`${crypto.createHash('sha256').update(fs.readFileSync(path.join(directory,file))).digest('hex')}  ${file}`);
    fs.writeFileSync(path.join(directory,'SHA256SUMS.txt'),sums.join('\n')+'\n');
    await verifyBundle(directory);
    fs.writeFileSync(path.join(directory,'secret.p12'),'forbidden');await assert.rejects(verifyBundle(directory));fs.unlinkSync(path.join(directory,'secret.p12'));
    info.executableContainer=true;fs.writeFileSync(path.join(directory,'PACKAGE-INFO.json'),JSON.stringify(info));await assert.rejects(verifyBundle(directory));
  }finally{fs.rmSync(directory,{recursive:true,force:true});}
});

test('GHCR workflow is manual main, noncancelling, write-minimal and does not rebuild/publish native Releases or historical packages',()=>{
  const workflow=fs.readFileSync('.github/workflows/app-packages.yml','utf8');
  const source=fs.readFileSync('scripts/app-packages.cjs','utf8');
  assert.match(workflow,/options: \[verify_existing, publish\]/);assert.match(workflow,/default: verify_existing/);
  assert.match(workflow,/confirm_publish:[\s\S]*?default: false/);
  assert.match(workflow,/cancel-in-progress: false/);assert.match(workflow,/needs: verify/);
  assert.match(workflow,/github\.ref == 'refs\/heads\/main'/);
  assert.equal((workflow.match(/packages: write/g)||[]).length,1);
  assert.doesNotMatch(workflow,/\n  (?:push|pull_request|schedule|workflow_run):|secrets\.|contents: write|id-token:|environment: android-signing|npm run dist|gradlew/);
  assert.match(source,/Refusing an existing tag/);assert.match(source,/anonymousPullVerified/);
  assert.match(source,/if \(mode==='publish'\) command\('git',\['diff'/);
  assert.match(source,/\['archive','--format=tar',expected\.sourceCommit\]/);
  assert.match(source,/verify-output/);assert.match(source,/verifyWindowsTree/);assert.match(source,/verifyLinuxPackage/);
  assert.doesNotMatch(source,/--clobber|release edit|release create|:latest|create-key|provision\(/);
});
