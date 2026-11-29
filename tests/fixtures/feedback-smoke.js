// Test-only driver. Native --smoke runs block the internet; Android is disconnected.
// First exercise a REAL failed offline fetch, then MOCK every response. Never use
// this driver against a production/network-enabled browser or app context.
(function () {
  window.__feedbackSmokePassed = false;
  window.__feedbackSmokeError = null;
  window.__feedbackSmokePromise = (async function () {
    var form = document.getElementById('feedback-form');
    var status = document.getElementById('feedback-status');
    var button = form && form.querySelector('button[type="submit"]');
    var endpoint = 'https://script.google.com/macros/s/AKfycbw3tHCOgdv2brR87JVGsVRZuXZJgn1IpvnbTUnnEBWFLz_t72gqwdGFbe3HLa-LOe22/exec';
    var realFetch = window.fetch;
    function check(value, message) { if (!value) throw Error(message); }
    function fill() { form.elements.title.value = 'অ্যাপ পরীক্ষার মতামত'; form.elements.body.value = 'শুধু বিচ্ছিন্ন পরীক্ষায়: <b>@name</b> & বাংলা।'; form.elements.website.value = ''; }
    function send() { form.dispatchEvent(new Event('submit', {bubbles:true, cancelable:true})); }
    async function settled() {
      for (var n = 0; n < 200 && button.disabled; n++) await new Promise(function (resolve) { setTimeout(resolve, 25); });
      check(!button.disabled, 'feedback request did not finish');
    }
    function retained() { check(form.elements.body.value.indexOf('শুধু বিচ্ছিন্ন') === 0, 'failed submit erased text'); }
    try {
      check(form && status && button && !button.disabled, 'bundled feedback form is not ready');
      check(document.querySelector('.feedback-next a').getAttribute('href') === 'index.html', 'feedback must not link to public issue submission');
      check(document.querySelector('.feedback-security a').href === 'https://github.com/numb-netizen/Temp/security/advisories/new', 'wrong private security destination');
      check(document.getElementById('feedback-website').closest('[hidden]'), 'honeypot must be hidden');
      // All harnesses deny this one real outbound request BEFORE it can leave.
      fill(); send(); await settled(); retained();
      check(status.textContent.indexOf('নিশ্চিত হওয়া যায়নি') >= 0, 'offline request falsely reported success');
      var calls = 0, mode = 200, finish;
      window.fetch = async function (url, options) {
        calls++;
        check(url === endpoint && options.method === 'POST', 'unexpected feedback endpoint/method');
        check(options.headers['Content-Type'] === 'text/plain;charset=utf-8', 'Apps Script needs a simple text/plain POST');
        check(options.credentials === 'omit' && options.redirect === 'follow' && options.referrerPolicy === 'no-referrer', 'feedback privacy/redirect options missing');
        var data = JSON.parse(options.body);
        check(Object.keys(data).sort().join(',') === 'body,page,site,title,website', 'unexpected data collection');
        check(data.title === 'অ্যাপ পরীক্ষার মতামত' && data.body.indexOf('শুধু বিচ্ছিন্ন') === 0, 'payload changed');
        check(data.site === 'WLS' && data.page === location.pathname && data.website === '', 'page or honeypot missing');
        if (mode === 'offline') throw new TypeError('mock network failure');
        if (mode === 'pending') return new Promise(function (resolve) { finish = resolve; });
        if (mode === 'invalid') return new Response('not json', {status:200});
        return new Response(JSON.stringify(mode === 200 ? {accepted:true} : mode === 'quota' ? {error:'rate_limit'} : {error:'test_only'}),
          {status:typeof mode === 'number' ? mode : 200, headers:{'content-type':'application/json'}});
      };
      fill(); send(); await settled();
      check(status.textContent.indexOf('গ্রহণ করা হয়েছে') >= 0 && form.elements.body.value === '', 'accepted response not handled');
      for (var value of ['quota', 429, 400, 503, 'offline', 'invalid']) {
        mode = value; fill(); send(); await settled(); retained();
        check(status.textContent.indexOf('গ্রহণ করা হয়েছে') < 0, 'failure falsely reported success');
        if (mode === 429 || mode === 'quota') check(status.textContent === 'এক ঘণ্টা পরে আবার চেষ্টা করো', 'quota message missing');
      }
      mode = 'pending'; fill(); var before = calls; send(); send();
      check(calls === before + 1 && button.disabled, 'duplicate in-flight submission');
      form.elements.body.value = 'আমার নতুন লেখা';
      finish(new Response('{"accepted":true}', {status:200, headers:{'content-type':'application/json'}}));
      await settled();
      check(form.elements.body.value === 'আমার নতুন লেখা', 'in-flight edits were erased');
      check(calls === 8, 'unexpected number of mocked submissions');
      form.reset(); status.textContent = '';
      window.__feedbackSmokePassed = true;
    } finally { window.fetch = realFetch; }
  }()).catch(function (error) { window.__feedbackSmokeError = String(error.stack || error); return false; });
  return true;
}());
