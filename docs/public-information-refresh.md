# Verified public-information refresh

## Scope and date boundary

Source-review date and publication ceiling: **19 November 2026**. Target students: **2025–26 admission session / HSC 2027**. This refresh adds newly inspected source links and makes verification limits visible; it does not assert that old publications were newly issued on the review date.

Only official NCTB, Sylhet Education Board and college entry points inform the academic/college claims. Search results were used for discovery, not as authenticated notice contents. Shared portal footers, mixed latest-notice sidebars and result snippets may show dates after the review ceiling; those are not promoted into the publication inventory or used to move the review date forward. HSC 2026 supplementary, SSC 2027 and 2026–27 admission-session documents are not HSC 2027 instructions.

## Evidence inspected and what it establishes

### NCTB textbooks

Source: [2025–26 higher-secondary textbook catalogue](https://nctb.gov.bd/pages/static-pages/6922e145933eb65569e2b37b). The substantive table is readable and lists:

1. সাহিত্যপাঠ
2. সহপাঠ
3. English for Today
4. তথ্য ও যোগাযোগ প্রযুক্তি — Bangla version
5. তথ্য ও যোগাযোগ প্রযুক্তি — English version

The page labels the **content update** as **7 May 2026**, distinct from the review date and the site's global footer. [`data/academic-public-sources.json`](../data/academic-public-sources.json) preserves each table-linked URL/file ID. Four table links use HTTP; the public links use HTTPS with the same host, path, file ID and query. The original `listedUrl` remains recorded. The alternate/mirror column is not asserted to be a separate edition or a fully checked second copy.

The linked Drive views exposed large-file/virus-scan warnings and file identity, not readable complete textbook contents. No warning was bypassed, and no large books were downloaded, rehosted or inserted into Git/the offline snapshot. A valid catalogue entry is **not** a chapter, code, paper-mapping or complete examination-syllabus audit.

Still unread at content/attachment level:

- [Higher-secondary curriculum](https://nctb.gov.bd/pages/files/6922dbc6933eb65569e0c702)
- [Bangla first-paper notice applicable from 2025–26](https://nctb.gov.bd/pages/notices/695b9e5235ce18e1c05af63d)
- [Syllabus/assessment entry page](https://nctb.gov.bd/pages/static-pages/6922dff5933eb65569e24d31)

Their accessible reader output did not expose the needed complete documents. The [syllabus audit](syllabus-verification.md) remains incomplete for **every** subject; no legacy progress key or meaning is reassigned.

### Additional board notices, within the unchanged cutoff

| Original publication | Primary page and attachment | Read and safely summarized |
| --- | --- | --- |
| 12 November 2026 | [Notice 2029](https://sylhetboard.gov.bd/notices/2029) · [schedule PDF](https://sylhetboard.gov.bd/public/attachment/2026/11/CamScanner%2011-12-2026%2014.46.pdf) | Original page and readable PDF: explicitly the **HSC 2026 supplementary** examination schedule and special instructions. It is not HSC 2027 or a college daily-class schedule; the board can revise it. Exact dates/subject codes are not republished as new 2027 instructions. |
| 8 November 2026 | [Notice 2020](https://sylhetboard.gov.bd/notices/2020) · [fee-direction PDF](https://sylhetboard.gov.bd/public/attachment/2026/11/Notice11.pdf) | Original page and readable PDF: institutions must not collect beyond the board-prescribed form-fill fee for **that supplementary examination**. No new fee amount, application deadline, universal eligibility or currently open application is inferred. |

Existing [2033](https://sylhetboard.gov.bd/notices/2033), [2031](https://sylhetboard.gov.bd/notices/2031) and [2030](https://sylhetboard.gov.bd/notices/2030) retain their publication dates and cohort labels. Their original pages expose attachment links; these three PDF contents were **not** newly verified here. The separate `attachmentReviewed` flags and visible card notes prevent equating a link check with a full-document review. All five original pages and all five exact attachment URLs are pinned in the validator; this is not an unrestricted board-host scraper.

No student result list, personal contact, examiner code or institutional-login information is copied from linked PDFs. The four existing teacher-evidence references, 14 booklet teacher cards, four council records, gallery, EIIN attribution and campus image are unchanged.

### College and routine limits

Direct reads of `https://chugc.edu.bd/`, `https://www.chugc.edu.bd/` and [the notice entry point](https://chugc.edu.bd/?page_id=17) failed. Indexed older notices establish neither current publication nor an active deadline. No third-party college's timetable, unofficial mirror or self-described social profile replaces college evidence.

The existing class timetable remains a transcription of the supplied college booklet, page 46. A visible note now says its **present applicability was not established**; the table, duplicated subjects as printed and source image are retained. Personal study plans remain suggestions, not official class schedules.

The HSC 2027 page remains news-based and explicitly proposed. A new source-status note distinguishes this from a final official routine; the prior **10 November** news-source review is not deceptively advanced. The review did not establish a final HSC 2027 announcement; it does not claim that none exists elsewhere or that all historic board pages have been exhaustively searched.

## Implementation and safeguards

- `scripts/academic-public-sources.cjs` deterministically renders the central evidence section, three subject snippets, home discovery link and two routine-status notes. Exact source URLs, cohort, inventory, content date and review date are checked; all unverified-completion/currentness flags must remain false without deliberate new evidence review.
- `scripts/college-public-sources.cjs` deliberately extends the manually reviewed notice inventory to five, with pinned dates, original attachment URLs and review depth. The date validator also rejects calendar-rollover dates, not just later publications. Existing privacy/official-host/teacher-reference guards remain.
- Pages checks both source generators **before** manifest generation and upload. No new live feed, third-party script, automatic book/image request, account, form submission or browser storage is introduced.
- Clean URLs and legacy flat HTML both remain complete. The manifest stays at **125 flat resources**; only generated web output gets the 33 directory aliases. Offline/native packages are not rebuilt or republished for this information refresh. Their existing refresh capability can fetch the updated flat snapshot without a new installer; external textbooks still need a browser/network.
- Feedback form/transport, optional-contact wording, queues, SQL, mailboxes, signing, release records and existing downloadable packages are outside this refresh and unchanged. No further live feedback submission or mail access is authorized/performed.

## Validation

The executable tests cover exact URL/file-ID provenance, date/cohort boundaries, attachment-review depth, privacy, escaping, no-JS source visibility, deterministic regeneration, reciprocal subject/evidence links, routine caveats, offline resource scope and the pre-upload gate. Existing progress/quiz/routine/native-compatible routing regressions remain required.

Local validation of this refresh:

- **304/304 Node tests** and **27/27 Python tests** passed.
- **All 13 browser suites** passed. The updated clean-URL suite includes **32** default axe + target-size audits of the source/status pages, reciprocal academic links with JavaScript on/off, isolated exact-URL textbook-tab fixtures, and the existing 33 clean routes/34 legacy bookmarks and native-origin exclusions.
- The separate broad accessibility suite completed **164 audits**. Inconclusive contrast/link/caption findings still require contextual/manual review; automated success is not accessibility certification.
- The official workflow parser accepted **12 workflows with zero errors**. Generated source, shell, navigation, licence, sitemap, breadcrumb, route and release-record consistency checks passed.
- The **125-file, 5,363,137-byte** native-compatible manifest has valid sizes/hashes and excludes the 33 web-only directory aliases and all externally linked books/PDFs. Both existing routine tables are byte-identical to the pre-refresh tables. Fifteen protected app-record/study-plan/quiz/campus/feedback/backend/legacy-licence hashes were unchanged.

Run the commands in [the source/routing guide](clean-urls-and-public-sources.md#regeneration-preview-and-regression-checks). Browser checks use local static fixtures only: no real portal login, book download, feedback submission or student-data request. Automated accessibility checks are evidence of the checks run, not a certification or proof of external-source uptime.
