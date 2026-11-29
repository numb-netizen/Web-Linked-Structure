'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const crypto=require('node:crypto');
const {inputs,manualContext,operationMode,names,tagFor,validateRun,validateRelease,verifyFiles,validateBuild,verifyBundle,
  absentTag,validateManifest,anonymousReadback,publicVerificationContext,validatePublicationRecord,registry,artifactType}=require('../scripts/app-packages.cjs');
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

async function bundleFixture(){
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'wls-bundle-test-'));
  const files=[names('android')[0],...names('full').filter(file=>/\.(exe|AppImage)$/.test(file)),...names('lite').filter(file=>/\.(zip|deb)$/.test(file)),
    'ANDROID-VERIFICATION.txt','ANDROID-SIGNING-CERT.der','ANDROID-BUILD-INFO.json','FULL-BUILD-INFO.json','LITE-BUILD-INFO.json',
    'LITE-TEST-RESULTS.json','LITE-START-HERE.txt',...packageNotices.map(item=>item.file),'README.txt'];
  const records=[];
  for(const file of files){const bytes=Buffer.from(file);fs.writeFileSync(path.join(directory,file),bytes);records.push({file,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});}
  const info={schemaVersion:1,repository,version,sourceCommit,reference:`${registry}:${version}`,artifactType,downloadOnly:true,executableContainer:false,androidCertificateSha256:signer,files:records};
  fs.writeFileSync(path.join(directory,'PACKAGE-INFO.json'),JSON.stringify(info));
  const sums=fs.readdirSync(directory).sort().map(file=>`${crypto.createHash('sha256').update(fs.readFileSync(path.join(directory,file))).digest('hex')}  ${file}`);
  fs.writeFileSync(path.join(directory,'SHA256SUMS.txt'),sums.join('\n')+'\n');
  return {directory,info,...await verifyBundle(directory)};
}
test('staged bundle contains exactly five user-facing binaries plus public provenance and source notices',async()=>{
  const {directory,info}=await bundleFixture();
  try{
    fs.writeFileSync(path.join(directory,'secret.p12'),'forbidden');await assert.rejects(verifyBundle(directory));fs.unlinkSync(path.join(directory,'secret.p12'));
    info.executableContainer=true;fs.writeFileSync(path.join(directory,'PACKAGE-INFO.json'),JSON.stringify(info));await assert.rejects(verifyBundle(directory));
  }finally{fs.rmSync(directory,{recursive:true,force:true});}
});

test('anonymous verification is a credential-free actual-file pull; a public manifest alone never proves blob access',async()=>{
  const fixture=await bundleFixture(),parent=fs.mkdtempSync(path.join(os.tmpdir(),'wls-anonymous-test-'));
  try{
    const manifest={schemaVersion:2,artifactType,mediaType:'application/vnd.oci.image.manifest.v1+json',
      layers:fixture.assets.map(asset=>({digest:asset.digest,size:asset.size,annotations:{'org.opencontainers.image.title':asset.name}}))};
    const manifestBytes=JSON.stringify(manifest),immutable=`${registry}@sha256:${crypto.createHash('sha256').update(manifestBytes).digest('hex')}`;
    for(const scenario of ['manifest-denied','blob-denied','success','corrupt','missing']){
      const target=path.join(parent,scenario),calls=[];
      const run=(file,args,options)=>{
        calls.push(args);assert.equal(file,'oras');
        assert.deepEqual(Object.keys(options.env).sort(),['PATH','HOME','DOCKER_CONFIG','TMPDIR','LANG'].sort());
        assert.equal(options.env.HOME,target);assert.equal(options.env.DOCKER_CONFIG,target);
        assert.deepEqual(JSON.parse(fs.readFileSync(args[args.indexOf('--registry-config')+1])),{auths:{}});
        if(args[0]==='manifest'){
          if(scenario==='manifest-denied')return {status:1};
          fs.writeFileSync(args[args.indexOf('--output')+1],manifestBytes);return {status:0};
        }
        assert.equal(args[0],'pull');assert.ok(args.includes(immutable));
        if(scenario==='blob-denied')return {status:1};
        const output=args[args.indexOf('--output')+1];fs.cpSync(fixture.directory,output,{recursive:true});
        if(scenario==='corrupt')fs.appendFileSync(path.join(output,names('android')[0]),'corrupt');
        if(scenario==='missing')fs.unlinkSync(path.join(output,names('android')[0]));
        return {status:0};
      };
      const request=anonymousReadback(immutable,target,fixture.assets,{PATH:process.env.PATH,GH_TOKEN:'never-inherited',GITHUB_TOKEN:'never-inherited',PACKAGE_TOKEN:'never-inherited'},run);
      if(['corrupt','missing'].includes(scenario)){await assert.rejects(request);continue;}
      const {result}=await request;
      assert.equal(result.anonymousManifestAccessVerified,scenario!=='manifest-denied');
      assert.equal(result.anonymousDigestPinnedPullVerified,scenario==='success');
      assert.equal(result.anonymousPullVerified,scenario==='success');
      assert.equal(calls.length,scenario==='manifest-denied'?1:2);
      if(scenario==='success')assert.equal(result.installerHashes.length,5);
    }
    const target=path.join(parent,'wrong-manifest');
    await assert.rejects(anonymousReadback(immutable,target,fixture.assets,{PATH:process.env.PATH},(file,args)=>{
      assert.equal(args[0],'manifest');fs.writeFileSync(args[args.indexOf('--output')+1],manifestBytes+' ');return {status:0};
    }),/pinned registry digest/);
  }finally{fs.rmSync(parent,{recursive:true,force:true});fs.rmSync(fixture.directory,{recursive:true,force:true});}
});

