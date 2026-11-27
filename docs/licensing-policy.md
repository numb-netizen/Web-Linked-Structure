# লাইসেন্স ও ব্যবহারনীতির সামঞ্জস্য

## কী দেখে সিদ্ধান্ত নেওয়া হয়েছে

মালিকের public repository তালিকা এবং sandbox-এর অনুমতিতে দেখা repository তালিকা—দুই পথেই **দুইটি** সংগ্রহস্থল পাওয়া গেছে: `numb-netizen/Temp` ও `numb-netizen/Web-Linked-Structure`। এটি সব GitHub repo বা অনুমতির বাইরে থাকা private repo পর্যালোচনার দাবি নয়। অন্য কোনো repository বা account setting বদলানো হয়নি।

- তুলনার উৎস: [`Temp`, commit `a1d73686e479d0014276fb023f5b4110d0e4f147`](https://github.com/numb-netizen/Temp/tree/a1d73686e479d0014276fb023f5b4110d0e4f147)। তার [LICENSE](https://github.com/numb-netizen/Temp/blob/a1d73686e479d0014276fb023f5b4110d0e4f147/LICENSE) অনুমতিনির্ভর/সর্বস্বত্ব সংরক্ষিত; [SECURITY.md](https://github.com/numb-netizen/Temp/blob/a1d73686e479d0014276fb023f5b4110d0e4f147/SECURITY.md) গোপনে vulnerability report করতে বলে। API-র `NOASSERTION`-কে “কোনো নীতি নেই” ধরা হয়নি; `LICENSE` খুলে custom terms পড়া হয়েছে।
- এই প্রকল্পের পরিবর্তনের আগের source: [`748c5037fbdaa6e5a6576a9baf5bf774c1e9733c`](https://github.com/numb-netizen/Web-Linked-Structure/tree/748c5037fbdaa6e5a6576a9baf5bf774c1e9733c)। মূল `LICENSE` ছিল GNU **AGPL v3**; desktop metadata ও কিছু packaging filename ভুলভাবে **GPL** বলছিল। আগের source ও বিতরণ করা build-এর মূল শর্ত এই সংশোধনে বাতিল হয় না।
- ভিন্ন দুই নীতি দেখানোর পরে মালিক **“Temp-এর মতো অনুমতিনির্ভর করো”** নির্বাচন করেছেন। এই নথি সেই prospective ব্যবহারনীতি বাস্তবায়নের বিবরণ, সব পুরোনো কোডের স্বত্ব audit বা আইনি নিশ্চয়তা নয়।

## এখনকার নিয়ম

মূল [LICENSE](../LICENSE)-এ বাংলা ও ইংরেজিতে পূর্ণ নীতি আছে। যেসব নতুন মৌলিক অংশের স্বত্বাধিকারীদের প্রয়োজনীয় অধিকার ও অনুমোদন আছে, শুধু সেগুলোতে সর্বস্বত্ব সংরক্ষিত/আগাম লিখিত অনুমতির নিয়ম। সেই পরিধিতে আলাদা অনুমতি না থাকলে কপি, পরিবর্তন, পুনঃপ্রকাশ, অন্য সাইট/অ্যাপে ব্যবহার বা হোস্ট এবং বাণিজ্যিক ব্যবহার করা যাবে না। নিজের পড়াশোনায় সাইট ও অফিসিয়াল release/beta app ব্যবহার, লিংক শেয়ার এবং GitHub-এর Terms অনুযায়ী GitHub-এ দেখা/fork করা যায়। প্রযোজ্য আইন ও অন্য বৈধ লাইসেন্সের অধিকার অক্ষত।

কৃতিত্বের ভূমিকা অপরিবর্তিত: **Requested by / Mahadin / Concept & information** এবং **Built & managed by / Morshed / Site owner**। ধারণা দেওয়া মানেই অন্য সবার কোড/ছবির একক স্বত্ব পাওয়া নয়। নীতিতে কোনো কলেজের endorsement বা আলাদা security-testing authorization যোগ হয়নি।

### পুরোনো অধিকার বাতিল নয়

- অবিকৃত আগের লাইসেন্স: [`LICENSES/AGPL-3.0-legacy.txt`](../LICENSES/AGPL-3.0-legacy.txt)। SHA-256: `8486a10c4393cee1c25392769ddd3b2d6c242d6ec7928e1414efff7dfb2f07ef`। এটি baseline commit-এর `LICENSE`-এর exact bytes, নতুন লেখা দিয়ে সম্পাদিত AGPL নয়।
- ঐ snapshot ও আগে বিতরণ করা সংস্করণের আগের লাইসেন্স আগের এবং পরবর্তী বৈধ প্রাপক উভয়ের জন্য বহাল। নতুন নোটিশ AGPL/GPL-এ ইতোমধ্যে দেওয়া অধিকার প্রত্যাহার করে না।
- উত্তরাধিকারসূত্রে আসা AGPL কাজ, অন্যের অবদান বা তার উপর নির্ভরশীল অংশের প্রয়োজনীয় permission না থাকলে সেগুলো স্বয়ংক্রিয়ভাবে proprietary হয় না। ভবিষ্যৎ বিতরণের আগে প্রযোজ্য copyleft, corresponding-source/source-offer ও attribution শর্ত এবং সব দরকারি অনুমতি যাচাই করতে হবে। এই পরিবর্তন সেই audit হয়ে গেছে—এমন দাবি নয়।
- পুরোনো releases/tags/assets, public beta.2 download records এবং **baseline commit-এর beta.3 CI installers** বদলানো, মুছে ফেলা, পুনরায় sign বা relabel করা হয়নি। `BUILD-INFO.json`-এর source SHA দিয়ে কোন নীতি build-এর সঙ্গে এসেছিল তা বুঝতে হবে; শুধু একই version string যথেষ্ট নয়। এই কাজ নতুন public native release অনুমোদন করে না।

### অন্যদের স্বত্ব

[THIRD-PARTY-NOTICES.txt](../THIRD-PARTY-NOTICES.txt)-এ Hind Siliguri/Noto-এর SIL OFL, Gradle wrapper-এর Apache terms, Electron/Chromium/WebView2 ও shared system dependencies, কলেজের ছবি/নোটিশ, উৎসভিত্তিক প্রশ্ন, ভিডিও এবং pinned Temp import-এর সীমা একত্রে দেওয়া আছে। মূল font licences, vendor notices, source/copyright headers ও provenance files অক্ষত। কোনো copyright assignment, অজানা অনুমতির সমাধান বা সব material-এর একক মালিকানা দাবি করা হয়নি।

## কোথায় একই নীতি থাকবে

- `LICENSE` মূল ব্যবহারনীতি; desktop `package.json` ও lockfile-এর **নিজস্ব root package**-এ `UNLICENSED` মেলে। `package.json`-এ `private: true` দিয়ে অনিচ্ছাকৃত npm publish বন্ধ। Dependency-গুলোর licence metadata বদলানো হয় না। `UNLICENSED` এখানে npm metadata; অন্যদের licence বাতিলের ঘোষণা নয়।
- পরবর্তী Electron/Windows Lite package-এ নতুন নিরপেক্ষ `LICENSE.txt`, `THIRD-PARTY-NOTICES.txt` ও `LICENSE-AGPL-3.0-legacy.txt` নাম যায়; custom policy-কে ভুল `LICENSE-GPL-3.0.txt` নামে পাঠানো হয় না। Linux Lite-এর package `copyright`-এ মূল নীতি, পাশে notices/legacy copy থাকে। Exact-payload verification সেগুলোর byte equality পরীক্ষা করে।
- `scripts/license-policy.cjs` থেকে `site/assets/project-license.html` তৈরি হয়। এটি script-free, স্থানীয় font-সহ readable notice; মূল নীতি, third-party notices ও সম্পূর্ণ পুরোনো AGPL পাঠ একই উৎস থেকে আসে। সব shared footer-এর **ব্যবহার ও লাইসেন্স** লিংকটি স্থায়ী; timed credit লুকালেও এটি থাকে।
- নতুন legal HTML offline manifest-এ অন্তর্ভুক্ত; তাই ভবিষ্যৎ Android/Full/Lite snapshot-এ একই নীতি অফলাইনেও পড়া যায়। native path/origin/allowlist, signing, storage profile, tracker keys বা consent পাল্টানো লাগে না। বর্তমান flat snapshot **১২৫ resources**; ৩৩টি web-only directory alias ও website-only MP4 আগের মতোই আলাদা।
- [SECURITY.md](../SECURITY.md)-এ বিদ্যমান private-report পথ বহাল; Temp-এর পুরোনো “সব Android debug” বাক্য এখানে কপি করা হয়নি। প্রধান প্রকাশিত Android release-signed, Windows unsigned—সেই বাস্তব তথ্য থাকে। কোনো private-report setting, feedback service, API, Sheet বা backend permission বদলানো হয়নি।

## রক্ষণাবেক্ষণ ও পরীক্ষা

```sh
node scripts/license-policy.cjs
node scripts/site-navigation.cjs
node scripts/offline-manifest.cjs site
node scripts/license-policy.cjs --check
node scripts/site-navigation.cjs --check
node scripts/app-release.cjs --check
node scripts/lite-release.cjs --check
node --test tests/*.test.cjs
python3 -m unittest discover -s tests -p '*test.py' -v
```

`tests/license-policy.test.cjs` legacy-text digest, prospective scope/rights exceptions, generated-text escaping/drift, metadata ও package notice contracts পরীক্ষা করে। `tests/license-policy-browser.cjs` keyboard/no-JS, local-file/offline reading, narrow-screen/text-spacing, no remote automatic request এবং untouched local progress পরীক্ষা করে। Lite fixtures/স্থানীয় `.deb` verification packaging যাচাই করে; সেগুলো বাস্তব Windows/Android build বা সব অবদানের legal clearance-এর বিকল্প নয়। নতুন source-এর native build হলে তার নিজস্ব CI ফল আলাদা যাচাই করতে হবে।

প্রকাশের আগে exact PR head-এর পরীক্ষা দেখুন; নতুন app release বা পুরোনো binary replacement-এর জন্য আলাদা পর্যালোচনা দরকার।
