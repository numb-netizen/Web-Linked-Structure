(function () {
  var form = document.getElementById('feedback-form');
  var status = document.getElementById('feedback-status');
  if (!form || !status) return;
  var button = form.querySelector('button[type="submit"]');
  var nameInput = form.elements.name, emailInput = form.elements.email;
  var lengthHint = document.getElementById('feedback-length');
  var endpoint = 'https://script.google.com/macros/s/AKfycbw3tHCOgdv2brR87JVGsVRZuXZJgn1IpvnbTUnnEBWFLz_t72gqwdGFbe3HLa-LOe22/exec';
  function messageBody(message, name, email) {
    var contact = [];
    if (name) contact.push('নাম: ' + name);
    if (email) contact.push('ইমেইল: ' + email);
    // Keep the deployed five-field API: optional contact is readable in body,
    // not extra JSON keys that the existing Apps Script might silently ignore.
    return message + (contact.length ? '\n\nযোগাযোগ (ঐচ্ছিক)\n' + contact.join('\n') : '');
  }
  function updateLength() {
    if (!lengthHint) return;
    var total = messageBody(form.elements.body.value.trim(), nameInput ? nameInput.value.trim() : '', emailInput ? emailInput.value.trim() : '').length;
    var digits = String(total).replace(/\d/g, function (digit) { return '০১২৩৪৫৬৭৮৯'[Number(digit)]; });
    lengthHint.textContent = 'যোগাযোগের তথ্যসহ ' + digits + ' / ৫০০ অক্ষর।';
  }
  form.addEventListener('input', updateLength);
  updateLength();
  button.disabled = false;
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (button.disabled) return; // Also prevent duplicate programmatic submits while pending.
    var enteredTitle = form.elements.title.value, enteredBody = form.elements.body.value;
    // Missing optional inputs still allow an older cached form to send feedback.
    var enteredName = nameInput ? nameInput.value : '', enteredEmail = emailInput ? emailInput.value : '';
    var title = enteredTitle.trim(), message = enteredBody.trim(), name = enteredName.trim(), email = enteredEmail.trim();
    var website = form.elements.website.value;
    if (!title || !message) { status.textContent = 'বিষয় ও মতামত দুটোই লিখো।'; return; }
    if (title.length > 120 || message.length > 500) { status.textContent = 'বিষয় সর্বোচ্চ ১২০ ও মতামত সর্বোচ্চ ৫০০ অক্ষরে লিখো।'; return; }
    if (name.length > 80 || email.length > 254 || /[\u0000-\u001f\u007f]/.test(name + email)) {
      status.textContent = 'নাম সর্বোচ্চ ৮০ ও ইমেইল সর্বোচ্চ ২৫৪ অক্ষরে দাও; চাইলে দুটোই খালি রাখতে পারো।'; return;
    }
    if (email && !emailInput.checkValidity()) { status.textContent = 'ইমেইলটি যাচাই করো অথবা ঘরটি খালি রাখো।'; return; }
    var body = messageBody(message, name, email);
    if (body.length > 500) { status.textContent = 'ঐচ্ছিক যোগাযোগের তথ্যসহ মোট লেখা ৫০০ অক্ষরের মধ্যে রাখো। কোনো লেখা মুছে দেওয়া হয়নি।'; return; }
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
      // Preserve all edits, including a name/contact change or whitespace-only edit.
      var unchanged = form.elements.title.value === enteredTitle && form.elements.body.value === enteredBody
        && (!nameInput || nameInput.value === enteredName) && (!emailInput || emailInput.value === enteredEmail)
        && form.elements.website.value === website;
      if (unchanged) {
        form.reset(); updateLength();
        status.textContent = 'তোমার মতামত গ্রহণ করা হয়েছে। এটি শুধু সাইট পরিচালকের কাছে যায়। ধন্যবাদ!';
      } else {
        status.textContent = 'পাঠানো মতামতটি গ্রহণ করা হয়েছে। পরে করা পরিবর্তনগুলো পাঠানো হয়নি; সেগুলো ফর্মে রয়ে গেছে।';
      }
    } catch (error) {
      status.textContent = 'মতামত গ্রহণ হয়েছে কি না নিশ্চিত হওয়া যায়নি। ইন্টারনেট ও সংযোগ যাচাই করো। লেখা রয়ে গেছে; আবার পাঠালে একই মতামত দুবার যেতে পারে।';
    } finally { clearTimeout(timer); button.disabled = false; }
  });
}());
