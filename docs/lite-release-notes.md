# CHUGC Study Portal Lite {{VERSION}}

Full-এর পাশাপাশি বর্তমান private Apps Script feedback ও আলাদা ঐচ্ছিক নাম/ইমেইল ঘরসহ **Lite {{VERSION}}**। আগের প্রকাশিত Full/Lite release/tag/assets অপরিবর্তিত আছে। এটি আলাদা ছোট **system-WebView** বিকল্প; Electron, Chromium বা ব্যক্তিগত .NET runtime bundle করা হয়নি।

| প্যাকেজ | ডাউনলোড | প্রকৃত archive-এর মাপ |
| --- | --- | --- |
{{SIZE_TABLE}}

## Windows x64

- **Windows 10 version 1903+ / Windows 11**, **.NET Framework 4.8+** ও **Microsoft Edge WebView2 Runtime** প্রয়োজন। এই Windows সংস্করণে Framework 4.8 OS component; WebView2 সাধারণত Windows 11 ও অনেক Windows 10-এ থাকে, কিন্তু সব পরিবর্তিত/পুরোনো installation-এ নিশ্চিত নয়। অনুপস্থিত হলে Microsoft-এর official source থেকে আলাদা install লাগবে; অ্যাপ কিছু স্বয়ংক্রিয়ভাবে download/install করে না। **.NET 10 Desktop Runtime প্রয়োজন নেই।**
- ZIP-এর **সব ফাইল extract** করে `CHUGC-Study-Portal-Lite.exe` চালান। Administrator access বা loopback server প্রয়োজন নেই। WebView2 virtual-host mapping থেকে bundled পেজ চলে—`https://chugc.cc.cd/` এখানে স্থানীয় snapshot, live page fetch নয়।
- **Unsigned beta**; SmartScreen সতর্ক করতে পারে। SHA-256 যাচাই করুন; Windows security বন্ধ করবেন না। ARM/32-bit native Windows build নয়।

## Linux

- `.deb`: **Ubuntu 24.04 / Debian 12+ compatible system**, Python 3.9+, PyGObject, GTK 3 ও **WebKitGTK 4.1 (2.40+)**। Ubuntu 24.04 x86_64-এ installed-package GUI test হয়েছে। Package-এর `Architecture: all` মানে Python/assets architecture-independent; প্রতিটি Linux distribution/CPU-তে test করা হয়েছে—এমন দাবি নয়।
- `sudo apt install ./CHUGC-Study-Portal-Lite-{{VERSION}}-linux.deb` দিয়ে install, তারপর menu বা terminal-এ `chugc-study-portal-lite`। `.deb` অন্য distribution-এ সরাসরি install হয় না। Dependencies না থাকলে apt ইন্টারনেট থেকে বড় অতিরিক্ত download/install করতে পারে।
- শুধু public bundled static files-এর জন্য `127.0.0.1:19829`-এ server; LAN-এ bind নয়, directory listing/write API নেই। Port occupied থাকলে নিরাপদে startup বন্ধ হয়। Root হিসেবে চালাবেন না, browser sandbox বন্ধ করবেন না।

## কাজ, offline ও তথ্য

- স্থানীয় বাংলা fonts, অধ্যায়ের tracker, বিজ্ঞান/মানবিক/ব্যবসায় শিক্ষার তিন routine, **১৩০ প্রশ্নের বাংলা MCQ** ও worksheet offline কাজ করে। MCQ start/answer/submit/review, সাত দিনের প্রতিটি routine, পৃষ্ঠা বদল ও process restart-এর পর tracker/theme persistence—দুই OS-এর **আসল packaged app**-এ পরীক্ষা হয়েছে। `TEST-RESULTS.json`-এ ব্যবহৃত system-engine version ও ফল আছে। এটি beta smoke/regression পরীক্ষা, সব OS/hardware-এ নিশ্চয়তা নয়।
- ভিডিও, feedback, college portal, WhatsApp ও external links-এর জন্য internet প্রয়োজন। Portal credentials অ্যাপ নেয় না। External page সাধারণ browser-এ; permissions deny, কোনো native JS bridge বা analytics/account যোগ হয়নি।
- Lite, full app, Android, পুরোনো HSC Lite ও browser-এর profile **আলাদা**। Automatic progress migration/sync নেই; পুরোনো progress রাখতে পুরোনো app/data মুছবেন না। Lite profile clear করলে নিজের স্থানীয় progress হারাবে।
- নতুন site snapshot-এর জন্য নতুন Lite package লাগে; binary/site auto-update নেই। **ছোট archive মানেই dependencies-সহ মোট install size ছোট বা RAM কম—এমন নিশ্চয়তা নয়।**

