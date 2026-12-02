'use strict';
const {test,after}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const routes=require('../scripts/web-routes.cjs');
const {SITE_ORIGIN,publicPath,sourceFileFor}=require('../scripts/site-config.cjs');
const root=path.resolve(__dirname,'..'),site=path.join(root,'site');
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'chugc-web-routes-'));
after(()=>fs.rmSync(temporary,{recursive:true,force:true}));
function run(href,{ua='Browser',links=[],readyState='complete',webview=false}={}) {
  const url=new URL(href),redirects=[],events=[];
  const location={origin:url.origin,pathname:url.pathname,search:url.search,hash:url.hash,replace:to=>redirects.push(to)};
  const anchors=links.map(x=>({href:x.href,download:!!x.download,getAttribute(){return this.href;},setAttribute(k,v){assert.equal(k,'href');this.href=v;},hasAttribute(k){return k==='download'&&this.download;}}));
  const document={baseURI:href,readyState,querySelectorAll(){return anchors;},addEventListener:(e,fn)=>events.push([e,fn])};
  const window={location};Object.defineProperty(window,'localStorage',{get(){throw Error('must not read storage');}});
  if(webview)window.chrome={webview:{postMessage(){throw Error('must not call the disabled native bridge');}}};
  vm.runInNewContext(routes.runtime(),{window,document,navigator:{userAgent:ua},URL});
  return {redirects,anchors,events};
}

test('public route/flat file translation is reversible and rejects traversal, queries, assets and arbitrary paths',()=>{
  assert.equal(publicPath('index.html'),'/');assert.equal(sourceFileFor('/'),'index.html');
  for(const id of routes.ids)assert.equal(sourceFileFor(publicPath(id+'.html')),id+'.html');
  for(const file of ['../teachers.html','assets/sheet.html','/teachers.html','teachers.html?x','teachers','a.b.html','%2e%2e.html'])assert.throws(()=>publicPath(file));
  for(const url of ['/teachers','//teachers/','/teachers.html','/assets/x/','/../','/teachers/?x'])assert.throws(()=>sourceFileFor(url));
});

test('source metadata/runtime is deterministic; private/native/file/localhost origins cannot start web redirects',()=>{
  routes.checkSource(site);
  const js=routes.runtime();
  assert.equal(js,fs.readFileSync(path.join(site,'assets/web-routes.js'),'utf8'));
  assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|document\.cookie|history\.|preventDefault|setInterval|MutationObserver/);
  for(const href of ['https://hsc2027.de5.net/teachers.html#teacher-math','hscapp://site/teachers.html','file:///site/teachers.html','http://127.0.0.1:8765/teachers.html','https://chugc.bond/teachers.html','https://chugc.cc.cd.evil.example/teachers.html','http://chugc.cc.cd/teachers.html'])assert.deepEqual(run(href).redirects,[],href);
  assert.deepEqual(run(SITE_ORIGIN+'/teachers.html',{ua:'Mozilla/5.0 HSC2027App/1.0'}).redirects,[]);
});

test('Windows Lite shares the public origin but WebView2 must never redirect or rewrite native links',()=>{
  const native=fs.readFileSync(path.join(root,'desktop-lite/windows/Program.cs'),'utf8');
  assert.ok(native.includes(`public const string Origin = "${SITE_ORIGIN}/"`));
  assert.ok(native.includes('core.Settings.IsWebMessageEnabled = false;'));
  const result=run(SITE_ORIGIN+'/teachers.html?local=1#teacher-history-one',{webview:true,links:[{href:'tracker.html#track-physics'}]});
  assert.deepEqual(result.redirects,[]);assert.deepEqual(result.events,[]);assert.equal(result.anchors[0].href,'tracker.html#track-physics');
  const home=run(SITE_ORIGIN+'/',{webview:true,links:[{href:'teachers.html'}]});assert.equal(home.anchors[0].href,'teachers.html');
});

