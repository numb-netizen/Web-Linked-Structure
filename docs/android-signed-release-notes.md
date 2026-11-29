# CHUGC Study Portal 1.0.0-beta.2 — Android release-signed beta

> **ঐতিহাসিক beta.2 নথি।** বর্তমান [signed beta.3 release notes](android-signed-beta3-release-notes.md) আলাদা। নিচের source/run/hash ও beta.2 release bytes অপরিবর্তিত; এটি আর প্রধান download নয়।

Android-এর প্রধান download এখন **স্থায়ী maintainer key দিয়ে release-signed, non-debuggable APK**। এটি এখনো sideloaded beta—কলেজের আনুষ্ঠানিক app, Play Store publication/certification বা security audit নয়। Signing-এর পরও Play Protect/unknown-source/installation warning আসতে পারে; security বন্ধ করবেন না।

## ডাউনলোড ও যাচাই

- [Android release APK](https://github.com/numb-netizen/Web-Linked-Structure/releases/download/study-portal-v1.0.0-beta.2-android-signed/CHUGC-Study-Portal-1.0.0-beta.2-android-release.apk) — **4,150,762 bytes**, Android 6.0+ / Android System WebView।
- [SHA256SUMS.txt](https://github.com/numb-netizen/Web-Linked-Structure/releases/download/study-portal-v1.0.0-beta.2-android-signed/SHA256SUMS.txt), [ANDROID-VERIFICATION.txt](https://github.com/numb-netizen/Web-Linked-Structure/releases/download/study-portal-v1.0.0-beta.2-android-signed/ANDROID-VERIFICATION.txt), [public certificate](https://github.com/numb-netizen/Web-Linked-Structure/releases/download/study-portal-v1.0.0-beta.2-android-signed/ANDROID-SIGNING-CERT.der), [BUILD-INFO.json](https://github.com/numb-netizen/Web-Linked-Structure/releases/download/study-portal-v1.0.0-beta.2-android-signed/BUILD-INFO.json)। Private key/password বা instrumentation APK প্রকাশ করা হয়নি।
- Application ID: `bd.edu.chugc.studyportal`; version `1.0.0-beta.2`, versionCode `2`।

APK SHA-256:

```text
3423325779d6d0ae713f5495f3c0d8a9bc70039c6fd3171b38df2f10e5a094ec
```

Public signing-certificate SHA-256 (file checksum নয়):

```text
b272f92a219ddaa5e9e3b9fc25a5a3d8544080e4bb381e0c7bbe858d301a8fc8
```

APK hash সঠিক file bytes চেনে; certificate fingerprint signer চেনে। পরিচিত owner-controlled publication-এর fingerprint-এর সঙ্গে মিলিয়ে নিন—শুধু একই download-এর key/manifest পাওয়া নিজে থেকে owner identity-এর প্রমাণ নয়। Android SDK tools থাকলে `apksigner verify --verbose --print-certs <downloaded.apk>` দিয়ে signer যাচাই করা যায়। পরের signed release-এ একই স্থায়ী key রাখতে হবে।

## উৎস ও পরীক্ষার প্রমাণ

- Exact source: [`6b62d78d10af2a75c6691d8272ef8e50619fc3e1`](https://github.com/numb-netizen/Web-Linked-Structure/commit/6b62d78d10af2a75c6691d8272ef8e50619fc3e1)।
- Producing workflow: [45046015701](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/45046015701); `check`, `release-test`, `sign`, `install`, `draft` সব পাস। এটি আগের artifact থেকে metadata মেশানো নয়; ওই source/key দিয়ে পূর্ণ gated run-এর ফল।
- Unsigned non-debuggable release payload-এ disposable test key দিয়ে offline emulator instrumentation: বাংলা fonts/pages, tracker, তিন বিভাগের routine, ১৩০-question quiz ও mock/offline feedback। Production feedback test submission নয়।
- Protected manual-main job: tested payload অপরিবর্তিত, expected persistent certificate pin, v1+v2 signatures, zip alignment, package/version এবং non-debuggable/non-testOnly manifest যাচাই।
- Key-less job: **প্রকৃত signed APK** আবার verify করে offline install/launch এবং `run-as` debugging নিষিদ্ধ থাকা পরীক্ষা করেছে। এটি পূর্বের পূর্ণ payload instrumentation-এর বদলি নয়।
- Public release asset digests/size GitHub API-র সঙ্গে মিলিয়ে নথিভুক্ত। Agent sandbox-এ asset-download host সীমাবদ্ধ থাকায় আলাদা local APK verification চালানো হয়নি; cryptographic/payload/native verification উপরের CI gates-এ হয়েছে।

## পুরোনো Android app/data — গুরুত্বপূর্ণ

**আগের beta.1/beta.2 debug APK-গুলোর signing certificate আলাদা। নতুন signed APK দিয়ে সেগুলো সরাসরি update করা যাবে না। পুরোনো progress রাখতে app আনইনস্টল বা data clear করবেন না।** একই application ID; ওই debug app-এর পাশে এই release app আলাদাভাবে install করার দাবিও করা হচ্ছে না।

পুরোনো app রেখে [অনলাইন সাইট](https://chugc.cc.cd/) বা [বর্তমান feedback form](https://chugc.cc.cd/feedback.html) ব্যবহার করতে পারেন। Automatic export, migration, sync বা old-key recovery নেই; Android-এর signature update checks bypass করা হয়নি। পুরোনো `bd.edu.hsc2027` app-এর identity অবশ্য আলাদা, তার data-ও আলাদা থাকে।

## বৈশিষ্ট্য, feedback ও অন্য platform

Bundled পেজ, বাংলা fonts, ১৩০ MCQ, তিন routine ও local tracker অফলাইনে থাকে। Site-content update হলে সম্পূর্ণ hash-যাচাই ও ব্যবহারকারীর সম্মতির নিয়ম থাকে; APK/binary auto-update নয়। Video, external portal, WhatsApp ও feedback-এ internet লাগে। কোনো portal password নেওয়া হয় না।

সাধারণ সমস্যা [বর্তমান অনলাইন feedback form](https://chugc.cc.cd/feedback.html)-এ পাঠান; Google Apps Script দিয়ে মতামত **শুধু সাইট পরিচালকের কাছে যায়**, automatic public Issue নয়। লগইন লাগে না; ইন্টারনেট ও JavaScript লাগে। বেশি অনুরোধ হলে “এক ঘণ্টা পরে আবার চেষ্টা করো” দেখায়। যোগাযোগ চাইলে বর্তমান ফর্মের আলাদা ঐচ্ছিক ঘরে নিজের নাম ও ইমেইল দিতে পারেন; না দিলেও পাঠানো যায়। Credential, অন্যের তথ্য বা security vulnerability নয়। এই ঐতিহাসিক APK-এর bundled পুরোনো form-এ অবসরপ্রাপ্ত endpoint থাকতে পারে; অনলাইন ফর্ম ব্যবহার করুন, progress রাখতে app/data মুছবেন না। APK/release-এর bytes বা পুরোনো পরীক্ষার ফল বদলায়নি। Private security report: [একই owner-এর সক্রিয় security-only route](https://github.com/numb-netizen/Temp/security/advisories/new), এই project/version উল্লেখ করুন।

- [সব platform-এর download page](https://chugc.cc.cd/android-app.html)
- [Windows/Linux Full beta.2](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v1.0.0-beta.2)
- [Windows/Linux Lite beta.2](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-lite-v1.0.0-beta.2)
- [Windows ও Linux signing নির্দেশনা](https://github.com/numb-netizen/Web-Linked-Structure/blob/main/docs/desktop-signing.md)

এই Android signature Windows/Linux-কে sign করে না। Windows Full/Lite এখনো unsigned; Linux package-এ এই কাজের মাধ্যমে নতুন signature যোগ হয়নি। Lite-এর shared-library requirements ও download বনাম total-install-size/RAM caveat অপরিবর্তিত। নতুন **পৃথক** `study-portal-v1.0.0-beta.2-android-signed` prerelease; পুরোনো Full/Lite beta.1/beta.2 tags, assets, hashes বা release notes overwrite করা হয়নি।
