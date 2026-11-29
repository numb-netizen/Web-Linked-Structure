# HSC 2027 — চুনারুঘাট সরকারি কলেজ 🎓

চুনারুঘাট সরকারি কলেজের HSC ব্যাচ ২০২৭-এর শিক্ষার্থীদের জন্য তৈরি স্টাডি প্ল্যাটফর্ম।

**সাইটের মূল ঠিকানা:** https://chugc.cc.cd/

## লাইসেন্স ও ব্যবহারের অনুমতি

`Temp`-এর মতো **অনুমতিনির্ভর / সর্বস্বত্ব সংরক্ষিত** নীতি, তবে শুধু যেসব নতুন নিজস্ব অংশের জন্য স্বত্বাধিকারীদের প্রয়োজনীয় অধিকার ও অনুমোদন আছে সেগুলোতে। সেই পরিধিতে আলাদা লাইসেন্সে অনুমতি না থাকলে কপি, পরিবর্তন, পুনঃপ্রকাশ, অন্য সাইট/অ্যাপে ব্যবহার বা হোস্ট এবং বাণিজ্যিক কাজে আগাম লিখিত অনুমতি লাগে। নিজের পড়াশোনায় সাইট ও অফিসিয়াল release/beta app ব্যবহার, লিংক শেয়ার এবং GitHub-এর Terms অনুযায়ী GitHub-এ দেখা/fork করা যায়। পূর্ণ বাংলা/ইংরেজি নীতি ও যোগাযোগ: [LICENSE](LICENSE)।