test('old .html and index bookmarks navigate to real clean URLs with identical query/hash, never a fake address bar',()=>{
  for(const id of routes.ids){
    const result=run(SITE_ORIGIN+'/'+id+'.html?keep=1&lang=bn#teacher-math');
    assert.deepEqual(result.redirects,[publicPath(id+'.html')+'?keep=1&lang=bn#teacher-math']);
  }
  for(const path of ['/not-a-page.html','/assets/bangla-mcq-sheet.html','/geography.html','/teachers/'])assert.deepEqual(run(SITE_ORIGIN+path).redirects,[]);
});

test('public home links progressively become clean; downloads, external/social links and fragments are not hijacked',()=>{
  const {anchors,events}=run(SITE_ORIGIN+'/',{links:[{href:'teachers.html#teacher-math'},{href:'./routine.html?plan=x#science'},{href:'https://example.org/teachers.html'},{href:'assets/bangla-mcq-sheet.html'},{href:'#main-content'},{href:'teachers.html',download:true}],readyState:'loading'});
  assert.equal(events.length,1);assert.equal(events[0][0],'DOMContentLoaded');events[0][1]();
  assert.deepEqual(anchors.map(a=>a.href),['/teachers/#teacher-math','/routine/?plan=x#science','https://example.org/teachers.html','assets/bangla-mcq-sheet.html','#main-content','teachers.html']);
});

test('directory indexes rebase resource URLs and static navigation, not native fragment/query/History semantics',()=>{
  const source=fs.readFileSync(path.join(site,'teachers.html'),'utf8'),html=routes.aliasHtml('teachers',source);
  assert.ok(html.startsWith(routes.marker));assert.doesNotMatch(html,/<base\b/);
  assert.match(html,/class="skip-link" href="#main-content"/);
  assert.match(html,/href="#teacher-history-one"/);
  assert.match(html,/href="\/college-info\/#photo-gallery"/);
  assert.doesNotMatch(html,/<a\b[^>]*href="[A-Za-z0-9_-]+\.html[?#"]/);
  assert.match(html,/\ssrc="\/assets\/teachers\/math.jpg"/,'original portraits resolve at the root without base');
  assert.match(html,/\ssrc="\/assets\/app.js\?v=/);
  assert.match(html,/\shref="\/assets\/icons.svg#pin"/);
  assert.match(html,/class="usage-license-link" href="\/assets\/project-license\.html"/,'offline policy link rebases without changing native flat links');
  for(const name of ['href','src','poster','action'])assert.equal((html.match(new RegExp(`\\s${name}=`, 'g'))||[]).length,(source.match(new RegExp(`\\s${name}=`, 'g'))||[]).length,'preserve exact attribute names: '+name);
  assert.throws(()=>routes.aliasHtml('teachers',source.replace('<head>','<head><base href="/evil/">')),/Unexpected base/);
  assert.throws(()=>routes.aliasHtml('teachers',source+'<img srcset="new.jpg 2x">'),/Review new/);
  assert.throws(()=>routes.aliasHtml('index',source),/Unknown/);
});

test('web rebasing preserves queries, fragments, data attributes, downloads and external/custom-scheme destinations',()=>{
  const sample='<a href="teachers.html?a=1&amp;b=2#teacher-history-one">Teacher</a><a href="#local">Local</a><a href="?view=2#local">Query</a><a href="teachers.html" download>File</a><a href="tel:01700000000">Call</a><a href="https://example.org/teachers.html">External</a><img src="assets/photo.webp" data-archive-src="assets/untouched.webp"><video poster="assets/poster.webp"></video><link rel="canonical" href="https://chugc.cc.cd/physics/">';
  const html=routes.aliasHtml('physics',sample);
  for(const text of [' href="/teachers/?a=1&amp;b=2#teacher-history-one"',' href="#local"',' href="?view=2#local"',' href="/teachers.html" download',' href="tel:01700000000"',' href="https://example.org/teachers.html"',' src="/assets/photo.webp" data-archive-src="assets/untouched.webp"',' poster="/assets/poster.webp"',' rel="canonical" href="https://chugc.cc.cd/physics/"'])assert.ok(html.includes(text),text);
});

