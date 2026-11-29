# CHUGC Study Portal {{VERSION}}

> এই template Full/debug three-platform publisher-এর জন্য; প্রধান Android download [পৃথক release-signed {{VERSION}}](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v{{VERSION}}-android-signed)। Full archive-এর APK signed release হিসেবে relabel করা হয়নি; Android signing-এর notes আলাদা।

এই সাইটের নিজস্ব Android, Windows ও Linux অ্যাপের **পরীক্ষামূলক {{VERSION}}**। আগের প্রকাশিত release/tag/assets অপরিবর্তিত আছে। এই build-এ বর্তমান private Apps Script feedback ও আলাদা ঐচ্ছিক নাম/ইমেইল ঘর আছে; ৫০০ অক্ষরের যৌথ সীমা বজায় থাকে। কলেজের আনুষ্ঠানিক অ্যাপ, Play Store প্রকাশনা বা Microsoft Store সংস্করণ নয়।

## কোন ফাইলটি নেবে?

| ডিভাইস | প্যাকেজ | প্রয়োজন |
| --- | --- | --- |
| Android | `CHUGC-Study-Portal-{{VERSION}}-android-debug.apk` | Android 6.0+ ও Android System WebView; platform WebView ব্যবহারের কারণে APK-তে নির্দিষ্ট CPU ABI-র native library নেই |
| Windows | `CHUGC-Study-Portal-{{VERSION}}-windows-x64-setup.exe` | Windows 10/11 x64; Chromium অ্যাপের সঙ্গেই আছে, আলাদা .NET/WebView2 লাগে না |
| Linux | `CHUGC-Study-Portal-{{VERSION}}-linux-x86_64.AppImage` | সমর্থিত x86_64 desktop Linux; GTK/NSS-সহ system libraries ও কিছু distribution-এ FUSE লাগতে পারে |

### Android

APK ডাউনলোড করে খুলুন। Android চাইলে শুধু ব্যবহৃত browser/file manager-এর জন্য **Install unknown apps** অনুমতি দিন, সতর্কতা পড়ে সিদ্ধান্ত নিন এবং পরে অনুমতি বন্ধ করুন। এই archive/template-এর APK **debug-signed ও debuggable পরীক্ষামূলক APK**; প্রধান release-signed Android-এর চেয়ে signing key আলাদা। এই debug install-এ নতুন signed APK সরাসরি update হবে না। পুরোনো progress রাখতে app আনইনস্টল/data clear করবেন না; automatic migration/sync নেই। নতুন install-এর জন্য উপরের পৃথক signed release ব্যবহার করুন; এটিও Play Store certification নয়।

নিজস্ব application ID `bd.edu.chugc.studyportal`, তাই আগের `bd.edu.hsc2027` অ্যাপের পাশাপাশি রাখা যাবে। পুরোনো অ্যাপের অগ্রগতি আপনাআপনি আসে না। পুরোনো ডেটা রাখতে পুরোনো অ্যাপ আনইনস্টল করবেন না।

### Windows

Installer চালিয়ে নিজের account-এর জন্য install করুন। এটি **unsigned beta**; SmartScreen/অন্য নিরাপত্তা সতর্কতা আসতে পারে। কেবল এই repository-র বিশ্বস্ত release থেকে নামান, checksum মিলিয়ে সতর্কতা পড়ে সিদ্ধান্ত নিন; সুরক্ষা ব্যবস্থা বন্ধ করবেন না। ARM Windows-এর native build এতে নেই।

### Linux

নিজের ডাউনলোড করা ফাইলের directory-তে:

```sh
chmod +x CHUGC-Study-Portal-{{VERSION}}-linux-x86_64.AppImage
./CHUGC-Study-Portal-{{VERSION}}-linux-x86_64.AppImage
```

কিছু distribution-এ উপযুক্ত FUSE package লাগবে। FUSE না থাকলে AppImage-এর `--appimage-extract` এবং `squashfs-root/AppRun` বিকল্প ব্যবহার করা যায়; প্রয়োজনীয় system libraries ও sandbox support তখনও লাগবে। অ্যাপকে root হিসেবে চালাবেন না বা sandbox বন্ধ করবেন না। ARM Linux build নয়।

## কী কী থাকবে?

- অফলাইনে ৩৫টি পড়ার পেজ, স্থানীয় বাংলা ফন্ট, তিন বিভাগের স্টাডি রুটিন, ১৩০ প্রশ্নের বাংলা MCQ ও প্রশ্নের শিট।
- স্থানীয় অধ্যায় ট্র্যাকার, light/dark theme এবং হালকা animation control; OS reduced-motion preference অগ্রাধিকার পায়।
- MCQ উত্তর/ফলাফল সার্ভারে যায় না এবং refresh করলে চলমান quiz মুছে যায়। ট্র্যাকার এই app installation-এই থাকে; browser/পুরোনো app/অন্য device-এর সঙ্গে sync বা automatic migration নেই।
- Android অনলাইনে `https://chugc.cc.cd/` থেকে সম্পূর্ণ hash-যাচাইকৃত site update প্রস্তুত করতে পারে; ব্যবহারকারীর সম্মতির আগে কপি বদলায় না। Desktop-এ নতুন site snapshot পেতে নতুন app build লাগে। কোনো OS-এই binary auto-update বা auto-install নেই।
- ভিডিও, WhatsApp, feedback ও বাইরের portal-এর জন্য ইন্টারনেট লাগে। Portal password অ্যাপ নেয় না; বাইরের portal নিজস্ব browser-এ খোলে।