**আগের অধিকার বাতিল নয়:** নীতি পরিবর্তনের আগের source [`748c503`](https://github.com/numb-netizen/Web-Linked-Structure/tree/748c5037fbdaa6e5a6576a9baf5bf774c1e9733c)-এর AGPL পাঠ [অবিকৃতভাবে রাখা আছে](LICENSES/AGPL-3.0-legacy.txt)। আগে বিতরণ করা code/app ও ঐ commit-এর beta.3 artifacts তাঁদের সঙ্গে দেওয়া শর্তেই থাকে—আগের এবং পরবর্তী বৈধ প্রাপকের জন্য। অনুমতি নেই এমন inherited AGPL অংশ/অন্যের অবদান স্বয়ংক্রিয়ভাবে proprietary হয় না; ফন্ট, ছবি, প্রশ্নের উৎস ও dependency-র নিজস্ব শর্তও [বহাল](THIRD-PARTY-NOTICES.txt)। সবকিছুর একক মালিকানা দাবি করা হচ্ছে না।

সব shared footer-এ **ব্যবহার ও লাইসেন্স** লিংক; নতুন snapshot-এ পূর্ণ নীতি ও আগের AGPL offline-ও পড়া যায়। [রিপো তুলনা, সীমা, package metadata ও পরীক্ষার বিবরণ](docs/licensing-policy.md)। [নিরাপত্তা রিপোর্ট](SECURITY.md) আলাদা ব্যক্তিগত পথে; licensing-এর জন্য backend বা অন্য রিপো বদলানো হয়নি।

## পরিষ্কার ওয়েব ঠিকানা ও নতুন যাচাই করা সূত্র

- ওয়েবে **[/teachers/](https://chugc.cc.cd/teachers/)**, **[/college-info/](https://chugc.cc.cd/college-info/)**, **[/routine/#arts](https://chugc.cc.cd/routine/#arts)**—শেষে `.html` ছাড়া ঠিকানা। Pages build-এ ৩৩টি আসল directory-index তৈরি হয়; সরাসরি খোলা, refresh ও JavaScript বন্ধ রেখেও এসব পেজ পড়া ও লিংক ব্যবহার করা যায়। শুধু address bar-এর লেখা লুকানো নয়।
- পুরোনো `.html` পেজের সম্পূর্ণ কনটেন্ট ও অ্যাপের flat offline ফাইল রাখা আছে। সাধারণ ওয়েব ব্রাউজারে JavaScript চললে পুরোনো লিংক query/fragment-সহ পরিষ্কার ঠিকানায় যায়; একই ডোমেইনের Windows Lite/WebView2 অ্যাপেও এই পরিবর্তন বন্ধ থাকে। Script বন্ধ/ব্যর্থ হলে পুরোনো লিংকেও পেজ পড়া যায়; shared হোমের no-JS source-এ অ্যাপ-সামঞ্জস্যপূর্ণ পুরোনো লিংক থাকে। একই origin-এর tracker key/progress অপরিবর্তিত।
- **[বোর্ডের বিজ্ঞপ্তি ও নতুন পাওয়া সূত্র](https://chugc.cc.cd/college-info/#board-updates)**—১৯ নভেম্বর ২০২৬ পর্যন্ত প্রকাশিত নির্বাচিত বোর্ড-নোটিশ, তারিখ ও প্রযোজ্য শিক্ষাবর্ষসহ। HSC ২০২৬ সাপ্লিমেন্টারি এবং একাদশ ২০২৬–২৭-এর নোটিশকে HSC ২০২৭-এর চূড়ান্ত রুটিন বা কলেজের নিজস্ব নতুন ঘোষণা বলা হয়নি।
- **[শিক্ষকতথ্যের অতিরিক্ত বোর্ড-সূত্র](https://chugc.cc.cd/teachers/#board-teacher-evidence)**—আগস্ট ২০২৬-এর পরীক্ষক তালিকায় চারজনের প্রতিষ্ঠান ও নথির সময়কার পদবি; বর্তমান নিয়োগের নতুন ঘোষণা নয়। আগের ১৪টি পরিচিতি/ছবি/যোগাযোগ অক্ষত। নিশ্চিত official verification না পাওয়ায় কোনো অনুমানভিত্তিক Facebook profile যোগ হয়নি।
- বর্তমান ডোমেইন, native storage origin/allowlist, signing ও পুরোনো Full/Lite/Android release বদলায় না। ১২৫টি flat offline resource; web aliases, দূরের ছবি ও MP4 ওই manifest-এ নেই। [Routing, provenance, সীমা ও পরীক্ষার বিবরণ](docs/clean-urls-and-public-sources.md)।

## ফরমাল একাডেমিক ডিজাইন

- হালকা reading canvas, নেভি–টিল রং, স্থানীয় **Hind Siliguri** বাংলা ফন্ট এবং একই SVG আইকন সেটে হোম ও ভেতরের ৩৭টি পেজ সাজানো। আগের সংরক্ষিত লাইট/ডার্ক পছন্দ বজায় থাকে; নতুন ব্যবহারকারীর ডিফল্ট লাইট।
- হোমে বিভাগ, কলেজ বিজ্ঞপ্তি, দরকারি তথ্য, বিষয়ের ডিরেক্টরি ও অনলাইন ক্লাস আলাদা সেকশনে আছে। নেটওয়ার্কের চিত্র native details দিয়ে প্রয়োজনে খোলা যায়।
- ডিরেক্টরির সার্চ বাংলা নাম ও ইংরেজি URL-নাম (যেমন `physics`) দিয়ে বর্তমান পেজেই ফিল্টার করে; সার্ভারে তথ্য পাঠায় না। JavaScript বন্ধ থাকলে সার্চ/টগল লুকিয়ে সাধারণ লিংক ও মেনু দেখায়।
- Skip link, keyboard focus, Escape-এ মেনু বন্ধ করা, responsive layout ও reduced-motion সমর্থন আছে। পুরোনো glow, marquee ও অনবরত চলমান heading/scene আর লোড হয় না; নতুন মসৃণ text entrance একবার হয়ে থেমে যায়।
- `site/assets/style.css` মূল design tokens/layout, `theme.css` ডার্ক রং ও `interface.js` মেনু/সার্চ সামলায়। `scripts/site-shell.cjs` থেকে shared header/footer ও `assets/icons.svg` তৈরি হয়; `site-navigation.cjs` সেটি HTML-এ বসায়।
- ফন্টগুলো `site/assets/fonts/`-এ WOFF2 হিসেবে আছে; লাইসেন্স `OFL.txt`-সহ offline manifest-এ অন্তর্ভুক্ত। ফন্ট/আইকনের জন্য CDN লাগে না। সাইটটি শিক্ষার্থীদের উদ্যোগ, কলেজের আনুষ্ঠানিক ওয়েবসাইট নয়।
- বাংলা **১** যাতে **৯**-এর মতো অস্পষ্ট না দেখায়, শুধু `০–৯` সংখ্যার জন্য ৩.৮ KB Noto Sans Bengali subset (`numerals.css`) আছে। অক্ষরের আগের ফন্ট ও সব আসল সংখ্যা/ট্র্যাকার key অপরিবর্তিত; নতুন ফন্টের লাইসেন্সও অফলাইনে থাকে। [সংখ্যার ফন্টের উৎস ও তৈরির বিবরণ](docs/bengali-numerals.md)।

## গ্লাসি–গ্যালাক্সি UI ও কলেজের ছবি

- হোমের পুরো ব্যাকগ্রাউন্ডে **ব্যবহারকারীর আপলোড করা কলেজ ভবনের ছবিটি** আছে; আগের আলাদা photo card নয়। ছবির সবুজ, আকাশি ও ইটের উষ্ণ রঙের সঙ্গে deep-teal overlay ও glass panel মেলানো। ফোনে ওপরের background area-তে ভবন দেখা যায়; খুব লম্বা cover crop দিয়ে ছবির সরু অংশ দেখানো হয় না। হোমসহ ৩৭-পেজের shared shell-এ হালকা campus backdrop; light/dark reading preference আগের মতো থাকে।
- **হালকা অ্যানিমেশন** বোতামটি মেনুতে নয়—সব পেজের মূল কনটেন্টে মাঝ বরাবর থাকে। চাপলে পুরো বন্ধ না হয়ে কম ইফেক্টের **হালকা মোড**, আবার চাপলে পূর্ণ মোড হয়। আগের `site:motion-paused` key-ই রাখা হয়েছে: পুরোনো `1` এখন হালকা মোড বোঝায়। পছন্দ reload, অন্য পেজ ও একই origin-এর অন্য tab-এও মেলে। OS-এর reduced motion সবসময় অগ্রাধিকার পেয়ে সব motion থামায়; tab background-এ গেলেও সাময়িক থামে।
- JavaScript বা নতুন motion script না চললে sky স্থির ও বোতাম লুকানো থাকে। `backdrop-filter` না থাকলে solid panel, reduced-transparency-তে opaque panel থাকে। কোনো WebGL/canvas, animation loop বা বাইরের runtime dependency নেই। `galaxy.css` / `galaxy.js` আলাদা progressive enhancement, পড়ার মূল design অপরিবর্তিত।
- একই ছবিটি কলেজ পরিচিতির heading-এরও background। স্থানীয় `college-campus.webp` ১০০০×৪০০, প্রায় ১৩৪ KiB; original upload `docs/images/college-campus-original.png`-এ অক্ষত। প্রত্যাখ্যাত gate photo ও সংবাদপত্রের photo credit সরানো হয়েছে। কোনো AI-তৈরি ক্যাম্পাস বা Facebook/CDN hotlink নেই; background app-এর offline manifest-এ আছে। [ছবির উৎস ও rights সংক্রান্ত নোট](docs/college-photo.md); কোনো open-content license বা কলেজের আনুষ্ঠানিক অনুমোদন দাবি করা হয়নি।
- **পূর্ণ মোডে প্রচুর র‌্যান্ডম অ্যানিমেশন:** তারার কণা, cross-star, shooting-star, floating halo, nebula, star drift ও light sweep। Desktop-এ ১১৮টি ও phone-এ ৬৩টি randomized decoration; অবস্থান, পথ, রং, মাপ, গতি ও phase প্রতি ভিজিটে বদলায়। ছবি ও layout স্থির থাকে; অধিকাংশ লেখায় একবারের entrance animation আছে, অনবরত দুলতে থাকা heading নয়। Galaxy-তে CSS animation ও লেখায় finite Web Animations API চলে, JS কোনো frame/timer loop চালায় না; বারবার মোড বা tab বদলালে নতুন node জমে না।
- **পুরোনো ডিভাইসের জন্য হালকা মোড:** desktop-এ ১৮টি, phone-এ ১০টি সহজ চলমান কণা থাকে। বাড়তি node DOM থেকে সরিয়ে দেওয়া হয়, লুকিয়ে বা memory-তে cache করে রাখা হয় না। বড় nebula/star/ribbon, shooting-star/halo, glow/shadow ও blur/backdrop-filter বাদ যায়; কলেজের আসল background ছবিটি থাকে। শুধু গতি ধীর করা নয়—চলমান node ও rendering work সত্যিই কমে। নির্দিষ্ট CPU/GPU/RAM সাশ্রয়ের শতাংশ বা সব ডিভাইসে একই ফল দাবি করা হয়নি।
- নতুন regression tests: `tests/galaxy-design.test.cjs` ও `tests/galaxy-browser.cjs` — motion preference, cross-tab sync, script/storage failure, no-JS, reduced motion/transparency, responsive layout, স্থানীয় ছবি ও keyboard controls যাচাই করে।


## নতুন হোম, তিন বিভাগের রুটিন ও কলেজ পোর্টাল

- হোমের **CAMPUS · GALAXY** badge/box ও চাওয়া slogan সরিয়ে ফরমাল, তিন লাইনের stylish বাংলা heading করা হয়েছে; আপলোড করা কলেজের background আগেরটিই আছে।
- `routine.html#science`, `#arts`, `#commerce`: আলাদা বিষয়ভিত্তিক দৈনিক সেশন ও সাত দিনের পরিকল্পনা। হোম/বিভাগ/বিষয় থেকে সরাসরি লিংক, keyboard tabs, Back/Forward, no-JS-এ সব রুটিন ও সব বিভাগের print view আছে। এগুলো প্রস্তাবিত ব্যক্তিগত রুটিন, কলেজের অফিসিয়াল সময়সূচি নয়; শুধু নিজের নিবন্ধিত বিষয় অনুসরণ করতে বলা হয়েছে।
- অধিকাংশ মূল লেখা viewport-এ এলে একবার মসৃণভাবে আসে। পূর্ণ মোডে ৬৫০ ms, হালকায় ২৬০ ms/কম দূরত্ব ও কম concurrent effect; OS reduced-motion মানে স্থির লেখা। কনটেন্ট অপেক্ষা করতে গিয়ে লুকানো থাকে না। একই in-content **হালকা অ্যানিমেশন** control কাজ করে; নতুন storage key নেই।
- পুরোনো কলেজ সাইটে **এখন বন্ধ** (ব্যবহারকারীর জানানো বর্তমান অবস্থা), পাশে **[eShiksa শিক্ষার্থী পোর্টাল](https://chugc.eshiksaems.com/)**। কোনো পাসওয়ার্ড পাবলিক কোড/URL-এ বা এই সাইটে রাখা হয় না; লগইন পোর্টালেই করতে হবে।
- রক্ষণাবেক্ষণ ও নিরাপত্তা/compatibility সীমা: [docs/site-updates.md](docs/site-updates.md)।

## ফুটারে আলাদা কৃতিত্ব ও পরিচালনার পরিচয়

- বাম পাশে **Requested by — Mahadin** / **Concept & information**, ডান পাশে **Built & managed by — Morshed** / **Site owner**। সব shared পেজে একই দুই কলাম, ফোনেও পাশাপাশি থাকে; কোনো নতুন profile link বা account যোগ হয়নি।
- `scripts/site-shell.cjs` থেকে markup তৈরি হয়। আগের credit group-এর স্বয়ংক্রিয় লুকানোর মেয়াদ এবং ICT নোটের আলাদা মেয়াদ অপরিবর্তিত; `credit.js` এখন `defer` দিয়ে দুই নোট DOM-এ আসার পর চলে। JavaScript না চললে দুই পরিচয় সাধারণ HTML হিসেবেই থাকে।

## Temp থেকে নির্বাচিত তথ্য হালনাগাদ

- `Temp`-এর `933cbab` snapshot থেকে পৌরনীতি ১ম পত্রের ১ম অধ্যায়ের **Unique e School / মিসকাত স্যার**-এর ক্লাস লিংক বিষয়পেজ ও অনলাইন ক্লাসের তালিকায় যোগ হয়েছে। ভিডিওর বোতাম checkbox-এর বাইরে, তাই ক্লাস খুললে অধ্যায়ের টিক বদলায় না।
- আটটি বিষয়ের পুরোনো “কী পরিবর্তন হয়েছে” বক্স সরেছে; অধ্যায়, tracker key ও বোর্ড/পাঠ্যবইয়ের সূত্র এবং প্রয়োজনীয় সতর্কতা রাখা আছে। বর্তমান বাংলা MCQ, সঠিক সাহিত্যধরনের লেবেল ও নতুন ডিজাইন/রুটিন আগের মতোই আছে।
- এটি পুরো repo কপি বা স্বয়ংক্রিয় sync নয়; সূত্র, আনা/না-আনা পরিবর্তন ও পরীক্ষার বিবরণ: [docs/temp-content-sync.md](docs/temp-content-sync.md)।

## নতুন ভিডিও ও ICT টপিক MCQ

- **[হাদির বিশেষ বক্তব্য](https://chugc.cc.cd/hadi-speech/)** — ১ মিনিট ৫৫ সেকেন্ডের মূল ভিডিও, হোম থেকে লিংক; native player, নিজে চালানো, পোস্টার ও ডাউনলোড। উৎসে যাচাই করা subtitle/পূর্ণ transcript নেই—পেজে এই সীমা স্পষ্ট বলা আছে।
- **[ICT: টপোলজি ও কেবল](https://chugc.cc.cd/ict-mcq-test/)** — ২য় অধ্যায়ের একটি টপিকের **২৪টি AI-খসড়া প্রশ্ন ও ব্যাখ্যা**; শিক্ষকের যাচাই বাকি। ১০/২০/২৪টি নিয়ে offline/local test, ঐচ্ছিক ৪০ সেকেন্ড/প্রশ্ন, ৩ বার বাছাইয়ের পরে lock, নম্বর/ভুল/বাদ ও ব্যাখ্যা। সময়সীমা বন্ধ করা যায়; JavaScript না চললেও সব প্রশ্নের শিট পড়া যায়। নাম/ইমেইল লাগে না; উত্তর/নম্বর কোথাও পাঠানো বা সেভ করা হয় না, tracker-এর টিক বদলায় না।
- `Temp`-এর pinned `f7e5613` থেকে শুধু প্রাসঙ্গিক data/media আনা; online exam backend/analytics নয়। আগের বাংলা MCQ/playlist ও নিজস্ব feedback অপরিবর্তিত। `node scripts/ict-mcq.cjs [--check]` local bank ও HTML sheet তৈরি/যাচাই করে। [সূত্র, checksum, পরীক্ষা ও সীমা](docs/ict-topic-mcq.md)।
- ৯ MB ভিডিওটি website-only; পেজ/পোস্টার/ICT test offline manifest-এ থাকলেও MP4 থাকে না। পরবর্তী Android/Full/Lite package থেকেও MP4 বাদ পড়ে; অ্যাপে প্রয়োজনে **মূল ভিডিও (GitHub)** বাইরের ব্রাউজারে খুলতে হবে। ইতিমধ্যে প্রকাশিত signed APK বা Full/Lite release বদলায় না; নতুন native package প্রকাশ করা হয়নি।

## পুরোনো কলেজ সাইটের তথ্য, গ্যালারি ও শিক্ষক-সূত্র

- **[আর্কাইভের তথ্য](https://chugc.cc.cd/college-info/#archive-info)** — ১৪ এপ্রিল ২০২৬-এর সংরক্ষিত পাতার EIIN/ঠিকানা, আলাদা পুরোনো যোগাযোগ এবং প্রকাশের তারিখসহ ঐতিহাসিক নোটিশের উল্লেখ। Capture date তথ্য হালনাগাদের তারিখ নয়; পুরোনো ফরমকে চালু আবেদন বলা হয় না। বইয়ের ইতিহাস/বর্তমান রাখা যোগাযোগ বদলানো হয়নি; পুরোনো `?page_id=167`-কে সঠিকভাবে ফলাফলের পৃষ্ঠা বলা হয়েছে।
- **[ফটো গ্যালারি](https://chugc.cc.cd/college-info/#photo-gallery)** — আগের ব্যবহারকারী-প্রদত্ত ক্যাম্পাসের লোকাল ছবি এবং আর্কাইভের ক্যাপশনসহ দুইটি পুরোনো ছবির উৎস। বাইরের ছবি শুধু নিজে বোতাম চাপলে লোড হয়; ১৫ সেকেন্ডে না এলে স্পষ্ট error ও মূল ছবির link থাকে। No-JS-তেও source link আছে। দূরের JPEG এই পরিবেশে নামানো/ছবি দেখে যাচাই করা যায়নি; fixture tests সত্যিকারের Wayback availability-এর প্রমাণ নয়। বাইরের ছবিগুলো offline bundle-এ নেই।
- **[শিক্ষকতথ্যের উৎস](https://chugc.cc.cd/teachers/#teacher-sources)** — আগের ১৪টি ছবিযুক্ত পরিচিতি, ফোন ও শিক্ষক পরিষদ অপরিবর্তিত। যাচাইকৃত teacher Facebook URL প্রতিষ্ঠা করা যায়নি, তাই কোনো অনুমানভিত্তিক profile/SDK/embed যোগ হয়নি; পুরোনো তালিকা আলাদা করে চিহ্নিত।
- `data/college-archive.json` ও `node scripts/college-archive.cjs [--check]` তারিখসহ HTML তৈরি/যাচাই করে। ১২৫টি local offline resource; remote images/MP4 বাদ থাকে। বিস্তারিত [সূত্র, network/native সীমা ও পরীক্ষা](docs/college-archive-gallery.md)।

## বাংলা ১ম পত্রের MCQ অনুশীলন

- `bangla.html#bangla-mcq`-তে **MCQ টেস্ট দাও**: অধ্যায়, প্রশ্নের ধরন, প্রশ্নসংখ্যা ও সময় বেছে সরাসরি উত্তর দেওয়া যায়। শেষে নম্বর, সঠিক উত্তর, ব্যাখ্যা ও উৎস দেখা যায়; ভুল/বাদ দেওয়া প্রশ্ন আবার দেওয়া যায়।
- ছয় খণ্ড ব্যবহারকারী-প্রদত্ত স্ক্যান থেকে নির্বাচিত/অভিযোজিত **১০৪টি** ও আলাদা চিহ্নিত নতুন **২৬টি AI-রচিত** প্রশ্ন, মোট ২৬ অধ্যায়ে ১৩০টি। এটি পূর্ণ প্রশ্নব্যাংক বা বোর্ড-অনুমোদিত মডেল টেস্ট নয়।
- একই প্রশ্নসেটের script-free, print-friendly শিট ও CSV আছে। টেস্টের উত্তর বা নম্বর কোথাও পাঠানো/সংরক্ষণ হয় না; কোনো account, API বা নতুন runtime dependency নেই। বাংলা পেজেই দেওয়া playlist-এর **সম্পূর্ণ বিষয়ের ওয়ান শট ক্লাস** বোতাম আছে।
- প্রশ্ন সম্পাদনা, এক উৎস থেকে export তৈরি, Google Sheet-এর snapshot ও পরীক্ষার নির্দেশনা: [docs/bangla-mcq.md](docs/bangla-mcq.md)।

## ওয়েবসাইটের কাঠামো (Web-linked / Network Structure)

সাইটের পেজগুলো এখন পারস্পরিক লিংকে যুক্ত; হোম → বিভাগ → বিষয় ধরে যাওয়া বাধ্যতামূলক নয়। বিভাগ বিষয় খোঁজার একটি উপায়, একমাত্র প্রবেশপথ নয়। কয়েকটি সরাসরি সংযোগের উদাহরণ:

```text
পদার্থবিজ্ঞান ↔ উচ্চতর গণিত
পদার্থবিজ্ঞান ↔ অনলাইন ক্লাস ↔ অধ্যায় ট্র্যাকার ↔ স্টাডি রুটিন
বিজ্ঞান বিভাগ ↔ ICT ↔ মানবিক বিভাগ ↔ ব্যবসায় শিক্ষা
কলেজের ক্লাস রুটিন ↔ স্টাডি রুটিন ↔ HSC ২০২৭ সম্ভাব্য রুটিন
```

- হোমের **পেজ নেটওয়ার্ক** (`index.html#structure`) থেকে সব প্রকাশ্য বিভাগ, বিষয়, টুল ও কলেজের তথ্যপেজে সরাসরি যাওয়া যায়। রেখাগুলো কয়েকটি বাস্তব সংযোগের উদাহরণ, সব লিংকের পূর্ণ চিত্র নয়।
- প্রতিটি প্রকাশ্য উপপেজের **এই পেজের সংযোগ** অংশে সম্পর্কিত বিষয়, বিভাগ, পড়ার টুল ও প্রাসঙ্গিক তথ্যের পারস্পরিক লিংক আছে। দীর্ঘ তালিকা খোলা/বন্ধ করা যায়।
- বাংলা, English-এর দুই পত্র ও ICT একই পেজ ব্যবহার করে তিন বিভাগে যুক্ত; বিভাগভিত্তিক আলাদা কপি নয়। অর্থনীতি মানবিকেই আছে, ব্যবসায় শিক্ষার তালিকায় নয়।
- বিষয় থেকে ক্লাস ও ট্র্যাকারের সংশ্লিষ্ট কার্ডে সরাসরি যাওয়া যায়; কার্ডে বিষয়ের পেজে ফেরার লিংকও আছে। নির্দিষ্ট আগের/পরের বিষয়ের বাধ্যতামূলক ক্রম নেই।
- Breadcrumb শুধু বিষয়ের অবস্থান বুঝতে সাহায্য করে, বাধ্যতামূলক যাতায়াতের পথ নয়। বিদ্যমান HTML ফাইলের নাম ও tracker storage key অপরিবর্তিত; নতুন public origin `https://chugc.cc.cd` অনুযায়ী canonical হালনাগাদ। সরানো/পুরোনো compatibility পেজগুলো নেটওয়ার্কের বাইরে থাকে।
- নেভিগেশন সাধারণ HTML লিংকে তৈরি: JavaScript বা API ছাড়াই এবং Android/desktop-এর offline snapshot-এ চলে। অনলাইন ভিডিও ও বাইরের সেবায় ইন্টারনেট লাগে।

### নেভিগেশনের ফাইল ও রক্ষণাবেক্ষণ

- `scripts/site-graph.cjs` — প্রকাশ্য পেজ, বিষয়ের বিভাগ এবং দ্বিমুখী সম্পর্কের একক তালিকা।
- `scripts/site-navigation.cjs` — ওই তালিকা থেকে হোম নেটওয়ার্ক, পেজের সংযোগ ও ক্লাস/ট্র্যাকার লিংক HTML-এ বসায়। Generated অংশগুলো START/END মন্তব্যে চিহ্নিত; সেগুলো হাতে না বদলে generator চালাও।
- `site/assets/network.css` — responsive নেটওয়ার্ক ও সংযোগ-প্যানেলের স্টাইল। নতুন কোনো runtime dependency নেই।

নতুন পেজ বা সম্পর্ক যোগ করার পর:

```bash
node scripts/site-shell.cjs
node scripts/site-navigation.cjs
node scripts/generate-sitemap.cjs
node scripts/breadcrumbs.cjs
node scripts/offline-manifest.cjs site
node --test tests/*.test.cjs
```

`node scripts/site-shell.cjs --check` স্থানীয় আইকন সেট এবং `node scripts/site-navigation.cjs --check` ফাইল না বদলে নেভিগেশন/shared shell হালনাগাদ আছে কি না যাচাই করে। পরীক্ষা ও Pages deployment-এ এই যাচাই চলে। Flat/offline HTML রিপোতেই থাকে, তাই শুধু `site/` সার্ভ করলেই পুরোনো ফাইল-লিংকে সাইট চলে। পরিষ্কার directory route-সহ ওয়েব প্রিভিউয়ের জন্য `node scripts/web-routes.cjs --build .cache/clean-url-update/public-site` চালিয়ে ওই generated output সার্ভ করো; Pages deployment একই aliases flat offline manifest-এর পরে তৈরি করে।

Browser পরীক্ষাগুলো: CI-তে Android presentation, web-linked, galaxy, text motion, তিন study routine, বাংলা MCQ, ICT MCQ, speech playback, college archive/gallery, clean web routes, desktop Lite ও accessibility—**১২টি suite** চলে। Primary axe-core 4.10.3 suite-এ **৩৭টি পেজে mobile/desktop ও light/dark মিলিয়ে ১৪৮টি audit**, সঙ্গে MCQ sheet, খোলা মেনু, storage fallback ও footer credits মিলিয়ে **১৬৪টি audit** থাকে। Default heading/landmark নিয়ম ও WCAG 2.2 target-size চালু; সব পেজে skip link, ৩২০/৭২০ px reflow, text spacing, প্রকৃত no-JS এবং tracker-storage fallback-ও পরীক্ষা হয়।

বাংলা MCQ-তে ১৭টি, study routines-এ ১৪টি, galaxy-তে ৮টি, ICT active/result state-এ ৮টি ও archive/gallery-তে ৮টি এবং clean web routes/নতুন বোর্ড-সূত্রে ৮টি audit—primary suite-সহ সব মিলিয়ে **২২৭টি automated accessibility audit**। Speech suite আসল স্থানীয় MP4 চালানো ও play-এর আগে media request না হওয়া পরীক্ষা করে। এগুলো পূর্ণ manual accessibility certification নয়; ভিডিওর যাচাই করা caption/transcript এখনো নেই এবং gradient/photo-র inconclusive ফলের আলাদা review দরকার। [Accessibility review ও সীমাবদ্ধতা](docs/accessibility-review.md) দেখুন। CI pull request ও push-এ test-only Playwright/axe দিয়ে port 8765-এর static site পরীক্ষা করে; কোনো production feedback/test submission লাগে না।


## ফিচারসমূহ

- ⏳ সম্ভাব্য পরীক্ষার তারিখের লাইভ কাউন্টডাউন (সংবাদভিত্তিক, চূড়ান্ত নয়)
- 🕸️ হোমে Web-linked নেটওয়ার্ক ও সব বিষয়ের সরাসরি লিংক
- 📚 বিষয়পেজ — নির্বাচিত প্রস্তুতির চেকলিস্ট; বাংলা ২য় পত্রে দেওয়া ছবিভিত্তিক নির্বাচিত প্রস্তুতি; পূর্ণ তালিকা যাচাই বাকি
- ✅ অধ্যায় ট্র্যাকার — স্টোরেজ ব্যবহার করা গেলে অগ্রগতি ব্রাউজারে অটো-সেভ হয়; ব্যর্থ হলে সতর্কতাসহ বর্তমান পেজে টিক দেওয়া যায়
- 🎥 অনলাইন ক্লাস — 10 Minute School, Shikho ও সাবজেক্টভিত্তিক YouTube ক্লাস
- 🕐 বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষার আলাদা দৈনিক/সাপ্তাহিক স্টাডি রুটিন
- 💬 শিক্ষার্থী গ্রুপ — নিজের দেওয়া উত্তরের ভিত্তিতে গ্রুপের তথ্য দেখা যায়; পরিচয় যাচাই করা হয় না।

## GitHub Pages ও কাস্টম ডোমেইন সেটআপ

এই রিপোর **একমাত্র Pages publisher** `.github/workflows/pages.yml` শুধু `site/`-এর কনটেন্ট সাইটের root হিসেবে প্রকাশ করে। আগে পুরো রিপো প্রকাশ করা `static.yml` ও repo-root Jekyll workflow একই deployment overwrite করায় `/site/` লাগত; ওই দুই workflow বাদ দেওয়া হয়েছে।

1. রিপো → **Settings → Pages → Build and deployment** → Source **GitHub Actions** রাখুন।
2. **Actions → Deploy HSC site to GitHub Pages → Run workflow** থেকে `main`-এ চালান। `main`-এ পরবর্তী push-এও একই workflow চলবে; নতুন কোড আগে main-এ পৌঁছাতে হবে।
3. **Custom domain:** `chugc.cc.cd`; DNS-এ host-টি `numb-netizen.github.io`-এর দিকে নির্দেশ করবে—URL বা `/Web-Linked-Structure/site/` নয়। DNS provider-এর zone অনুযায়ী record/host নির্ধারণ করুন।
4. DNS ও certificate check পাস হলে **Enforce HTTPS** চালু রাখুন। সঠিক ঠিকানা **https://chugc.cc.cd/**, শেষে `/site/` নয়। `site/CNAME` একা DNS বা Pages settings বদলায় না।

কাস্টম ডোমেইন ছাড়া project URL `https://numb-netizen.github.io/Web-Linked-Structure/`। পুরোনো `/site/` entry-তে শুধু মূল সাইটে যাওয়ার noindex redirect আছে; সম্পূর্ণ সাইটের আরেক কপি নয়। Public origin, native storage compatibility ও deployment regression-এর বিস্তারিত: [docs/site-updates.md](docs/site-updates.md)।

## সার্চ ইঞ্জিন sitemap

সাইটের `sitemap.xml`-এ প্রকাশ্য ও প্রাসঙ্গিক পেজগুলোর মূল HTTPS ডোমেইনের URL আছে; `robots.txt` সার্চ ইঞ্জিনকে সেটির অবস্থান জানায়। প্রতিটি পাবলিক পেজে আলাদা বিবরণ ও sitemap-এর সঙ্গে মেলে এমন canonical URL আছে। হোমপেজে WebSite structured data এবং শেয়ারের জন্য Open Graph তথ্যও আছে। সরানো আবেদন ও ভুল তালিকা এবং পুরোনো ভূগোল compatibility পেজে `noindex` আছে; পুরোনো URL ও ডেটা/অগ্রগতি না মুছে সেগুলো sitemap থেকে বাদ রাখা হয়েছে।

`node scripts/generate-sitemap.cjs` চালালে sitemap নতুন করে তৈরি হয়; Pages deployment-এও এটি স্বয়ংক্রিয়ভাবে চলে। `node scripts/generate-sitemap.cjs --check` দিয়ে জমা দেওয়া তালিকা যাচাই করা যায়। সাইটের জন্য ফাইল থাকা মানেই কোনো Search Console বা Bing অ্যাকাউন্টে মালিকানা যাচাই বা sitemap জমা হয়েছে এমন নয়।

### Google ও Bing-এ নিবন্ধন

1. [Google Search Console](https://search.google.com/search-console/) খুলে নিজের Google অ্যাকাউন্টে **Add property → URL prefix**-এ `https://chugc.cc.cd/` দিন। HTML-file পদ্ধতিতে আপনার অ্যাকাউন্টের জন্য দেওয়া ফাইল লাগবে। রিপোতে থাকা `googleb7da7b15e33059e0.html` কেবল যে অ্যাকাউন্টের জন্য ইস্যু হয়েছে সেটির যাচাইয়ে কাজে লাগবে; অন্য অ্যাকাউন্টের জন্য আলাদা ফাইল লাগতে পারে। নির্দেশনা: [Google ownership verification](https://support.google.com/webmasters/answer/9008080)।
2. মালিকানা যাচাই হলে **Sitemaps**-এ `https://chugc.cc.cd/sitemap.xml` জমা দিন। **URL inspection** দিয়ে হোমপেজ পরীক্ষা ও প্রয়োজনে indexing request করা যায়। জমা দেওয়া সফল ও index হওয়া আলাদা বিষয়।
3. [Bing Webmaster Tools](https://www.bing.com/webmasters/) থেকে সাইট যোগ ও যাচাই করুন, অথবা আগে যাচাই করা Search Console property [import করুন](https://blogs.bing.com/webmaster/2019/9/Import-sites-from-Search-Console-to-Bing-Webmaster-Tools/)। এরপর Sitemaps-এ একই URL জমা দিন। আগের `BingSiteAuth.xml` ফাইলও নির্দিষ্ট যাচাইয়ের জন্য; অ্যাকাউন্টে যাচাই সম্পন্ন হয়েছে কি না নিজে দেখুন।
4. নতুন পেজ যোগ করলে নির্ভুল বিষয়ভিত্তিক title ও description, canonical এবং হোম থেকে সাধারণ HTML লিংক দিন; `node --test tests/seo.test.cjs` ও sitemap check চালান। যাচাই ফাইল নিজের অ্যাকাউন্ট অনুযায়ী না বদলে সরাবেন না।

সার্চ ইঞ্জিন নিজস্ব সময়ে crawl/index করে এবং title/snippet নিজে বেছে নিতে পারে; sitemap, structured data বা indexing request থেকে ranking বা নির্দিষ্ট সময়ে উপস্থিতির নিশ্চয়তা নেই। HSC 2027-এর পূর্ণ সিলেবাস এখনো যাচাইকৃত নয়।

## লোকাল প্রিভিউ

```bash
python3 -m http.server 8000 --bind 0.0.0.0 --directory site
# Flat/native-compatible preview: http://localhost:8000

node scripts/web-routes.cjs --build .cache/clean-url-update/public-site
python3 -m http.server 8766 --bind 0.0.0.0 --directory .cache/clean-url-update/public-site
# Clean-route preview: http://localhost:8766/teachers/
```

## স্টাডি সাইটের লোগো

`site/assets/study-logo.png` এই শিক্ষার্থী-ভিত্তিক সাইটের জন্য AI দিয়ে তৈরি একটি নতুন লোগো। পুরোনো কলেজ লোগোর বই, আলো ও পাতার ধারণা থেকে অনুপ্রাণিত হলেও এটি কলেজের আনুষ্ঠানিক প্রতীক নয়।

## সরানো আবেদন পেজের পুরোনো ডেটা

আবেদন পেজ সরানো হয়েছে; পুরোনো `dabi.html`-এ শুধু অপসারণের নোটিশ থাকে যাতে Android-এর আগের বান্ডল করা কপি আপডেটে প্রতিস্থাপিত হয়। বিদ্যমান Supabase ডেটা বা অনুমতি পরিবর্তন করা হয়নি: `dabi_public_supporters` টেবিলের প্রকাশ্য নামগুলো আগের মতো পাবলিক API দিয়ে পড়া এবং নতুন রেকর্ড জমা দেওয়া সম্ভব; রোল নম্বর পাবলিক API থেকে পড়া যায় না। ডেটা বা API অনুমতি সরাতে আলাদা সিদ্ধান্ত ও পদক্ষেপ প্রয়োজন। SQL স্কিমা `supabase/migrations/`-এ আছে।

## CHUGC Study Portal — Android, Windows ও Linux

**Updated apps ও Packages প্রকাশিত:** source `5e7d39aad85386b918d95ac781f14df92033160f` থেকে নতুন **beta.3 signed Android + Windows/Linux Full ও Lite** এখন GitHub Releases এবং [public GitHub Packages](https://github.com/numb-netizen/Web-Linked-Structure/pkgs/container/web-linked-structure-apps)-এ আছে। GHCR হলো পাঁচ installer-এর **download-only OCI bundle**, runnable Docker image নয়; [immutable digest, hashes ও পৃথক download verification](docs/app-packages.md)। বর্তমান optional-contact form অ্যাপেও অন্তর্ভুক্ত। পুরোনো [pre-policy beta.3 candidates](docs/app-beta3-builds.md) অন্য source-এর; সেগুলোর bytes/terms ও সব beta.1/beta.2 release অপরিবর্তিত।

এই সাইটের **নিজস্ব** অ্যাপের ডাউনলোড: https://chugc.cc.cd/android-app/ । **প্রধান Android download** [release-signed beta.3](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v1.0.0-beta.3-android-signed): non-debuggable APK, একই persistent signer, SHA-256 checksum ও exact source/build provenance-সহ। Windows x64 installer ও Linux x64 AppImage-এর [পৃথক Full beta.3 release](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v1.0.0-beta.3) আছে; Windows এখনো unsigned। পুরোনো Full/Lite/Android beta.1/beta.2 tags/assets/hashes অক্ষত, পুরোনো Temp app-এর লিংক নয়। বিস্তারিত: [Application releases](docs/application-releases.md), [signed beta.3 notes](docs/android-signed-beta3-release-notes.md), [ঐতিহাসিক signed beta.2 notes](docs/android-signed-release-notes.md)।

### Android অ্যাপ

`android/` হলো Android WebView অ্যাপের সোর্স। নিজস্ব application ID `bd.edu.chugc.studyportal` ও display name **CHUGC Study Portal**; পুরোনো `bd.edu.hsc2027` অ্যাপ overwrite করে না। অধ্যায়/স্টাডি রুটিন/১৩০-question বাংলা MCQ/ফন্ট ও ট্র্যাকার অ্যাপের সঙ্গে offline থাকে। ভিডিও, feedback, WhatsApp ও বাইরের portal-এ ইন্টারনেট লাগে। Android 6.0+ ও Android System WebView প্রয়োজন। বাইরের লিংক অন্য app/browser-এ খোলে; portal password নেওয়া হয় না।

Android Studio-তে `android/` খুলে বা JDK 17 ও Android SDK 35 দিয়ে `cd android && ./gradlew testDebugUnitTest assembleDebug` চালিয়ে APK বানানো যায়। **Build Android app** CI debug artifact তৈরি করে; unified **Package CHUGC Study Portal** workflow তিন platform পরীক্ষা করে; explicit manual `prepare_release=true` দিলে শুধু **draft prerelease** প্রস্তুত করে। অতিরিক্ত website/emulator checks দেখে maintainer প্রকাশ করেন। পুরোনো hardcoded build replay publisher সরানো হয়েছে।

প্রধান Android APK **release-signed ও non-debuggable**; owner-এর স্থায়ী key দিয়ে [পূর্ণ gated run 46250300144](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250300144) source `5e7d39aad85386b918d95ac781f14df92033160f` থেকে বানিয়েছে। Offline release-payload instrumentation, pinned signer/payload verification এবং প্রকৃত signed APK install/launch ও rejected `run-as` পাস করেছে। এটি sideloaded beta, Play Store certification নয়; Play Protect/installation warning সরার নিশ্চয়তা নেই। [Signer fingerprint, APK hash ও provenance](docs/android-signed-beta3-release-notes.md), [স্থায়ী key reuse/backup নির্দেশনা](docs/android-signing.md)। **Android setup হয়ে গেছে—নতুন key বানাবেন না; একই backed-up key রাখুন।** Private key/password কখনো Git বা chat-এ নয়; agent sandbox-এ permanent key তৈরি করা হয়নি।

**Full archive-এর beta.1/beta.2/beta.3 debug APK-গুলোর signer আলাদা; নতুন signed APK দিয়ে সেগুলো সরাসরি update হবে না।** পুরোনো progress রাখতে app আনইনস্টল/data clear করবেন না; পুরোনো app রেখেই অনলাইন সাইট ও feedback form ব্যবহার করা যায়। স্বয়ংক্রিয় export/migration/sync নেই। নতুন signed APK একই `bd.edu.chugc.studyportal` ID ব্যবহার করে, তাই ওই debug app-এর পাশে আলাদা install-এর দাবিও নয়।

নিজস্ব app, পুরোনো app, phone browser ও device-এর tracker আলাদা; automatic migration/sync হয় না। পুরোনো progress রাখতে পুরোনো app/data মুছবেন না। Android app uninstall/data clear করলে ওই app-এর local tracker হারাবে। User-Agent-এর পুরোনো `HSC2027App` presentation marker রাখা হয়েছে যাতে শুধু নিজের Android app-এ redundant app-download links লুকায়; এটি authentication নয়।

### অফলাইন সাইট ও আপডেট

Pages workflow প্রতিবার deploy করার সময় `scripts/offline-manifest.cjs` দিয়ে ফাইলের SHA-256 তালিকা তৈরি করে। Android অ্যাপ শুধু মূল HTTPS সাইট থেকে ওই তালিকা ও ফাইল ডাউনলোড করে; সম্পূর্ণ সেটের আকার ও প্রতিটি hash যাচাইয়ের পরই ব্যবহারকারীকে নতুন তথ্য চালু করার বোতাম দেখায়। সংযোগ বা যাচাই ব্যর্থ হলে পুরোনো সম্পূর্ণ কপি চালু থাকে। নতুন build-এ remote update `https://chugc.cc.cd/` থেকে আসে; অন্তর্নির্মিত এবং হালনাগাদ পেজ ইচ্ছাকৃতভাবে একই পুরোনো intercepted offline `https://hsc2027.de5.net` origin ব্যবহার করে, যাতে একই ইনস্টলেশনের স্থানীয় tracker storage থাকে; কোনো গোপন key অ্যাপে রাখা হয় না। ভিন্ন signing key হলে সরাসরি app update হবে না; পুরোনো progress রাখতে app আনইনস্টল বা data clear করবেন না। পুরোনো app রেখেই অনলাইন সাইট ব্যবহার করতে পারেন।

## Windows ও Linux ডেস্কটপ অ্যাপ (beta)

`desktop/` ফোল্ডারে Electron-এর মাধ্যমে একই ওয়েবসাইটের একটি offline snapshot প্যাকেজ করা হয়। Windows x64-এর জন্য NSIS installer এবং Linux x86_64-এর জন্য AppImage তৈরি হয়। ব্যবহারকারীর tracker তথ্য অ্যাপের নিজস্ব স্থানীয় storage-এ থাকে; ওয়েবসাইট বা অন্য ডিভাইসের সঙ্গে সিঙ্ক হয় না। সাইট পরিবর্তিত হলে নতুন অ্যাপ build দরকার; automatic update নেই। ভিডিও, বাইরের ওয়েব লিংক ও WhatsApp-এর জন্য ইন্টারনেট প্রয়োজন; নতুন snapshot-এ বাংলা ফন্ট স্থানীয়ভাবে থাকে।

```bash
cd desktop
npm ci
npm start
npm run dist:linux  # Linux-এ
npm run dist:win    # Windows-এ
```

Linux AppImage-এ `chmod +x <file>.AppImage` করে চালাতে হয়; কিছু distribution-এ FUSE লাগতে পারে। Windows build unsigned, তাই SmartScreen সতর্ক করতে পারে। শুধু বিশ্বস্ত উৎস থেকে ডাউনলোড করে প্রকাশিত SHA-256 মিলিয়ে নিন। ইনস্টলার স্থানীয় app data মুছে দেয় না, কিন্তু ব্যবহারকারী নিজে app data সরালে tracker হারাবে। `desktop.yml` CI দুই OS-এ offline navigation, tracker, তিন বিভাগের routine ও ১৩০-question quiz পরীক্ষা করে installer তৈরি করে। আলাদা `app-release.yml` workflow তিন platform-এর version/identity মেলানো package, checksum ও build provenance দিয়ে draft release প্রস্তুত করে; review ছাড়া public publish হয় না। Desktop app ID `bd.edu.chugc.studyportal.desktop`; পুরোনো app-এর data আলাদা থাকে।

### বিশ্বস্ত Windows code signing (প্রস্তুত ব্যবস্থা)

**Windows Full/Lite এবং Linux কীভাবে sign করবেন:** [আলাদা ধাপে-ধাপে নির্দেশনা](docs/desktop-signing.md)। Android key অন্য platform-এর জন্য নয়। Windows Lite ও Linux signing এখনো integrate/publish করা হয়নি; Windows provider-এর public নাম/key type জানা দরকার, private material নয়।

বর্তমান প্রকাশিত Windows beta এখনো **unsigned**; শুধু workflow যোগ হলেই এটি signed হয় না। একটি Windows-এ বিশ্বাসযোগ্য **code-signing certificate**, তার private key-সহ password-protected PFX এবং certificate-এর SHA-1 thumbprint প্রয়োজন। এটি কেবল এমন certificate/provider-এর জন্য যেটি নীতিমালা মেনে PFX export অনুমতি দেয়; অনেক বর্তমান CA certificate-এর private key hardware token বা cloud HSM-এ non-exportable থাকে। সেক্ষেত্রে ওই provider-এর supported HSM/cloud signing integration আলাদাভাবে তৈরি করতে হবে; key export করতে বাধ্য করা যাবে না। Linux AppImage এই Windows Authenticode প্রক্রিয়ায় signed হয় না।

1. GitHub repository Settings → Environments-এ `windows-signing` environment আগে তৈরি করুন, deployment শুধু `main`-এ সীমিত করুন এবং সম্ভব হলে required reviewer অনুমোদন দিন। Secrets-এ শুধু environment-এর মাধ্যমে access দিন। Branch protection ও বিশ্বস্ত maintainer review চালু রাখুন।
2. ওই environment-এর secrets হিসেবে `WINDOWS_SIGNING_PFX_BASE64` (সম্পূর্ণ PFX-এর single-line base64) ও `WINDOWS_SIGNING_PFX_PASSWORD` দিন। Environment variable `WINDOWS_SIGNING_CERT_SHA1`-এ ঠিক ৪০টি hex অক্ষরের public certificate thumbprint দিন। কখনো private key-সহ PFX, password বা secret-এর মান চ্যাট, লগ বা Git-এ দেবেন না; public certificate/thumbprint secret নয়। Repository/environment পরিচালনার অনুমতি শুধু বিশ্বস্ত ব্যক্তিদের দিন।
3. Actions → **Sign Windows desktop beta** workflow `main` থেকে চালান। সাইনিং শুধু ওই protected environment-এ চলে। Secrets না থাকলে, PFX/ thumbprint না মিললে, signature বিশ্বস্ত না হলে বা timestamp না থাকলে build ব্যর্থ হয়। Installer ও bundled app দুটির স্বাক্ষর যাচাই এবং offline smoke test পাস করার পরেই artifact তৈরি হবে। প্রথমে publish না করে artifact পরীক্ষা করুন।
4. প্রকাশ করতে workflow-তে `publish_signed_beta` নির্বাচন করলে versioned আলাদা prerelease `study-portal-v<version>-windows-signed` তৈরি হবে; বিদ্যমান unsigned release পরিবর্তিত হয় না। Tag আগে থেকে থাকলে workflow সেটি overwrite করে না। Signature থাকা মানেই SmartScreen-এর কোনো সতর্কতা থাকবে না, এমন নিশ্চয়তা নেই।

CI-তে আলাদা temporary self-signed certificate দিয়ে signing পথ পরীক্ষা হয়; সেটি অবিশ্বস্ত, শুধু পরীক্ষার জন্য এবং কোনো release artifact-এ যায় না। Secret থাকা job-এ CI dependencies-ও key ব্যবহারের সুযোগ পায়; সেই কারণে workflow, lockfile ও dependencies বদল সর্বদা review করুন।

### ছোট system-library Lite অ্যাপ (আলাদা beta)

পূর্ণ অ্যাপের পাশাপাশি **CHUGC Study Portal Lite 1.0.0-beta.3**: [নিজস্ব Lite release](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-lite-v1.0.0-beta.3), [ডাউনলোড ও dependency](https://chugc.cc.cd/android-app/#lite-download)। বর্তমান Apps Script/ঐচ্ছিক নাম-ইমেইল feedback-সহ Windows ZIP **4,463,010 bytes**, Linux DEB **3,851,312 bytes**; আগের Full ও Lite beta.1/beta.2 release/tag/bytes অপরিবর্তিত। Lite-এ Chromium/Electron বা ব্যক্তিগত framework runtime bundle হয় না; archive ছোট হলেও missing system dependency download ও install space বড় হতে পারে। RAM কম হওয়ার নিশ্চয়তা নয়।

- **Windows 10 1903+ / Windows 11 x64:** OS-এর .NET Framework 4.8+ ও shared Edge WebView2 Runtime। .NET 10 Desktop Runtime লাগে না। WebView2 অনুপস্থিত হলে আলাদা official install প্রয়োজন। ZIP পুরো extract করে `CHUGC-Study-Portal-Lite.exe` চালান। Unsigned beta/SmartScreen সতর্কতা প্রযোজ্য। Virtual-host mapping থেকে স্থানীয় snapshot চলে; Windows-এ HTTP server/admin access লাগে না।
- **Ubuntu 24.04 / Debian 12+ compatible .deb:** Python 3.9+, PyGObject, GTK 3 ও WebKitGTK 4.1 (2.40+)। Ubuntu 24.04 x86_64-এ installed-app GUI পরীক্ষা; `Architecture: all` সব distro/CPU পরীক্ষার দাবি নয়। `sudo apt install ./CHUGC-Study-Portal-Lite-1.0.0-beta.3-linux.deb` missing dependency resolve করবে। শুধু public bundled files-এর server `127.0.0.1:19829`-এ; port occupied হলে startup বন্ধ হয়। Root বা sandbox-disable দরকার নেই।

দুটোতে বাংলা fonts, tracker, তিন study plan ও ১৩০-question MCQ/worksheet offline থাকে। Profile full app/browser/পুরোনো Lite থেকে আলাদা; automatic migration/sync/update নেই। পুরোনো progress রাখতে আগের app/data রাখুন। Windows profile `%LOCALAPPDATA%\CHUGCStudyPortalLite`, Linux `$XDG_DATA_HOME/chugc-study-portal-lite`।

Build: Windows-এ `pwsh desktop-lite/windows/build.ps1`; Linux-এ `desktop-lite/linux/build-deb.sh`। `desktop-lite.yml` দুই আসল package install/extract করে offline quiz, routines, tracker/theme এবং **process restart-এর পর persistence** পরীক্ষা করে। Manual `prepare_release=true` কেবল draft প্রস্তুত করে; public publication আলাদাভাবে review করতে হয়। SHA-256, measured byte sizes, exact source/run ও system-engine versions release metadata-তে থাকে। [বিস্তারিত build/security/release নির্দেশনা](docs/lite-applications.md)।

### GitHub Actions ব্যবহারের নিয়ম

Actions-কে সবসময় চলা application backend হিসেবে ব্যবহার করা যাবে না। কোনো workflow-তে timer নেই; প্রয়োজন ছাড়া dispatch, rerun বা একই পরিবর্তনে বারবার push নয়। ব্যবহার কমানো ভবিষ্যৎ account suspension না হওয়ার নিশ্চয়তা নয়।

| Workflow | কখন চলে |
| --- | --- |
| `site-tests.yml` | প্রাসঙ্গিক পরিবর্তনের PR, `main` push বা manual dispatch; একই branch-এর পুরোনো test run বাতিল হয়। Branch push + PR-এর দ্বৈত test run নেই। |
| `android.yml`, `android-live-test.yml`, `android-offline-test.yml`, `android-signing.yml` | শুধু `main`-এ `android/**` বা সংশ্লিষ্ট workflow ফাইল বদলালে; অথবা manual dispatch। Heavy PR build নেই। |
| `desktop.yml` / `desktop-lite.yml` | শুধু `main`-এ যথাক্রমে `desktop/**` / `desktop-lite/**` বা নিজের workflow বদলালে; অথবা manual dispatch। |
| `app-release.yml` | শুধু `main`-এ `android/**`, `desktop/**` বা নিজের workflow বদলালে candidate build; অথবা manual dispatch। |
| `pages.yml` | সাইট/deploy input-এর `main` push বা manual dispatch; এটিই একমাত্র custom Pages deploy route। পুরোনো static/Jekyll workflow deleted; Pages source হলো GitHub Actions। |
| Feedback delivery | কোনো Actions worker/timer নেই; browser সরাসরি Apps Script-এ পাঠায়। পৃথক manual `live-feedback-check.yml` শুধু explicit one-test consent-এ; অনুমোদিত একটি test ও exact-marker Gmail receipt ইতিমধ্যে যাচাই হয়েছে, আবার পাঠাবেন না। |
| `app-packages.yml` | শুধু manual: native/publication gates ও explicit confirmation-এ main থেকে immutable GHCR publish; default verify-only। পৃথক token-free `public-download` job reviewed branch থেকেও recorded digest-এর installer bytes download/rehash করতে পারে, publish/login নয়। |
| `windows-signing.yml` | শুধু manual dispatch; protected `main` signing job ও আলাদা publish অনুমোদন অপরিবর্তিত। |

Automatic build/test-এর concurrency group `${{ github.workflow }}-${{ github.ref }}`; নতুন push পুরোনো push check বাতিল করে। **Signing/release-সক্ষম mixed workflow-তে manual run আলাদা `-manual` group-এ থাকে এবং বাতিল হয় না**—শুধু `cancel-in-progress` conditional করলেই একই group-এর push থেকে publication নিরাপদ হয় না। Pages deployment ও Windows signing-ও মাঝপথে বাতিল করা হয় না। Draft/public release কেবল আগের explicit manual input ও verification gates পেরিয়েই হয়; push থেকে কখনো publication নয়।

`site/**`, README, সাধারণ tests/scripts/data বা license-only পরিবর্তনে native app স্বয়ংক্রিয় rebuild হয় না। নতুন সাইট snapshot/metadata/license notice installer-এ চাইলে owner প্রয়োজনীয় Full/Lite/Android build **একবার manual** চালাবেন; পুরোনো installer/tag/asset বদলাবেন না। Published app identity, স্থায়ী signing key, protected environment ও immutable-release পরীক্ষা অক্ষত।

Action upgrade-এ official release notes, pinned commit-এর `action.yml` runtime ও ব্যবহৃত input/output যাচাই করা হয়েছে: checkout/setup-node 7, setup-java/setup-dotnet 6, artifact upload 7/download 8 এবং Pages configure 6/upload 5/deploy 5-এর Node 24-compatible সংস্করণ SHA-pinned; অ্যাপ/test-এর Node 22 অপরিবর্তিত। Gradle setup 5.0.2-ও Node 24; নতুন পৃথক caching-license terms নেওয়া হয় এমন v6-এ যাওয়া হয়নি। Android signing-এর সব Actions পূর্ণ commit SHA-তেই pinned, privileged check-only Node setup-এ implicit npm cache বন্ধ। Regression guard: `node --test tests/actions-usage.test.cjs`।

এই পরিবর্তনের আগের `f5ca2a6` পর্যন্ত সম্পূর্ণ fetch করা available branch/tag/PR history-এর **৫৪টি commit ও ৮৫৪টি blob-version** স্থানীয়ভাবে scan/review করা হয়েছে (`detect-secrets` 1.5.0 এবং key/token/JWT signature checks; credential verification-এ network request নয়)। নিশ্চিত token/password/private-key leak পাওয়া যায়নি; শনাক্ত checksum, public fingerprint, secret-এর নাম, synthetic fixture ও নির্দেশনাকে credential বলা হয়নি। History rewrite করা হয়নি। Unreachable/deleted Git object, release asset-এর ভেতরের bytes বা encrypted/binary content-এর অর্থ পরীক্ষা করে সব secret অনুপস্থিত—এমন নিশ্চয়তা এই audit দেয় না।

### মতামত ও নিরাপত্তা রিপোর্ট

হোমপেজের **মতামত জানাও** অংশ বা পেজের ফুটার থেকে ফর্ম খোলে। মতামত **শুধু সাইট পরিচালকের কাছে যায়**, স্বয়ংক্রিয় GitHub Issue হয় না। Browser সরাসরি অনুমোদিত Google Apps Script deployment-এ `fetch` POST করে; request header `Content-Type: text/plain;charset=utf-8`, body হলো JSON `{title, body, site:'WLS', page:location.pathname, website:<hidden honeypot value>}`। অ্যাকাউন্টে লগইন লাগে না; ইন্টারনেট ও JavaScript লাগে। প্রাপকের কোনো ঠিকানা form code বা নতুন নির্দেশনায় প্রকাশ করা হয়নি।

শুধু JSON `{accepted:true}`-তে সফল দেখায়। `{error:'rate_limit'}` (HTTP 200 হলেও) বা HTTP 429-এ **“এক ঘণ্টা পরে আবার চেষ্টা করো”** দেখায়; ব্যর্থতা/অজানা উত্তর/timeout-এ লেখা থাকে। Pending অবস্থায় duplicate submit বন্ধ; পাঠানোর মাঝখানে করা সম্পাদনাও মুছে না। Response হারালে আবার পাঠানোয় duplicate হতে পারে—exactly-once delivery বা নির্দিষ্ট delivery-time দাবি নেই। চাইলে সাইট পরিচালক যোগাযোগ করতে পারেন এমন নিজের নাম ও ইমেইল **আলাদা ঐচ্ছিক ঘরে** দিন; দুটোই খালি রেখেও মতামত পাঠানো যায়। নাম সর্বোচ্চ ৮০ ও ইমেইল ২৫৪ অক্ষর; নাম/ইমেইল দিলে সেগুলো লেবেলসহ `body`-তে যুক্ত হয়, নতুন JSON field নয়। Title সর্বোচ্চ ১২০ এবং যোগাযোগের তথ্য/লেবেলসহ সম্পূর্ণ `body` সর্বোচ্চ ৫০০ অক্ষর; কাউন্টার মোটটি দেখায়, সীমা ছাড়ালে কিছু মুছে না দিয়ে সংশোধন করতে বলে। Credential, অন্যের তথ্য বা নিরাপত্তার দুর্বলতা লিখবেন না। শুধু বিষয়/বিবরণ (দেওয়া হলে ঐচ্ছিক যোগাযোগের তথ্যসহ), `WLS`, বর্তমান pathname ও honeypot যায়; tracker/quiz উত্তর, query/hash বা profile সংগ্রহ নয়। প্রকৃত quota, honeypot enforcement, delivery ও retention Apps Script owner-এর দায়িত্ব; client-side check-কে server protection বলা হচ্ছে না।

পুরোনো feedback workflow, Issue processor এবং এই সাইটের `study-feedback` source সরানো হয়েছে। অনুমোদিত live retirement শুধু Dabi-এর `study-feedback` function-এর; **queue/table/পুরোনো records, SQL history এবং Temp-এর পৃথক `feedback` service অপরিবর্তিত**। কোনো পুরোনো মতামত পড়া, publish, mark, copy বা মুছে দেওয়া হয় না। পুরোনো Full/Lite/native package-এ bundled আগের form থেকে যেতে পারে; সেগুলোর bytes/release overwrite হয়নি। নতুন মতামতের জন্য [বর্তমান অনলাইন ফর্ম](https://chugc.cc.cd/feedback.html) ব্যবহার করুন; পুরোনো progress রাখতে app/data মুছবেন না। নতুন source থেকে ভবিষ্যৎ build-এ Apps Script form থাকবে।

নিরাপত্তার দুর্বলতার জন্য সাধারণ form নয়, [আগের সক্রিয় private vulnerability report](https://github.com/numb-netizen/Temp/security/advisories/new) ব্যবহার করুন (GitHub login প্রয়োজন)। [SECURITY.md](SECURITY.md) এবং [feedback transport/retirement/validation](docs/feedback-worker.md)-এ বিস্তারিত আছে। সাধারণ regression/native tests-এ offline interception ও mocked response ব্যবহার হয়; production feedback বা quota-consuming request পাঠায় না। কেবল আলাদা explicit অনুমতি পাওয়া manual-main [one-test delivery check](docs/app-packages.md#one-explicitly-consented-feedback-delivery-check) একটি চিহ্নিত anonymous feedback পাঠাতে পারে; default বন্ধ, rerun/retry নিষিদ্ধ। Browser acceptance ও exact-marker Gmail receipt আলাদাভাবে যাচাই করতে হয়।

### HSC 2027 পাঠ্যসূচি যাচাইয়ের অবস্থা

সাইটের অধ্যায় চেকলিস্ট এখনো বাছাই করা পুরোনো প্রস্তুতির বিষয়, পূর্ণ বা যাচাইকৃত HSC 2027 সিলেবাস নয়। বিদ্যমান পত্রের লেবেলগুলিও পরীক্ষা বাকি; ট্র্যাকারের শতাংশ কেবল দৃশ্যমান পুরোনো তালিকার জন্য। বাংলা ২য় পত্রে ব্যবহারকারীর দেওয়া সূচির ছবির নির্বাচিত বিষয় ও শুধু সেগুলোর অগ্রগতি দেখানো হয়; ছবিগুলো সরকারি পূর্ণ পাঠ্যসূচির প্রমাণ নয়। ইংরেজি ২য় পত্রে যাচাই শেষ না হওয়া পর্যন্ত অনুমানভিত্তিক তালিকা বা শতাংশ দেখানো হয় না। ২০২৫–২৬ শিক্ষাবর্ষের অফিসিয়াল সূত্র, বিষয়ভিত্তিক ঘাটতি ও নিরাপদ key migration-এর পরিকল্পনা: [পাঠ্যসূচি যাচাই প্রতিবেদন](docs/syllabus-verification.md)।
