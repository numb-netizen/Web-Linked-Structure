(function () {
  var form = document.getElementById('feedback-form');
  var status = document.getElementById('feedback-status');
  if (!form || !status) return;
  var button = form.querySelector('button[type="submit"]');
  button.disabled = false;
  var endpoint = 'https://script.google.com/macros/s/AKfycbw3tHCOgdv2brR87JVGsVRZuXZJgn1IpvnbTUnnEBWFLz_t72gqwdGFbe3HLa-LOe22/exec';
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (button.disabled) return; // Also prevent duplicate programmatic submits while pending.
    var enteredTitle = form.elements.title.value, enteredBody = form.elements.body.value;
    var title = enteredTitle.trim(), body = enteredBody.trim(), website = form.elements.website.value;
    if (!title || !body) { status.textContent = 'বিষয় ও মতামত দুটোই লিখো।'; return; }
    if (title.length > 120 || body.length > 500) { status.textContent = 'বিষয় সর্বোচ্চ ১২০ ও মতামত সর্বোচ্চ ৫০০ অক্ষরে লিখো।'; return; }
    button.disabled = true;
    status.textContent = 'পাঠানো হচ্ছে…';
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 15000);
    try {
      // text/plain keeps this a simple CORS POST; Apps Script serves its JSON via a redirect.
      var response = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
        credentials:'omit', cache:'no-store', redirect:'follow', referrerPolicy:'no-referrer',
        body:JSON.stringify({title:title, body:body, site:'WLS', page:location.pathname, website:website}), signal:controller.signal});
      if (response.status === 429) { status.textContent = 'এক ঘণ্টা পরে আবার চেষ্টা করো'; return; }
      var result = await response.json();
      if (result && result.error === 'rate_limit') { status.textContent = 'এক ঘণ্টা পরে আবার চেষ্টা করো'; return; }
      if (response.status === 400) { status.textContent = 'বিষয় ও মতামত যাচাই করে আবার পাঠাও। লেখাটি রয়ে গেছে।'; return; }
      if (!response.ok || !result || result.accepted !== true) throw new Error('unconfirmed');
      // Preserve even whitespace-only edits made while the request was in flight.
      if (form.elements.title.value === enteredTitle && form.elements.body.value === enteredBody
          && form.elements.website.value === website) form.reset();
      status.textContent = 'তোমার মতামত গ্রহণ করা হয়েছে। এটি শুধু সাইট পরিচালকের কাছে যায়। ধন্যবাদ!';
    } catch (error) {
      status.textContent = 'মতামত গ্রহণ হয়েছে কি না নিশ্চিত হওয়া যায়নি। ইন্টারনেট ও সংযোগ যাচাই করো। লেখা রয়ে গেছে; আবার পাঠালে একই মতামত দুবার যেতে পারে।';
    } finally { clearTimeout(timer); button.disabled = false; }
  });
}());