App data মুছলে/Android app uninstall করলে স্থানীয় অগ্রগতি হারাবে। এই beta-তে বাস্তব ডিভাইসের সব পরিবেশে কাজ করার নিশ্চয়তা নেই।

## সাইট ও অ্যাপের নিজস্ব feedback

বর্তমান source-এর `feedback.html` থেকে মতামত Google Apps Script দিয়ে **শুধু সাইট পরিচালকের কাছে যায়**; স্বয়ংক্রিয় GitHub Issue নয়। অ্যাপ হলে Full/Lite, version ও OS জানান। লগইন লাগে না; ইন্টারনেট ও JavaScript লাগে। `{accepted:true}` ছাড়া সফল দেখায় না; `{error:'rate_limit'}`-এ “এক ঘণ্টা পরে আবার চেষ্টা করো” দেখায়। Offline/ব্যর্থতায় ও পাঠানোর মাঝখানে সম্পাদনা করলে লেখা থাকে; response হারালে আবার পাঠানোয় duplicate হতে পারে। যোগাযোগ চাইলে নিজের নাম ও ইমেইল আলাদা ঐচ্ছিক ঘরে দিন; দুটোই খালি রাখা যায়। Credential, অন্যের তথ্য বা নিরাপত্তার দুর্বলতা পাঠাবেন না; নিরাপত্তা রিপোর্ট শুধু https://github.com/numb-netizen/Temp/security/advisories/new (বিদ্যমান same-owner private পথ; login প্রয়োজন)।

Request হলো `text/plain;charset=utf-8` POST-এর JSON `{title, body, site:'WLS', page:location.pathname, website:<hidden honeypot value>}`। দেওয়া হলে ঐচ্ছিক নাম/ইমেইল লেবেলসহ `body`-তেই যায়; আলাদা JSON field নয়। যোগাযোগের তথ্য/লেবেলসহ মোট `body` সর্বোচ্চ ৫০০ অক্ষর, কাউন্টার দেখায়; সীমা ছাড়ালে কিছু truncate/erase হয় না। Tracker/quiz/profile বা query/hash পাঠানো হয় না। Native smoke-এ network-blocked offline request ও **mocked** accepted/quota/server/network failure পরীক্ষা হয়; production test submission নয়। Release gate-ও static configuration পরীক্ষা, live delivery/CORS certification নয়।

আগের প্রকাশিত app/package-এর bundled পুরোনো form এই source পরিবর্তনে বদলায় না এবং পুরোনো service retire হলে কাজ নাও করতে পারে। সেক্ষেত্রে https://chugc.cc.cd/feedback.html ব্যবহার করুন; progress রাখতে app/data মুছবেন না। পুরোনো release/tag/assets এবং Supabase-এর pending records/Temp service অক্ষত; কোনো queue migration, drain বা Issue publication নয়।

## যাচাই ও সোর্স

`SHA256SUMS.txt` দিয়ে ডাউনলোডের integrity যাচাই করুন (Linux: `sha256sum -c SHA256SUMS.txt`; Windows: `Get-FileHash <ফাইল> -Algorithm SHA256`)। Checksum file একই release থেকে নামাতে হবে। SHA-256 মিললেই publisher identity বা Windows signature প্রমাণ হয় না।

`ANDROID-VERIFICATION.txt`-এ APK identity ও public signing-certificate fingerprint এবং `BUILD-INFO.json`-এ source commit, CI run ও installer hashes আছে। **কোনো private key/password প্রকাশ করা হয়নি।**

- Source commit: `{{SOURCE_SHA}}`
- Build workflow: {{RUN_URL}}
- Release: {{RELEASE_URL}}
- ব্যবহারনীতি: [এই build-এর source-এর LICENSE](https://github.com/numb-netizen/Web-Linked-Structure/blob/{{SOURCE_SHA}}/LICENSE)—প্রয়োজনীয় স্বত্ব ও অনুমোদন থাকা নতুন নিজস্ব অংশে অনুমতিনির্ভর/সর্বস্বত্ব সংরক্ষিত নীতি। আগের AGPL/GPL অধিকার, অনুমতি নেই এমন inherited material ও third-party-র নিজস্ব শর্ত অক্ষত; পুরো mixed source tree-কে proprietary বলা হচ্ছে না। Bundled `LICENSE.txt`, `THIRD-PARTY-NOTICES.txt`, `LICENSE-AGPL-3.0-legacy.txt` এবং in-app offline ব্যবহার/লাইসেন্স পৃষ্ঠা দেখুন। পুরোনো release বা pre-policy beta.3 artifact-এর সঙ্গে দেওয়া লাইসেন্স এই template পরিবর্তনে বদলায় না।