test('a reviewed-branch public check cannot enter a publication context and binds all five hashes to one recorded source/digest',()=>{
  const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repository,GITHUB_EVENT_NAME:'workflow_dispatch',
    GITHUB_REF:'refs/heads/review',GITHUB_WORKFLOW_REF:`${repository}/.github/workflows/app-packages.yml@refs/heads/review`,PACKAGE_MODE:'verify_existing'};
  publicVerificationContext(env);assert.throws(()=>manualContext(env));
  for(const patch of [{PACKAGE_MODE:'publish',CONFIRM_PACKAGE_PUBLISH:'true'},{GITHUB_EVENT_NAME:'pull_request'},{GITHUB_REPOSITORY:'other/repo'},
    {GITHUB_REF:'refs/tags/test'},{GITHUB_WORKFLOW_REF:'other/workflow'}])assert.throws(()=>publicVerificationContext({...env,...patch}));
  const record=require('../data/app-packages.json'),native={sourceCommit:record.sourceCommit,version:record.version,
    runs:Object.fromEntries(Object.entries(record.releases).map(([kind,item])=>[kind,item.workflowRun.split('/').at(-1)]))};
  validatePublicationRecord(record,native);
  for(const patch of [{sourceCommit:'0'.repeat(40)},{digest:'sha256:'+'0'.repeat(64)},{immutableReference:record.reference},
    {installers:record.installers.slice(1)},{executableContainer:true}])assert.throws(()=>validatePublicationRecord({...record,...patch},native));
  const changed=clone(record);changed.installers[0].file=names('full')[0];assert.throws(()=>validatePublicationRecord(changed,native));
  const downloads=require('../data/app-downloads.json'),android=require('../data/android-signed-release.json');
  assert.equal(record.sourceCommit,android.sourceCommit);assert.equal(record.releases.android.id,android.releaseId);
  for(const kind of ['full','lite']){
    assert.equal(record.releases[kind].id,downloads[kind].releaseId);assert.equal(record.releases[kind].tag,downloads[kind].tag);
    assert.equal(record.sourceCommit,downloads[kind].sourceCommit);
  }
  assert.equal(record.installers.find(item=>item.kind==='android').sha256,android.assets.find(item=>item.file===android.file).sha256);
  assert.equal(record.authenticatedDigestPinnedPullVerified,true);
  assert.equal(record.anonymousManifestAccessVerified,true);
  assert.equal(record.anonymousDigestPinnedPullVerified,true);
  assert.equal(record.anonymousVerificationRun,`https://github.com/${repository}/actions/runs/46252429865`);
  assert.equal(record.anonymousVerificationToolingSource,'eaf84de45bb233efbbbf68dcb39f14d8ec10b70a');
  assert.notEqual(record.anonymousVerificationRun,record.workflowRun,'independent anonymous byte evidence is not inferred from authenticated publication');
});

test('download page exposes the exact published download-only package without replacing per-device installer links',()=>{
  const record=require('../data/app-packages.json'),html=fs.readFileSync('site/android-app.html','utf8');
  assert.ok(html.includes(`oras pull ${record.immutableReference}`));
  assert.match(html,/class="app-packages-link" href="https:\/\/github\.com\/numb-netizen\/Web-Linked-Structure\/pkgs\/container\/web-linked-structure-apps"/);
  assert.match(html,/download-only OCI bundle/);assert.match(html,/চালানোর Docker image নয়/);
  for(const item of record.installers){
    const tag=record.releases[item.kind].tag;
    assert.ok(html.includes(`https://github.com/${repository}/releases/download/${tag}/${item.file}`));
  }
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
  const publicJob=workflow.split('\n  public-download:\n')[1];
  assert.ok(publicJob);assert.match(publicJob,/inputs\.mode == 'verify_existing'/);
  assert.match(publicJob,/persist-credentials: false/);assert.match(publicJob,/app-packages\.cjs verify-public/);
  assert.doesNotMatch(publicJob,/packages: write|GH_TOKEN:|PACKAGE_TOKEN:|oras login|secrets\./);
  assert.match(source,/Refusing an existing tag/);assert.match(source,/anonymousDigestPinnedPullVerified/);
  assert.match(source,/if \(mode==='publish'\) command\('git',\['diff'/);
  assert.match(source,/\['archive','--format=tar',expected\.sourceCommit\]/);
  assert.match(source,/verify-output/);assert.match(source,/verifyWindowsTree/);assert.match(source,/verifyLinuxPackage/);
  assert.doesNotMatch(source,/--clobber|release edit|release create|:latest|create-key|provision\(/);
});
