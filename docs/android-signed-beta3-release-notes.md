# CHUGC Study Portal 1.0.0-beta.3 — Android release-signed beta

বর্তমান source থেকে নতুন **non-debuggable release APK**, maintainer-এর আগের স্থায়ী key দিয়েই signed। নতুন private Apps Script feedback, আলাদা ঐচ্ছিক নাম/ইমেইল, মোট ৫০০ অক্ষরের body budget, বর্তমান college/archive/gallery, ICT quiz এবং native-safe clean-URL snapshot অন্তর্ভুক্ত। কোনো পুরোনো release বা pre-policy beta.3 candidate থেকে stale APK প্রকাশ করা হয়নি।

## ডাউনলোড ও যাচাই

[Signed Android beta.3 release](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v1.0.0-beta.3-android-signed) · [সরাসরি APK](https://github.com/numb-netizen/Web-Linked-Structure/releases/download/study-portal-v1.0.0-beta.3-android-signed/CHUGC-Study-Portal-1.0.0-beta.3-android-release.apk) · [checksums](https://github.com/numb-netizen/Web-Linked-Structure/releases/download/study-portal-v1.0.0-beta.3-android-signed/SHA256SUMS.txt) · [public publication record](../data/android-signed-release.json)।

- `CHUGC-Study-Portal-1.0.0-beta.3-android-release.apk`: **13,269,533 bytes**, Android 6.0+ / Android System WebView।
- Application ID `bd.edu.chugc.studyportal`; version `1.0.0-beta.3`, versionCode **3**।
- APK SHA-256: `fe33475b2e65a0eb554b14766c92a99011bde25374c824470cf8ee219c5ec87d`।
- আগের persistent public signing-certificate SHA-256: `b272f92a219ddaa5e9e3b9fc25a5a3d8544080e4bb381e0c7bbe858d301a8fc8`। এটি APK checksum বা private key নয়।
- সঙ্গে ঠিক পাঁচটি public file: APK, `ANDROID-SIGNING-CERT.der`, `ANDROID-VERIFICATION.txt`, `BUILD-INFO.json`, `SHA256SUMS.txt`। Private key/password/instrumentation APK নয়।

## Exact source ও tests

- Source: [`5e7d39aad85386b918d95ac781f14df92033160f`](https://github.com/numb-netizen/Web-Linked-Structure/tree/5e7d39aad85386b918d95ac781f14df92033160f)।
- Producing [protected signing run 46250300144](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250300144): `check`, `release-test`, `sign`, `install`, `draft` সব সফল, attempt 1।
- Exact unsigned non-debuggable payload-এ disposable test signer দিয়ে offline feature instrumentation; তারপর payload না বদলে persistent key দিয়ে signing, pinned signer/v1+v2/zip alignment/identity checks এবং actual signed APK-র key-less offline install/launch ও rejected `run-as`।
- একই source-এর [website regression](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250159581) এবং [Android WebView/update tests](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250337134) সফল।
- Native feedback tests offline/mocked। আলাদা একবারের অনুমতিপ্রাপ্ত [live browser check](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250190972)-এ একটি anonymous plain-text POST readable `{accepted:true}` পেয়েছে; একই test ID-র Gmail receipt ব্যক্তিগতভাবে যাচাই হয়েছে। এটি সব device, contact variant, quota বা ভবিষ্যৎ delivery-র নিশ্চয়তা নয়। কোনো recipient address প্রকাশ করা হয়নি।

## Data ও update safety

Existing release-signed beta.2-এর application ID, persistent signer, storage origin ও tracker keys বজায় আছে; versionCode 2 থেকে 3। **পুরোনো app আনইনস্টল/data clear করবেন না।** সব পুরোনো device/profile update করে পরীক্ষা করা হয়েছে—এমন দাবি নয়।

**Debug-signed APK-গুলোর signer আলাদা।** নতুন release APK দিয়ে সেই debug installation সরাসরি update হবে না; একই application ID বলে পাশে আলাদা install-এর দাবিও নয়। পুরোনো progress রাখতে পুরোনো app/data রেখে প্রয়োজন হলে https://chugc.cc.cd/ ব্যবহার করুন। Automatic cross-app/device migration, export বা sync নেই। Android signature checks bypass করা হয়নি।

Bundled reading pages/fonts, tracker, তিন routine ও বাংলা ১৩০-question MCQ offline থাকে। বাইরের video/portal/WhatsApp/feedback-এ internet লাগে। Android-এর hash-checked site-content update user consent চায়; APK/binary auto-install নয়। Portal password সংগ্রহ করা হয় না।

বর্তমান feedback ফর্ম Google Apps Script দিয়ে শুধু সাইট পরিচালকের কাছে যায়। নাম/ইমেইল খালি রাখলেও চলে; দিলে label-সহ একই body-তে যায়। `{accepted:true}` ছাড়া success নয়; rate limit-এ এক ঘণ্টা পরে চেষ্টা করতে বলে; failure/timeout/pending edits-এ লেখা থাকে। Response হারালে retry duplicate করতে পারে। Security vulnerabilities এই ফর্মে নয়: [আগের same-owner private security route](https://github.com/numb-netizen/Temp/security/advisories/new) (GitHub login প্রয়োজন)।

## Licensing ও সতর্কতা

[এই exact source-এর LICENSE](https://github.com/numb-netizen/Web-Linked-Structure/blob/5e7d39aad85386b918d95ac781f14df92033160f/LICENSE) কেবল প্রয়োজনীয় স্বত্ব/অনুমোদন থাকা নতুন নিজস্ব অংশে অনুমতিনির্ভর নীতি দেয়। আগে দেওয়া AGPL/GPL অধিকার, inherited material ও third-party terms অক্ষত; bundled offline licence/third-party/legacy notices পড়ুন। পুরোনো release বা `748c503` source-এর beta.3 candidates retroactively relicensed/replaced হয়নি।

এটি sideloaded beta, কলেজের official/Play Store-certified app বা পূর্ণ security audit নয়। Play Protect/installation warning সরার নিশ্চয়তা নেই; security বন্ধ করবেন না। Windows Full/Lite এখনো unsigned; Android signature Windows/Linux-কে sign করে না।

- [সব platform-এর download page](https://chugc.cc.cd/android-app/)
- [পৃথক Full Windows/Linux release](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v1.0.0-beta.3)
- [পৃথক Lite Windows/Linux release](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-lite-v1.0.0-beta.3)

পুরোনো সব beta.1/beta.2 GitHub Release-এর tags, notes, assets ও hashes অপরিবর্তিত। এই নতুন APK-কে পুরোনো debug archive-এর সঙ্গে গুলিয়ে ফেলবেন না।

GitHub Packages-এ একই পাঁচটি user-facing installer-এর download-only bundle ও digest/byte-verification-এর [আলাদা নথি](app-packages.md)। এটি runnable container নয়; Android ছাড়া Windows Full/Lite unsigned-ই আছে। [Beta.2-এর অপরিবর্তিত ঐতিহাসিক source/hash](android-signed-release-notes.md)।