## সাইট ও অ্যাপের নিজস্ব feedback

বর্তমান source-এর `feedback.html` থেকে মতামত Google Apps Script দিয়ে **শুধু সাইট পরিচালকের কাছে যায়**; স্বয়ংক্রিয় GitHub Issue নয়। অ্যাপ হলে Full/Lite, version ও OS জানান। লগইন লাগে না; ইন্টারনেট ও JavaScript লাগে। `{accepted:true}` ছাড়া সফল দেখায় না; `{error:'rate_limit'}`-এ “এক ঘণ্টা পরে আবার চেষ্টা করো” দেখায়। Offline/ব্যর্থতায় ও পাঠানোর মাঝখানে সম্পাদনা করলে লেখা থাকে; response হারালে আবার পাঠানোয় duplicate হতে পারে। যোগাযোগ চাইলে নিজের নাম ও ইমেইল আলাদা ঐচ্ছিক ঘরে দিন; দুটোই খালি রাখা যায়। Credential, অন্যের তথ্য বা নিরাপত্তার দুর্বলতা পাঠাবেন না; নিরাপত্তা রিপোর্ট শুধু https://github.com/numb-netizen/Temp/security/advisories/new (বিদ্যমান same-owner private পথ; login প্রয়োজন)।

Request হলো `text/plain;charset=utf-8` POST-এর JSON `{title, body, site:'WLS', page:location.pathname, website:<hidden honeypot value>}`। দেওয়া হলে ঐচ্ছিক নাম/ইমেইল লেবেলসহ `body`-তেই যায়; আলাদা JSON field নয়। যোগাযোগের তথ্য/লেবেলসহ মোট `body` সর্বোচ্চ ৫০০ অক্ষর, কাউন্টার দেখায়; সীমা ছাড়ালে কিছু truncate/erase হয় না। Tracker/quiz/profile বা query/hash পাঠানো হয় না। Native smoke-এ network-blocked offline request ও **mocked** accepted/quota/server/network failure পরীক্ষা হয়; production test submission নয়। Release gate-ও static configuration পরীক্ষা, live delivery/CORS certification নয়।

আগের প্রকাশিত app/package-এর bundled পুরোনো form এই source পরিবর্তনে বদলায় না এবং পুরোনো service retire হলে কাজ নাও করতে পারে। সেক্ষেত্রে https://chugc.cc.cd/feedback.html ব্যবহার করুন; progress রাখতে app/data মুছবেন না। পুরোনো release/tag/assets এবং Supabase-এর pending records/Temp service অক্ষত; কোনো queue migration, drain বা Issue publication নয়।

## যাচাই ও উৎস

`SHA256SUMS.txt` দুই package এবং public metadata-এর hash রাখে। `BUILD-INFO.json`-এ প্রকৃত byte size, exact source/run ও runtime requirements। `START-HERE.txt`-এ install/data নির্দেশনা। Windows ZIP-এর WebView2 SDK adapter/loader ছাড়া browser engine ও framework runtime বিতরণ করা হয়নি; SDK license এবং bundled fonts-এর license সঙ্গে আছে।

ব্যবহারনীতি: [এই build-এর source-এর LICENSE](https://github.com/numb-netizen/Web-Linked-Structure/blob/{{SOURCE_SHA}}/LICENSE)। প্রয়োজনীয় স্বত্ব ও অনুমোদন থাকা নতুন নিজস্ব অংশে অনুমতিনির্ভর নীতি; পুরোনো AGPL/GPL অধিকার, অনুমতি নেই এমন inherited অংশ ও third-party licence অক্ষত। Windows-এ `LICENSE.txt`, Linux-এর package `copyright`, পাশে `THIRD-PARTY-NOTICES.txt` ও `LICENSE-AGPL-3.0-legacy.txt` থাকে। Footer-এর ব্যবহার/লাইসেন্স পৃষ্ঠা offline-ও পড়া যায়। এই notes template পুরোনো release বা pre-policy beta.3 artifact-কে retroactively relicence করে না।

- Source commit: [`{{SOURCE_SHA}}`](https://github.com/numb-netizen/Web-Linked-Structure/commit/{{SOURCE_SHA}})
- Build and native tests: {{RUN_URL}}
- এই immutable prerelease: {{RELEASE_URL}}
- Download page: https://chugc.cc.cd/android-app.html#lite-download
- Full desktop apps / পরীক্ষামূলক debug Android (পৃথক release): https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v{{VERSION}}
- প্রধান signed Android (পৃথক, Lite signing নয়): https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v{{VERSION}}-android-signed
- আগের Lite beta.1 (অপরিবর্তিত): https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-lite-v1.0.0-beta.1
