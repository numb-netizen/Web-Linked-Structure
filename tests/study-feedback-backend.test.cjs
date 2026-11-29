'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.join(__dirname, '..');
function fingerprint(file) { return crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex'); }

test('only the WLS function source is retired; legacy Temp feedback and both SQL migrations remain byte-identical', () => {
  assert.equal(fs.existsSync(path.join(root,'supabase/functions/study-feedback/index.js')),false);
  assert.equal(fingerprint('supabase/functions/feedback/index.js'),'1bee01f45ea2680ecea52db58e0aebf88d3b28f0548af84e23785674514da5c1');
  assert.equal(fingerprint('supabase/migrations/20261118090000_feedback_queue.sql'),'613f989598fd362fd1dce3d9b8d5747dc754f8c3a88a4e3ef3a6ddc34e3f1490');
  assert.equal(fingerprint('supabase/migrations/20261119100000_study_feedback_queue.sql'),'3fccce9d51de12dd0de61850b13d77605510d46cba36d319cb372149abb011e8');
});

test('retirement documentation forbids touching old data and distinguishes the separate Temp service', () => {
  const docs=fs.readFileSync(path.join(root,'docs/feedback-worker.md'),'utf8');
  for (const text of ['After the new web form is deployed','study_feedback_queue','pending and delivered records','separate legacy Temp','Do not\nread, publish, mark, copy, drain, truncate or delete','not a database-table/data deletion']) assert.ok(docs.includes(text),text);
});
