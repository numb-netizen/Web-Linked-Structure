// Public web origin only. Native apps retain their existing offline storage origin and flat files.
const SITE_ORIGIN = 'https://chugc.cc.cd';
function publicPath(file) {
  if (file === 'index.html') return '/';
  if (!/^[A-Za-z0-9_-]+\.html$/.test(file)) throw new Error(`Not a public page filename: ${file}`);
  return '/' + file.slice(0, -5) + '/';
}
function sourceFileFor(urlPath) {
  if (urlPath === '/') return 'index.html';
  const match = /^\/([A-Za-z0-9_-]+)\/$/.exec(urlPath);
  if (!match) throw new Error(`Not a clean public page path: ${urlPath}`);
  return match[1] + '.html';
}
module.exports = {SITE_ORIGIN, publicPath, sourceFileFor};