test('web build adds exactly 33 owned directory indexes while all 127 native manifest resources stay byte-identical',()=>{
  const output=path.join(temporary,'web');assert.equal(routes.copyForPreview(output),33);
  const before=fs.readFileSync(path.join(site,'offline-manifest.json'));
  assert.ok(before.equals(fs.readFileSync(path.join(output,'offline-manifest.json'))));
  const manifest=routes.verifyFlatManifest(output);assert.equal(manifest.files.length,127);
  for(const entry of manifest.files)assert.deepEqual(fs.readFileSync(path.join(output,entry.path)),fs.readFileSync(path.join(site,entry.path)),entry.path);
  assert.equal(manifest.files.some(f=>routes.ids.some(id=>f.path===id+'/index.html')),false);
  assert.equal(manifest.files.some(f=>/\.mp4$/.test(f.path)),false);
  routes.verifyWeb(output);assert.equal(routes.addAliases(output),33);routes.verifyWeb(output);
  for(const id of routes.ids.filter(id=>id!=='index'))assert.ok(fs.existsSync(path.join(output,id,'index.html')));
  assert.equal(fs.readFileSync(path.join(output,'CNAME'),'utf8').trim(),'chugc.cc.cd');
});

test('builders fail closed on repository/source targets and unowned alias collisions; verify rejects payload/alias drift',()=>{
  for(const output of [root,site,path.join(site,'child'),path.dirname(root),path.join(root,'.git'),path.join(root,'.git','child')])assert.throws(()=>routes.copyForPreview(output),/must not overwrite/);
  for(const output of [path.join(root,'scripts'),path.join(root,'desktop')])assert.throws(()=>routes.copyForPreview(output),/must be a child/);
  const link=path.join(temporary,'symlink');fs.symlinkSync(site,link);assert.throws(()=>routes.copyForPreview(path.join(link,'child')),/Symlink/);
  const output=path.join(temporary,'collision');routes.copyForPreview(output);
  const teachers=path.join(output,'teachers/index.html'),arts=path.join(output,'arts/index.html');
  const original=fs.readFileSync(teachers);fs.writeFileSync(teachers,'unrelated existing content');
  const stamp=fs.statSync(arts).mtimeMs;
  assert.throws(()=>routes.addAliases(output),/unowned alias/);assert.equal(fs.readFileSync(teachers,'utf8'),'unrelated existing content');assert.equal(fs.statSync(arts).mtimeMs,stamp,'preflight completes before the first write');
  fs.writeFileSync(teachers,original);fs.appendFileSync(teachers,'drift');assert.throws(()=>routes.verifyWeb(output),/Stale web alias/);
  fs.writeFileSync(teachers,original);fs.appendFileSync(path.join(output,'teachers.html'),'drift');assert.throws(()=>routes.verifyFlatManifest(output),/Changed native flat payload/);
});

test('source checks and preview builds do not create tracked alias directories or rewrite the source snapshot',()=>{
  const before=fs.readFileSync(path.join(site,'offline-manifest.json'));
  execFileSync(process.execPath,['scripts/web-routes.cjs','--check'],{cwd:root});
  assert.ok(before.equals(fs.readFileSync(path.join(site,'offline-manifest.json'))));
  for(const id of routes.ids.filter(id=>id!=='index'))assert.equal(fs.existsSync(path.join(site,id)),false,id);
  assert.throws(()=>execFileSync(process.execPath,['scripts/web-routes.cjs','--in-place','site'],{cwd:root,env:{...process.env,GITHUB_ACTIONS:'false'},stdio:'pipe'}));
});

test('Pages generates flat native manifest BEFORE directory aliases and uploads the complete public root once',()=>{
  const workflow=fs.readFileSync(path.join(root,'.github/workflows/pages.yml'),'utf8');
  const manifest=workflow.indexOf('node scripts/offline-manifest.cjs site'),aliases=workflow.indexOf('node scripts/web-routes.cjs --in-place site'),upload=workflow.indexOf('uses: actions/upload-pages-artifact@');
  assert.ok(manifest>0&&aliases>manifest&&upload>aliases);
  assert.match(workflow,/path: \.\/site\n/);
  const tests=fs.readFileSync(path.join(root,'.github/workflows/site-tests.yml'),'utf8');
  assert.match(tests,/hadi-speech college-archive web-routes desktop-lite accessibility/);
});
