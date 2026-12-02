# Bond/Cyou notice copies — provenance and limits

## Request and date handling

The user asked for **Bond and Cyou's notices only**, not their dashboard, search, timer, backup or other feature code. The source-copy review date used for this change is **19 November 2026**. A date printed by a third party, source commit timestamps or a live site's footer is not the current review date.

Both comparison pages describe the same teaching-suspension notice. The retrieved scan is dated **30 November 2026**, which is **after this review date**. In a follow-up the user explicitly requested **publication without warning boxes or warning text**. The public copy honors that display preference: it presents attributed notice text, the date printed in the image, the local image and separate text/image source links. It does not claim that independent college authentication or current applicability was established. Neither `officialPublicationVerified` nor `currentApplicabilityVerified` is true. No official-source publication cutoff or other academic verification flag is advanced to make this notice appear verified. The review date is provenance, not substituted for the printed document date.

This note documents only the new notice-copy review. It is not a new verification of older academic/board-source dates or every source previously linked by this project.

## Exact sources and readable substance

Comparison pages:

- <https://chugc.bond/#college-notice>
- <https://chugc.cyou/notices/#college-notice>

The Cyou source link itself points to Bond, not a separately authenticated college publication. The two pages are **not independent official confirmations** and are deduplicated into one home entry.

The copied document states:

- The examination is **HSC 2026 supplementary**, not HSC 2027.
- Teaching and class activities are to remain suspended **1–8 December 2026, inclusive**.
- Office activities are to continue as usual **except on government holidays**.
- The document is dated **30 November 2026**.

The handwritten notice number is not confidently transcribed. Although the comparison pages provide a number in their text, that is not substituted for a verified reading of the handwritten scan. `referenceNumber` remains `null`; students can inspect the unmodified full image. The college letterhead, seal and signature visible in the scan are not independently authenticated, nor used to certify a current staff appointment. Printed contact details are not separately transcribed into the website or any contact database.

There is **no automatic countdown, present-effect determination or class-reopening assertion**. A date elapsing does not establish a new college instruction. Students are directed to confirm changes and current class/exam decisions with the college office.

## Image identity — separate from comparison-site identity

Both comparison image endpoints failed to return a readable image through the page reader:

- <https://chugc.bond/assets/class-suspended-notice-2026.jpg>
- <https://chugc.cyou/assets/photos/class-suspended-notice-2026.jpg>

A small alternative was obtained read-only from the user's other public repository, **without executing or importing its source code**:

| Identity | Value |
| --- | --- |
| Repository | `numb-netizen/Temp` |
| Pinned commit | `9c51b787dd3c7ebbc70f81a347cde1db6cdf3dad` |
| Source path | `site/assets/class-closure-notice-2026-12.jpg` |
| Pinned source | <https://github.com/numb-netizen/Temp/blob/9c51b787dd3c7ebbc70f81a347cde1db6cdf3dad/site/assets/class-closure-notice-2026-12.jpg> |
| Git blob SHA-1 | `b6b0f84009fd0f2c3d706d81899a12d01fbf3ed2` |
| SHA-256 | `2a0b2b40ff4977c76d36bfdd6d16eebf37e4c80ad53020a32e4147cb1172a6ad` |
| Dimensions | 998 × 1422 |
| Bytes | 80,676 |
| Local destination | `site/assets/class-closure-notice-2026-12.jpg` |

The pinned JPEG was **visually read**, including the date, exam year, class-suspension period and office exception. Its bytes are unmodified. The source repository's pinned homepage/CNAME identify `hsc2027.de5.net`, so the repository is **not silently identified as the current Bond website**. The scan's subject/date/range agree with the comparison-page descriptions; byte-for-byte identity with their inaccessible image endpoints is **not established**. The source ledger names the actual pinned image input separately from the comparison-page text links; it does not assert that their inaccessible image endpoints supplied the local bytes. Additional newspaper-based eligibility/examination-date claims on the source repository's homepage are not imported.

College documents remain the property of their respective rights holders. Public availability and user-directed inclusion establish neither an open-content licence nor college endorsement. The root permission-based policy does not grant exclusive ownership of this scan, facts or any inherited third-party work. The general third-party notice is retained and links this provenance note; no upstream licence text is replaced.

## Other notices and deduplication

| Comparison-site entry | Treatment here |
| --- | --- |
| Parents' meeting, 17 November 2026, notice 2026/65; meetings 29/30 November | Already present. Original markup, image, two dated rows, old `#parents-meeting` anchor and runtime are preserved; linked from the new copy rather than overwritten. |
| Scholarship-fraud warning / scholarship-form mention / archived college material | Already represented by the dated archive. Kept historical, not republished as a currently open form/new college notice. |
| Cyou's 2 March 2026 HSC and honours fourth-year form/admission headings | Not copied to the new public notice section; details and present applicability were not verified. No invented deadline, fee, eligibility or active application. |
| Cyou's domain-renewal appeal | Not copied into the college-notice section. It is an unofficial appeal, not an authenticated college publication; BTCL status, expiration and availability claims are not adopted as verified facts. |
| Cyou/Bond site-feature publication notes | Not copied as updates made to this website. |
| Newspaper result counts, pass percentages, proposed examination dates | Not copied as verified college notices or student results. |

