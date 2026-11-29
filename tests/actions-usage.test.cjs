'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const root = path.join(__dirname, '..');
const directory = path.join(root, '.github', 'workflows');
const files = fs.readdirSync(directory).filter(file => /\.ya?ml$/.test(file)).sort();
const read = file => fs.readFileSync(path.join(directory, file), 'utf8');

// These deliberately enforce the repository's simple block-style policy, without
// adding a network-installed YAML dependency to every application/test job.
function block(source, key, indent = 0) {
  const lines = source.split('\n'), prefix = ' '.repeat(indent) + key + ':';
  const start = lines.findIndex(line => line === prefix);
  if (start < 0) return null;
  let end = start + 1;
  while (end < lines.length) {
    const line = lines[end];
    if (line.trim() && !line.trimStart().startsWith('#') && line.search(/\S/) <= indent) break;
    end++;
  }
  return lines.slice(start + 1, end).join('\n');
}
function keys(source, indent) {
  return [...source.matchAll(new RegExp('^' + ' '.repeat(indent) + '([a-z_-]+):', 'gm'))].map(match => match[1]);
}
function inlineList(source, key, indent) {
  const match = source.match(new RegExp('^' + ' '.repeat(indent) + key + ': \\[([^\\]\\n]*)\\]$', 'm'));
  assert.ok(match, `expected explicit inline ${key} allowlist`);
  return match[1].split(',').map(value => value.trim().replace(/^['"]|['"]$/g, ''));
}
function property(source, key) {
  const match = source.match(new RegExp('^  ' + key + ': (.+)$', 'm'));
  assert.ok(match, `missing concurrency ${key}`);
  return match[1];
}
const canonicalGroup = '${{ github.workflow }}-${{ github.ref }}';
const mixedGroup = canonicalGroup + "${{ github.event_name == 'workflow_dispatch' && '-manual' || '' }}";
const pushCancellation = "${{ github.event_name == 'push' }}";
const heavy = {
  'android.yml': ['android/**'],
  'android-live-test.yml': ['android/**'],
  'android-offline-test.yml': ['android/**'],
  'android-signing.yml': ['android/**'],
  'desktop.yml': ['desktop/**'],
  'desktop-lite.yml': ['desktop-lite/**'],
  'app-release.yml': ['android/**', 'desktop/**']
};
const mixed = new Set(['android-signing.yml', 'desktop-lite.yml', 'app-release.yml']);

test('no workflow uses schedule/cron or an always-running backend trigger', () => {
  for (const file of files) {
    const source = read(file), triggers = block(source, 'on');
    assert.ok(triggers, file + ': use explicit block-style triggers');
    assert.doesNotMatch(source, /^\s*(?:schedule|cron):/m, file);
    assert.doesNotMatch(triggers, /repository_dispatch:|workflow_run:|pull_request_target:/, file);
  }
  assert.deepEqual(keys(block(read('feedback-issues.yml'), 'on'), 2), ['workflow_dispatch']);
  assert.match(read('feedback-issues.yml'), /must not be used as an always-running application backend/);
});

test('all seven heavy workflows are main-only, app-owned-path-only and never triggered by a PR', () => {
  for (const [file, folders] of Object.entries(heavy)) {
    const triggers = block(read(file), 'on'), push = block(triggers, 'push', 2);
    assert.deepEqual(keys(triggers, 2), ['push', 'workflow_dispatch'], file);
    assert.deepEqual(keys(push, 4), ['branches', 'paths'], file);
    assert.deepEqual(inlineList(push, 'branches', 4), ['main'], file);
    assert.deepEqual(inlineList(push, 'paths', 4), [...folders, '.github/workflows/' + file], file);
    assert.doesNotMatch(push, /site\/|branches-ignore:|tests\/|scripts\/|data\/|LICENSE/, file);
  }
});

test('website CI keeps complete PR validation without a second feature-branch push run', () => {
  const source = read('site-tests.yml'), triggers = block(source, 'on');
  assert.deepEqual(keys(triggers, 2), ['push', 'pull_request', 'workflow_dispatch']);
  assert.deepEqual(inlineList(block(triggers, 'push', 2), 'branches', 4), ['main']);
  assert.match(source, /node --test tests\/\*\.test\.cjs/);
  assert.match(source, /for suite in license-policy android web-linked galaxy text-motion study-routines bangla-mcq ict-mcq hadi-speech college-archive web-routes desktop-lite accessibility/);
});

test('every push workflow has standard ref-scoped concurrency, with explicit publication-safe exceptions', () => {
  for (const file of files) {
    const source = read(file), triggers = block(source, 'on');
    if (!keys(triggers, 2).includes('push')) continue;
    const concurrency = block(source, 'concurrency');
    assert.ok(concurrency, file);
    assert.equal(property(concurrency, 'group'), mixed.has(file) ? mixedGroup : canonicalGroup, file);
    assert.equal(property(concurrency, 'cancel-in-progress'), mixed.has(file) ? pushCancellation : file === 'pages.yml' ? 'false' : 'true', file);
  }
  for (const file of ['feedback-issues.yml', 'windows-signing.yml']) {
    assert.equal(property(block(read(file), 'concurrency'), 'cancel-in-progress'), 'false', file);
  }
});

// Evaluate only the two fixed policy expressions above, never arbitrary workflow code.
function concurrencyAt(file, event, ref = 'refs/heads/main') {
  const source = block(read(file), 'concurrency');
  const groupExpression = property(source, 'group'), cancellation = property(source, 'cancel-in-progress');
  assert.ok([canonicalGroup, mixedGroup].includes(groupExpression));
  assert.ok(['true', 'false', pushCancellation].includes(cancellation));
  return {
    group: groupExpression.replace('${{ github.workflow }}', file).replace('${{ github.ref }}', ref)
      .replace("${{ github.event_name == 'workflow_dispatch' && '-manual' || '' }}", event === 'workflow_dispatch' ? '-manual' : ''),
    cancel: cancellation === 'true' || cancellation === pushCancellation && event === 'push'
  };
}
test('a later push cannot cancel an in-progress manual signing or release, even on the same main ref', () => {
  for (const file of mixed) {
    const push = concurrencyAt(file, 'push'), manual = concurrencyAt(file, 'workflow_dispatch');
    assert.equal(push.group, `${file}-refs/heads/main`);
    assert.equal(push.cancel, true);
    assert.equal(manual.cancel, false);
    assert.notEqual(push.group, manual.group, file + ': conditional cancellation alone is unsafe');
    assert.equal(concurrencyAt(file, 'push').group, push.group, 'new pushes supersede old pushes');
    assert.notEqual(concurrencyAt(file, 'push', 'refs/heads/other').group, push.group);
  }
});

test('automatic candidates cannot publish and existing signing/native-test/immutable-release gates remain', () => {
  for (const [file, input] of [['app-release.yml', 'prepare_release'], ['desktop-lite.yml', 'prepare_release'], ['android-signing.yml', 'prepare_signed_draft']]) {
    const source = read(file), draft = block(block(source, 'jobs'), 'draft', 2);
    assert.match(block(block(block(source, 'on'), 'workflow_dispatch', 2), 'inputs', 4), new RegExp(input + ':[\\s\\S]*?default: false'));
    assert.match(draft, /github\.repository == 'numb-netizen\/Web-Linked-Structure'/);
    assert.match(draft, /github\.event_name == 'workflow_dispatch'/);
    assert.ok(draft.includes('inputs.' + input));
    assert.match(draft, /--draft --prerelease/);
    assert.match(draft, /refusing to overwrite|refusing to reuse/i);
    assert.doesNotMatch(source, /pull_request_target|--clobber|--draft=false|gh release delete/);
  }
  const signing = read('android-signing.yml'), jobs = block(signing, 'jobs');
  assert.match(block(jobs, 'sign', 2), /environment: android-signing/);
  assert.match(block(jobs, 'sign', 2), /needs: \[check, release-test\]/);
  assert.match(block(jobs, 'draft', 2), /needs: \[sign, install\]/);
  assert.match(block(jobs, 'check', 2), /check-environment/);
  assert.match(block(jobs, 'check', 2), /package-manager-cache: false/);
  assert.match(signing, /persist-credentials: false/);
  const windows = read('windows-signing.yml');
  assert.deepEqual(keys(block(windows, 'on'), 2), ['workflow_dispatch']);
  assert.match(windows, /environment: windows-signing/);
  assert.match(block(block(windows, 'jobs'), 'publish', 2), /inputs\.publish_signed_beta/);
});

test('only one tracked Pages deployment route remains and live deployment is never canceled', () => {
  const deployers = files.filter(file => /uses: actions\/deploy-pages@/.test(read(file)));
  assert.deepEqual(deployers, ['pages.yml']);
  for (const old of ['static.yml', 'jekyll-gh-pages.yml']) assert.ok(!files.includes(old));
  const pages = read('pages.yml');
  assert.deepEqual(inlineList(block(block(pages, 'on'), 'push', 2), 'branches', 4), ['main']);
  assert.equal(concurrencyAt('pages.yml', 'push').cancel, false);
  assert.match(pages, /PAGES_ARTIFACT_NAME: github-pages-\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/);
  assert.match(pages, /EXPECTED_ARTIFACT_ID: \$\{\{ steps\.pages_artifact\.outputs\.artifact_id \}\}/);
  assert.match(pages, /node scripts\/wait-pages-artifact\.cjs/);
  assert.match(pages, /artifact_name: \$\{\{ env\.PAGES_ARTIFACT_NAME \}\}/);
});

// Official release/action.yml runtimes and used interfaces were reviewed before
// pinning. Gradle v6's new caching-license terms are deliberately NOT accepted.
const verifiedPins = {
  'actions/checkout': '3d3c42e5aac5ba805825da76410c181273ba90b1', // v7.0.1, node24
  'actions/setup-node': '949feb2413d6458794dcd2491c4babbbce0c15c1', // v7.1.0, node24
  'actions/setup-java': 'd1374f8ac74474200d16ef8ecee22c7ae7a51880', // v6.3.0, node24
  'actions/setup-dotnet': '0f4a354dd5547a28c70b7853dbd95d5b67886e73', // v6.1.0, node24
  'actions/upload-artifact': 'cf430e030ddbb5b0abf93d22962f4752f3646cd9', // v7.0.2, node24
  'actions/download-artifact': '9000827ccba6bdab643e8b6fd33ac0654aef8333', // v8.0.2, node24
  'actions/configure-pages': '45bfe0192ca1faeb007ade9deae92b16b8254a0d', // v6.0.0, node24
  'actions/upload-pages-artifact': 'fc324d3547104276b827a68afc52ff2a11cc49c9', // v5.0.0, composite -> node24 upload
  'actions/deploy-pages': '368f82528645a54fb793d4d04e342629a3f51346', // v5.0.1, node24
  'gradle/actions/setup-gradle': '0723195856401067f7a2779048b490ace7a47d7c', // v5.0.2, node24
  'reactivecircus/android-emulator-runner': 'a421e43855164a8197daf9d8d40fe71c6996bb0d' // v2.38.0, node24; signing SHA unchanged
};
test('reviewed Node 24-compatible actions are SHA-pinned, including every signing dependency', () => {
  for (const file of files) {
    for (const [, action, ref] of read(file).matchAll(/uses: ([\w/-]+)@([^\s#]+)/g)) {
      assert.equal(ref, verifiedPins[action], file + ': review official runtime/interfaces before changing ' + action);
      assert.match(ref, /^[a-f0-9]{40}$/);
    }
  }
});

test('paused feedback has no queue/issue/OIDC access and explains the exact mismatched identities', () => {
  const feedback = read('feedback-issues.yml'), deliver = block(block(feedback, 'jobs'), 'deliver', 2);
  assert.doesNotMatch(feedback, /issues: write|id-token: write|GITHUB_TOKEN:|secrets\./);
  assert.doesNotMatch(deliver, /uses:|process-feedback|\b(?:curl|wget|fetch)\b/);
  for (const identity of ['chugc/Web-Linked-Structure', 'numb-netizen/Web-Linked-Structure', 'https://web.chugc.workers.dev/study-feedback-processor', 'https://chugc.cc.cd/study-feedback-processor']) assert.ok(deliver.includes(identity));
  assert.match(deliver, /Feedback delivery is paused/);
  assert.match(deliver, /all pending feedback is preserved/);
  assert.doesNotMatch(feedback, /continue-on-error|\|\| true/);
});

test('manual paused-feedback notice exits zero and writes an actionable job summary without network', {skip: process.platform === 'win32'}, () => {
  const delivery = block(block(read('feedback-issues.yml'), 'jobs'), 'deliver', 2);
  const run = delivery.match(/^        run: \|\n([\s\S]*)/m);
  assert.ok(run);
  const script = run[1].replace(/^          /gm, '');
  assert.doesNotMatch(script, /\b(?:node|curl|wget|gh|python)\b/);
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'actions-feedback-notice-'));
  try {
    const summary = path.join(temporary, 'summary.md');
    const output = execFileSync('bash', ['-euo', 'pipefail', '-c', script], {encoding: 'utf8', env: {...process.env, GITHUB_STEP_SUMMARY: summary}});
    assert.match(output, /::notice title=Feedback OIDC repository restriction::/);
    assert.match(fs.readFileSync(summary, 'utf8'), /separate authorized repair/);
    assert.match(output, /No OIDC token, queue read, mark, deletion or GitHub Issue request was made/);
  } finally {
    fs.rmSync(temporary, {recursive: true, force: true});
  }
});
