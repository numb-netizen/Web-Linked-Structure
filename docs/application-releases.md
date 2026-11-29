# CHUGC Study Portal: Android, Windows ও Linux

## বর্তমান প্রকাশিত beta.3

অনুমোদিত পাঁচটি user-facing installer **GitHub Releases ও GitHub Packages-এর download-only OCI bundle-এ প্রকাশিত**। সবগুলোর producing source **`5e7d39aad85386b918d95ac781f14df92033160f`**; পুরোনো `748c503` beta.3 candidates নয়। [সাধারণ download page](https://chugc.cc.cd/android-app/) · [Packages, digest ও যাচাই](app-packages.md) · [public hashes/record](../data/app-packages.json)। পুরোনো `.html` link-ও বহাল।

- **Signed Android:** [`study-portal-v1.0.0-beta.3-android-signed`](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v1.0.0-beta.3-android-signed), release ID `462252624`, ঠিক পাঁচটি public file।
- **Full Windows/Linux:** [`study-portal-v1.0.0-beta.3`](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v1.0.0-beta.3), release ID `462250865`, ছয়টি asset-এ পরীক্ষামূলক debug Android archive-ও আছে।
- **Lite Windows/Linux:** [`study-portal-lite-v1.0.0-beta.3`](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-lite-v1.0.0-beta.3), release ID `462250433`, ছয়টি public file।

| Platform | প্রধান package | Bytes |
| --- | --- | ---: |
| Android 6.0+ | `CHUGC-Study-Portal-1.0.0-beta.3-android-release.apk` | 13,269,533 |
| Windows 10/11 x64 Full | `CHUGC-Study-Portal-1.0.0-beta.3-windows-x64-setup.exe` | 115,524,698 |
| Linux x86_64 Full | `CHUGC-Study-Portal-1.0.0-beta.3-linux-x86_64.AppImage` | 131,426,511 |
| Windows 10 1903+/11 x64 Lite | `CHUGC-Study-Portal-Lite-1.0.0-beta.3-windows-x64.zip` | 4,463,010 |
| Debian/Ubuntu-compatible Lite | `CHUGC-Study-Portal-Lite-1.0.0-beta.3-linux.deb` | 3,851,312 |

Full-এর `CHUGC-Study-Portal-1.0.0-beta.3-android-debug.apk` কেবল **debug-signed/debuggable archive**; প্রধান Android বা GHCR-এর পাঁচ installer-এর একটি নয়। Windows Full/Lite এখনো **unsigned**। Linux package-এ নতুন platform signature যোগ করা হয়নি।

## কী পরিবর্তন অ্যাপে আছে

এই source-এর Android, Full ও Lite-এ private Google Apps Script feedback, আলাদা ঐচ্ছিক নাম/ইমেইল এবং label/line break-সহ মোট ৫০০ অক্ষরের body budget আছে। নাম/ইমেইল খালি রেখে পাঠানো যায়; মতামত শুধু সাইট পরিচালকের কাছে যায়, public Issue নয়। Failure/timeout/quota-তে লেখা থাকে এবং pending edits-কে unsent বলা হয়। Transport পাঁচটি plain-text JSON field-ই রাখে; [পুরো contract](feedback-worker.md)।

College archive/gallery, dated Board references, native-safe clean URLs, local fonts, তিন routine, tracker ও MCQ একই producing snapshot-এর অংশ। Web directory aliases শুধু Pages-এ; native bundle flat pages রাখে। Publication-পরবর্তী download-page/docs সংশোধন installer-এর producing source বদলায় না; apps-কে পরবর্তী web commit থেকে বানানো বলে relabel করা হয়নি। Desktop content update-এ নতুন package লাগে; Android hash-checked site-content update কেবল user consent-এর পর সক্রিয় করে, binary auto-update নয়।

## পৃথক পরীক্ষার প্রমাণ

সব producing run একই source-এ success/attempt 1:

| Gate | Run | ফল |
| --- | --- | --- |
| Full | [46250295423](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250295423) | validation, Windows/Linux actual packaged-app smoke, Android debug checks, candidate ও draft |
| Lite | [46250297680](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250297680) | দুই actual package-এ first launch ও process restart/persistence, size caps ও provenance |
| Persistent-key Android | [46250300144](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250300144) | offline non-debuggable release-payload instrumentation, pinned signing/payload, actual signed APK install/launch ও rejected `run-as` |
| Android online/update | [46250337134](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250337134) | live WebView/site-update checks; feedback জমা দেয় না |
| Website regression | [46250159581](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250159581) | Node ও mobile/desktop browser suites |
| Producing-source Pages | [46250159482](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250159482) | source-site deployment; native publication-এর বিকল্প নয় |
| Releases → GHCR | [46251159854](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46251159854) | public release bytes download/hash, signer/Lite recheck, upload ও authenticated digest-pinned full readback |
| Anonymous GHCR bytes | [46252429865](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46252429865) | login/token ছাড়া pinned manifest ও actual blobs pull, সব file rehash এবং পাঁচ installer-এর independent record match; publish/staging jobs skipped |

Native feedback tests **offline/mocked**। আলাদা একবারের অনুমতিপ্রাপ্ত [live test 46250190972](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250190972)-এ contact-blank form-এর একটি plain-text POST browser-readable `{accepted:true}` পেয়েছে; exact test marker-এর Gmail receipt পৃথকভাবে ব্যক্তিগতভাবে যাচাই হয়েছে। আর submission/mail access করা হয়নি। এটি সব device, contact variant, quota বা ভবিষ্যৎ delivery পরীক্ষা নয়।

## পরিচয়, data ও signing নিরাপত্তা

- Android application ID `bd.edu.chugc.studyportal`; source namespace `bd.edu.hsc2027` থাকলেও পুরোনো ওই ID-এর app/data আলাদা। VersionCode **3**। আগের release-signed beta.2-এর persistent signer-ই reuse হয়েছে; নতুন key তৈরি/provision হয়নি। [Signed beta.3 checksum/public certificate/exact provenance](android-signed-beta3-release-notes.md), [key reuse/backup guide](android-signing.md)।
- **Full archive-এর debug APK-গুলোর signer আলাদা।** Signed APK দিয়ে সেগুলো সরাসরি update হয় না; একই ID বলে পাশাপাশি install-এর দাবিও নয়। **Progress রাখতে app আনইনস্টল বা data clear করবেন না।** পুরোনো app রেখে অনলাইন সাইট/form ব্যবহার করুন। Automatic export/migration/sync বা signature-check bypass নেই।
- Full desktop app ID `bd.edu.chugc.studyportal.desktop`, executable `chugc-study-portal`; Chromium/Electron bundled, আলাদা .NET/WebView2 লাগে না। Linux AppImage-এ execute permission, FUSE/system-library support লাগতে পারে; root বা sandbox-disable নির্দেশনা নয়।
- [Lite](lite-applications.md) shared system engine ব্যবহার করে: Windows .NET Framework 4.8+/WebView2; Linux Python/PyGObject/GTK3/WebKitGTK 4.1 (2.40+)। দুই archive-ই 12 MiB-এর নিচে; dependency download/disk/RAM এই মাপের অংশ নয়। ARM/সব distro-তে native GUI পরীক্ষা দাবি নয়।
- Android intercepted origin, Lite virtual host/local port, profiles ও `hsc2027:*` tracker keys অপরিবর্তিত। Full/Lite/Android/browser/device-এর progress আলাদা; cross-app transfer নেই। সব পুরোনো device/profile update করে পরীক্ষা করা হয়েছে—এমন দাবিও নয়।
- Node integration বন্ধ, context isolation/sandbox/default-deny permission ও narrow request policies অক্ষত। Portal password নেওয়া হয় না। বাইরের video/portal/WhatsApp/feedback-এ internet লাগে।
- Android signing Windows/Linux-কে sign করে না। Play Store/Play Protect certification, SmartScreen warning-মুক্তি বা পূর্ণ security audit দাবি নয়। Security বন্ধ না করে trusted source/hash যাচাই করুন; [desktop signing guide](desktop-signing.md)।

## Immutable build/publication contract

`data/app-release.json` ও `data/lite-release.json` native build identities/versions; **প্রকাশিত** links পৃথক `data/app-downloads.json` ও `data/android-signed-release.json`-এ। Future version bump/build করলেই download pointer এগোবে না। `node scripts/app-release.cjs --check` ও `node scripts/lite-release.cjs --check` উভয় contract/site links আলাদাভাবে মেলায়। `data/app-packages.json` original source/run/release IDs, five installer hashes ও immutable registry digest রাখে।

নতুন publication-এর জন্য:

1. Local/website regression ও exact-head PR CI green করে reviewed source main-এ merge করুন। Heavy native push checks শুধু main/app-owned paths-এ; unnecessary rebuild/PR duplication নয়।
2. একই reviewed main source থেকে Full/Lite-এ explicit `prepare_release=true`, protected Android-এ `prepare_signed_draft=true`। সব native gates শেষে **draft** হয়, automatic public release নয়। Existing release/tag/asset refuse করে; rebuild-এ নতুন version দিন।
3. Exact source/run, required successful jobs, actual package tests, Android public signer/payload/install, hash/size, Lite caps, notices ও release notes review করুন। তারপর শুধু নতুন সম্পূর্ণ version tag/ID-এর draft পৃথকভাবে public prerelease করুন। `/releases/latest` ব্যবহার নয়।
4. GHCR publisher-এর source/run/hash/native/signer gates পার করে explicit `mode=publish`/`confirm_publish=true` দিন। পুরোনো version mirror, tag overwrite, mutable latest tag বা runnable image নয়। Anonymous **actual blob pull/rehash**-কে manifest/visibility check থেকে আলাদা যাচাই করুন; [guide](app-packages.md)।
5. কেবল verified publication-এর পর current records/site links update করুন, green-check PR merge করে exact-source Pages ও live page যাচাই করুন। Download/docs deployment নতুন installer build বা producing source-এর প্রমাণ নয়।

Binary, unpacked app, dependency tree বা keystore Git-এ নয়। GitHub Releases per-device download দেয়; GHCR একই পাঁচ installer-এর **download-only OCI artifact**, phone installer format বা runnable Docker image নয়।

## ঐতিহাসিক সীমা ও লাইসেন্স

আগের পাঁচটি beta.1/beta.2 Releases-এর ২৯টি asset ও সব পুরোনো tag target publication-এর পরে baseline-এর সঙ্গে অপরিবর্তিত পাওয়া গেছে। [Signed beta.2 notes](android-signed-release-notes.md), [pre-policy beta.3 candidate evidence](app-beta3-builds.md) আলাদা রাখুন; version string এক হলেও source SHA আলাদা।

[Permission-based policy](licensing-policy.md) শুধু প্রয়োজনীয় স্বত্ব/অনুমোদন থাকা নতুন নিজস্ব কাজে প্রযোজ্য। Existing AGPL/GPL grants, inherited contributions ও third-party terms বহাল; পুরোনো package/candidate-কে নতুন LICENSE দিয়ে relabel নয়। GHCR-এ exact producing source-এর LICENSE, third-party ও legacy-AGPL notices থাকে। অন্য backend, pending feedback queue/SQL/records বা Temp service এই publication-এ পরিবর্তন হয়নি।
