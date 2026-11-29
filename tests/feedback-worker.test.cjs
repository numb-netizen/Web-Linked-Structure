'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('retired WLS feedback worker and Issue processor cannot be run or scheduled again', () => {
  for (const file of ['.github/workflows/feedback-issues.yml', 'scripts/process-feedback.cjs']) {
    assert.equal(fs.existsSync(path.join(root,file)),false,file);
  }
  for (const file of fs.readdirSync(path.join(root,'.github/workflows')).filter(name => /\.ya?ml$/.test(name))) {
    const workflow = read('.github/workflows/'+file);
    assert.doesNotMatch(workflow,/process-feedback|feedback-issues|issues: write|^\s*(?:schedule|cron):/m,file);
  }
});

test('manual release gate validates the new transport without probing Supabase or sending any feedback', () => {
  const checker = read('scripts/check-feedback-service.cjs');
  assert.doesNotMatch(checker,/\bfetch\(|\/queue|\/mark|supabase\.co|id-token:|issues: write/);
  assert.match(checker,/productionRequests: 0/);
  assert.match(checker,/liveDeliveryVerified: false/);
  for (const file of ['app-release.yml','desktop-lite.yml']) {
    const workflow=read('.github/workflows/'+file);
    assert.match(workflow,/Validate feedback transport and native allowlist without production requests/);
    assert.match(workflow,/if: github\.event_name == 'workflow_dispatch' && inputs\.prepare_release\n\s+run: node scripts\/check-feedback-service\.cjs/);
  }
});
