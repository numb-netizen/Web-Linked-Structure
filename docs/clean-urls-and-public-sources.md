# Clean web URLs and newly reviewed public sources

## Routing model: real files, not a hidden suffix

The public website remains **https://chugc.cc.cd/**. An `.html` suffix is the filename of a static HTML document, not an error. Other websites can choose directory indexes or hosting rewrites. The comparison site's `.bond` homepage also exposed `.html` links when reviewed; an extensionless fetch alone does not establish whether its host rewrites or redirects. No changes are made to either comparison site.

For this repository, `scripts/web-routes.cjs` produces **33 real `<page>/index.html` directory indexes**, plus the existing homepage, at Pages build time. Examples:

- `/teachers/`
- `/college-info/#board-updates`
- `/physics/` ↔ `/tracker/#track-physics`
- `/routine/#arts`

Direct entry, browser refresh and JavaScript-disabled requests receive complete HTML; there is no catch-all 404 router, client-only application shell or `history.replaceState` address-bar disguise. Missing routes still return 404. Generated directory copies use clean ordinary links and root-relative local resource URLs. They deliberately **do not use `<base>`**, which could change fragment/query navigation, History API tabs or dynamically created links.

The generated copies are not committed into `site/`: doing so would include unnecessary duplicate pages in the Android/native offline payload. Only ignored preview output and the Pages upload contain them.

### Flat files stay available for old bookmarks and native downloads

Every root `*.html` file stays a full HTTP-200 document, not a network redirect. This matters because Android's existing updater rejects redirects and verifies the manifest's exact file sizes/hashes. Pages now performs these steps in order:

1. Check the shared shell/navigation and clean canonical metadata.
2. Generate the public sitemap with real git modification dates.
3. Generate the offline manifest **from the flat source tree**.
4. Add the 33 web directory indexes and verify that every listed offline resource and the manifest itself are unchanged.
5. Upload `site/` once through the sole Pages publisher.

`site/assets/web-routes.js` is a small, generated progressive enhancement. Only at the exact HTTPS public origin, excluding the existing `HSC2027App` presentation marker **and embedded WebView2 contexts**, it:

- sends a legacy public `*.html` bookmark to its actual clean directory using `location.replace`, retaining the full query string and fragment;
- makes the shared homepage's ordinary public-page links clean.

This is a **browser-side compatibility redirect, not an HTTP 301 claim**. If JavaScript is disabled or this optional file fails, old bookmarks still show their complete page. The shared homepage keeps legacy links in its no-JS source so the very same bytes remain usable by existing offline applications. Direct clean subpages and their static clean navigation work without JavaScript.

The enhancement does not run on `file:`, `hscapp:`, localhost, the historical Android storage origin, embedded WebView2 or arbitrary other domains. **Windows Lite deliberately maps the same `https://chugc.cc.cd/` origin to local flat files**, so an origin check alone is insufficient. The guard only reads the existing `window.chrome.webview` surface; it never invokes a native bridge, enables messaging or relaxes `IsWebMessageEnabled = false`. The browser Lite harness now tests both the Linux local origin and this same-origin Windows case through process restarts, in addition to the real packaged Windows/WebView2 CI job. It does not intercept clicks or touch storage. Native URL allowlists, redirect-disabled downloads, app IDs, release artifacts, signing and storage origins are not changed. Tracker keys still use `hsc2027:` rather than the pathname, so browsing between old and clean URLs on the same origin retains progress; no cross-origin/device migration is claimed.

The one dynamically made Bangla quiz feedback link reuses the static footer's destination, so it works with both a flat offline snapshot and the clean web copy. Its script cache version is advanced; the bank, worksheet, source IDs, grading and playlist are unchanged.

### Search metadata and exclusions

`scripts/site-config.cjs` centralizes clean public URL ↔ flat source-file translation. Sitemap, canonical, Open Graph, BreadcrumbList and IndexNow use the same clean paths. Source filenames and the reciprocal offline graph remain flat. Retired/noindex pages, search-verification files and the standalone MCQ reading-sheet asset retain their existing URLs; they are not promoted into new public content routes.

The generated routes are rooted at the current custom domain, not a GitHub project subdirectory. DNS/CNAME/HTTPS settings and the present domain are not changed. SEO metadata and IndexNow are discovery hints, not guarantees of indexing or ranking.

## Dated board notices, not an unverified live feed

