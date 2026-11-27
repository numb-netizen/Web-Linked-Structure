'use strict';
// Last verified PUBLIC desktop/debug downloads, not the next build's version.
// Advance only after new immutable release assets have actually been published/verified.
// Primary release-signed Android remains in data/android-signed-release.json.
const assert = require('node:assert/strict');
const published = require('../data/app-downloads.json');
function checkPublishedDownloads(record = published) {
  assert.equal(record.schemaVersion, 1);
  assert.equal(record.repository, 'numb-netizen/Web-Linked-Structure');
  for (const kind of ['full', 'lite']) {
    const release = record[kind];
    assert.match(release.version, /^\d+\.\d+\.\d+-beta\.\d+$/);
    assert.equal(release.tag, `study-portal-${kind === 'lite' ? 'lite-' : ''}v${release.version}`);
    assert.ok(Number.isSafeInteger(release.releaseId) && release.releaseId > 0);
    assert.match(release.sourceCommit, /^[a-f0-9]{40}$/);
    const prefix = `CHUGC-Study-Portal${kind === 'lite' ? '-Lite' : ''}-${release.version}`;
    const expected = kind === 'full' ? {android: `${prefix}-android-debug.apk`, windows: `${prefix}-windows-x64-setup.exe`, linux: `${prefix}-linux-x86_64.AppImage`} :
      {windows: `${prefix}-windows-x64.zip`, linux: `${prefix}-linux.deb`};
    assert.deepEqual(release.files, expected, 'published filenames must match their own immutable release, not the next build');
  }
  return record;
}
const releaseUrl = kind => `https://github.com/${published.repository}/releases/tag/${published[kind].tag}`;
const downloadUrl = (kind, file) => `https://github.com/${published.repository}/releases/download/${published[kind].tag}/${file}`;
module.exports = {published, checkPublishedDownloads, releaseUrl, downloadUrl};