Neither comparison site/repository nor any connected app is modified.

## Implementation and preservation

- `data/college-notice-copies.json` and `scripts/college-notice-copies.cjs` pin source URLs, document/review dates, examination scope, image identity and false verification flags; the generator escapes text and rejects unreviewed paths/fields/source substitutions.
- The complete HTML copy appears at `/#college-notice`, before the existing parents' notice, with **no warning banner/text** as requested. Hero/routine-context links point to it; `college-info/#shared-notices` gives the actual text/image source links and links back. No college timetable, personal study-plan table or proposed HSC 2027 schedule is replaced.
- The homepage uses only the new local `assets/college-notice.css` and JPEG. No new script, runtime dependency, embed, third-party automatic request, browser storage or feedback API field is added.
- Both resources are in the **flat native-compatible manifest**: **127 files**, up from 125. The 33 clean-web directory aliases remain web-only. Native binaries, app download/release records, signatures, tracker keys/meaning, quiz banks, supplied campus photograph and old notice asset are unchanged.
- Pages checks the notice generator before manifest generation/alias expansion/upload. Existing official-board and academic-source checks still run independently.
- Feedback, mailbox access, queues, SQL and backends are outside scope. No live feedback test is repeated and no student/account information is collected.

## Regeneration and tests

```bash
node scripts/college-notice-copies.cjs
node scripts/license-policy.cjs
node scripts/college-notice-copies.cjs --check
node scripts/site-shell.cjs --check
node scripts/site-navigation.cjs --check
node scripts/college-public-sources.cjs --check
node scripts/academic-public-sources.cjs --check
node scripts/web-routes.cjs --check
node scripts/offline-manifest.cjs site
node --test tests/*.test.cjs
python3 -m unittest discover -s tests -p '*_test.py'
```

`tests/college-notice-copies.test.cjs` covers pinned dates/URLs/image bytes, scope and privacy rejection, safe text escaping, no-JS markup, single-copy deduplication, office exception, unchanged parents' hooks, offline resources and the pre-upload gate. The existing clean-route tests cover the source-ledger alias and static reciprocal navigation.

`tests/college-notice-browser.cjs` is included in the existing website browser-test job. It uses local pages/assets and exact-URL **fixtures**, not real remote source validation: keyboard navigation, isolated source/full-image tabs, unchanged progress, JavaScript/storage/script/image failures, unchanged attributed text at before/during/after-period clocks, no warning boxes, both themes, 320/1440-pixel layouts and enlarged text spacing. It does not purport to test full browser offline caching; the native-compatible local resource inventory and existing native disk/update policy tests provide separate evidence. Automated axe checks are not complete accessibility certification or authentication of source documents.

Run all **14 browser suites** from `.github/workflows/site-tests.yml` against the existing local flat preview, with the installed Playwright/axe dependencies. The clean-route suite uses its own locally intercepted public-origin server and performs **40** source/status audits including the new notice and ledger. See the [routing/source guide](clean-urls-and-public-sources.md#regeneration-preview-and-regression-checks). Validation and deployment status must be reported from the runs actually completed for this change, not inherited from the earlier source-link refresh.

## Completed local validation for the requested publication

- **313/313 Node tests** and **27/27 Python tests** passed on the final, warning-free notice display.
- **All 14 browser suites** passed, including the notice suite (**8** whole-page default axe + target-size audits), the expanded clean-route suite (**40** audits) and the broad accessibility suite (**164** audits). The broad suite reports inconclusive contrast/link/caption nodes requiring contextual/manual review; automated success is not certification.
- The official Actions workflow parser accepted **12 workflows, zero errors** using the existing Node 22 JSON-import compatibility loader and unmodified schema. No workflow rule was bypassed.
- Generated notice, archive, academic/board-source, licence, shell, navigation, sitemap, breadcrumb and clean-route checks passed. The two existing routine tables, exact prior parents-notice markup and **20 protected source/data/media/backend/licence hashes** were unchanged.
- The **127-file / 5,450,801-byte** flat manifest matches actual local bytes. The 33 clean-web directory aliases remain separate. All source-tab browser tests used exact local fixtures; no real feedback, mailbox, portal-login or student-data request was made.

These results describe local validation, separately from GitHub CI/deployment and the source document's provenance. Publication status must be established from the exact PR and deployment records, not inferred from the tests.