`data/college-public-sources.json` records a **19 November 2026 publication cutoff**. `scripts/college-public-sources.cjs` validates, escapes and renders the new source sections. Dates describe the documents' publications, not the age of every existing college fact. Publications after that cutoff are not promoted from a board homepage's later notice list.

The college-info page links these fetched original notice pages and their board-hosted attachments:

| Publication | Source | Scope shown on the site |
| --- | --- | --- |
| 19 November 2026 | [Board notice 2033](https://sylhetboard.gov.bd/notices/2033) | HSC 2026 supplementary examination centre list; **not** an HSC 2027 centre/routine announcement |
| 15 November 2026 | [Board notice 2031](https://sylhetboard.gov.bd/notices/2031) | A dated HSC 2026 supplementary form-fill extension notice; no invented current deadline, fee or eligibility |
| 15 November 2026 | [Board notice 2030](https://sylhetboard.gov.bd/notices/2030) | Class XI registration for session 2026–27; not a college-specific admission announcement or HSC 2027 routine |
| 12 November 2026 | [Board notice 2029](https://sylhetboard.gov.bd/notices/2029) | HSC 2026 supplementary examination schedule and special instructions; original PDF read, **not** an HSC 2027 routine |
| 8 November 2026 | [Board notice 2020](https://sylhetboard.gov.bd/notices/2020) | Direction not to charge beyond the board-prescribed fee for that supplementary examination; original PDF read, no invented fee amount or current application window |

All five notices now have separate original-page and attachment links. `attachmentReviewed` is explicitly **false** for 2033/2031/2030 (page title/attachment URL only in this refresh), and **true** only for 2029/2020 (readable original PDF). These levels are pinned and tested; link discovery cannot silently certify an unread attachment. The existing publication ceiling has not been moved forward to match a site's later global sidebar/footer.

These are board publications, **not newly authenticated college Facebook notices**, an automatic live feed or a complete latest-notice list. Students are told to check the original attachment, subsequent corrections and college instructions before acting or paying. The HSC corner link provides a way to check later notices; the website makes no periodic third-party request.

The [18 April 2026 centre document](https://sylhetboard.gov.bd/public/attachment/2026/4/HSC26_Center_with_forwarding.pdf), rows 175–176, additionally supports the institution name and EIIN 129412. Its candidate counts are not presented as current college enrolment, and the 2026 list is not treated as a 2027 allocation.

## Official textbook links and routine verification status

The refresh adds `data/academic-public-sources.json` and the deterministic, exact-URL/cohort/date-checked `scripts/academic-public-sources.cjs`. The **2025–26 NCTB textbook catalogue table** is now readable; five source-listed books are linked from `college-info/#academic-sources` and the matching Bangla, English and ICT pages. The table's **7 May 2026 content update** is distinct from the **19 November 2026 source-review date**. Original HTTP Drive links are retained in provenance and opened using HTTPS with unchanged file IDs. Full books were not downloaded, rehosted, embedded or added to the offline snapshot.

Readable catalogue rows do **not** certify the complete HSC 2027 syllabus. The curriculum/Bangla-notice attachments and complete book contents remain unread. College-site direct requests failed, so indexed old notices were not promoted to current college announcements. The booklet-based class timetable and the news-based proposed HSC 2027 dates are preserved, with dated scope notes explaining that their current/final official status was not established. This is not a claim that no newer notice exists. The older news-specific review date is explicitly labelled rather than deceptively advanced.

See [the subject audit](syllabus-verification.md) and [refresh evidence](public-information-refresh.md). No tracker key/meaning, personal study plan, quiz bank, teacher card, app release, feedback service or backend data is changed.

## Bond/Cyou notice copies stay separate from official evidence

The user requested the comparison sites' **notices**, not their dashboard, timer, search or backup features. `data/college-notice-copies.json` and `scripts/college-notice-copies.cjs` add one deduplicated teaching-suspension copy at `/#college-notice`, with its source ledger at `/college-info/#shared-notices`. The two sites describe **1–8 December 2026**, for **HSC 2026 supplementary** exams, with office work continuing except on government holidays.

The inspected image is dated **30 November 2026**, after this review's **19 November 2026** date. The user explicitly requested publication **without warning boxes/text**. The display therefore uses attributed notice wording, the printed date, image and source links, not a claim of independent college authentication/current applicability. The official-board inventory/cutoff and academic-completeness flags are unchanged. There is no automatic class-reopening claim/countdown. The existing parents' notice/image and its legacy anchor remain intact. Old scholarship/form mentions remain historical; unverified indexed headings and the unofficial domain-renewal appeal are not copied into the new college-notice section.

The comparison image endpoints could not be read; the small unmodified JPEG comes from a pinned `numb-netizen/Temp` source, whose current hostname is **not assumed to be Bond**. Its exact bytes and separate provenance are documented in [notice-copy evidence](college-notice-copies.md). The site makes no automatic external image or source request.

## Teacher evidence and social-profile limits

The teacher page adds dated institutional evidence, separate from the booklet cards and old website archive:

| Document date | Original board PDF | College staff named in that document |
| --- | --- | --- |
| 7 August 2026 | [HSC History II examiners](https://sylhetboard.gov.bd/public/attachment/2026/8/h26_Examiner_Website_305.pdf) | Mahbuba Akter — Lecturer; Md. Robiul Hossain — Assistant Professor |
| 12 August 2026 | [HSC Civics and Good Governance II examiners](https://www.sylhetboard.gov.bd/public/attachment/2026/8/h26_Examiner_Website_270.pdf) | Babul Sheikh — Lecturer; Tanvir Hasib — Lecturer |

The institution is `CHUNARUGHAT GOVT. COLLEGE` in those documents. The wording explicitly ties designations to the publication date, **not a current appointment, promotion or transfer announcement**. Links lead back to the four existing cards. All 14 portraits, booklet contacts and four council records remain. Extra personal emails, examiner codes and conflicting telephone numbers from the PDFs are not copied or silently substituted.

Public Facebook searches found candidate college pages, but self-description/a college-domain listing is not independent official verification; one candidate could not be fetched (403). No college-side confirmation of a teacher profile was established. Consequently no guessed teacher profile, placeholder account, Facebook SDK/embed or new social account connection is published. The empty verified-teacher-social list is an explicit safeguard, not a claim that no such profiles exist.

The supplied campus image, two explicit-click archive-source entries, historical dates/warnings, portals/login-only policy, old contacts, study tools, video and release downloads remain intact. No backend, Sheet, queue, portal account or student data is mutated.

## Regeneration, preview and regression checks

```bash
node scripts/college-notice-copies.cjs
node scripts/college-public-sources.cjs
node scripts/academic-public-sources.cjs
node scripts/web-routes.cjs --generate
node scripts/site-navigation.cjs
node scripts/generate-sitemap.cjs
node scripts/breadcrumbs.cjs
node scripts/college-archive.cjs --check
node scripts/college-notice-copies.cjs --check
node scripts/college-public-sources.cjs --check
node scripts/academic-public-sources.cjs --check
node scripts/web-routes.cjs --check
node scripts/offline-manifest.cjs site
node scripts/web-routes.cjs --build .cache/clean-url-update/public-site
node --test tests/*.test.cjs
python3 -m unittest discover -s tests -p '*_test.py'
```

The offline source snapshot now contains **127 resources** (the earlier 125 plus the notice JPEG and its local CSS); directory aliases, externally linked textbooks/PDFs, remote archive images and the speech MP4 remain outside that manifest. Do not rerun the manifest generator over an already-expanded web upload.

For a flat/native-compatible preview, serve `site/` on port 8765. To preview actual directory indexes, serve the generated ignored output instead, for example:

```bash
python3 -m http.server 8766 --bind 0.0.0.0 \
  --directory .cache/clean-url-update/public-site
# Open /teachers/ or /college-info/#board-updates on that preview.
```

The origin-gated legacy redirect intentionally does not run at a generic local preview origin. The dedicated `tests/web-routes-browser.cjs` creates its own temporary static HTTP server and intercepts the public browser origin to that **local** server. It tests all 33 directories' direct entry/refresh with and without JavaScript, all 34 legacy bookmarks, queries/fragments, assets, tracker continuity, routine keyboard/history, quiz/report links, explicit gallery fixtures, script/storage failure and Android, same-origin Windows Lite/WebView2 and localhost exclusions. Forty default axe + target-size audits cover the notice copy/source ledger, academic/board/teacher source sections, three subject snippets and two routine-status notes at 320/1440 px in both themes. The textbook tabs use exact-URL local fixtures, with no automatic book requests, and reciprocal academic links are exercised with scripts both enabled and disabled. That harness is not a deployed-origin validation or proof that remote source PDFs/images remain available.

Run all 14 `tests/*-browser.cjs` suites listed in `.github/workflows/site-tests.yml` with the existing Playwright/axe dependencies. There are no real portal logins, feedback POSTs, student submissions or external image downloads in these tests. Automated audits do not certify full accessibility, media captions, source freshness or authenticated portal behavior.
