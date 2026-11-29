# Feedback: private Apps Script transport and retired WLS worker

## Current form

The website and the fresh published beta.3 Android/Full/Lite apps from source
`5e7d39aad85386b918d95ac781f14df92033160f` send feedback only to the site operator
through the approved Google Apps Script deployment:

`https://script.google.com/macros/s/AKfycbw3tHCOgdv2brR87JVGsVRZuXZJgn1IpvnbTUnnEBWFLz_t72gqwdGFbe3HLa-LOe22/exec`

The client uses `fetch` POST with **`Content-Type: text/plain;charset=utf-8`**, not
`application/json`. The body is still JSON, with exactly these fields:

- `title`: trimmed subject, at most 120 characters.
- `body`: trimmed feedback plus any voluntarily supplied contact block, at most
  500 characters in total, including its labels and line breaks.
- `site`: fixed `WLS`.
- `page`: only `location.pathname`, never the full URL, query or fragment.
- `website`: the hidden, non-focusable honeypot input's value, normally empty.

The separate **name** and **email** inputs are optional: users can leave either
or both blank. The page says users may supply them if they want the site operator
to contact them; providing them does not guarantee a reply. A supplied name is
limited to 80 characters and email to 254, with native email-format validation.
Nonempty values are appended as labeled plain text under `যোগাযোগ (ঐচ্ছিক)` in
`body`, rather than adding unsupported API keys or requiring a backend change.
Blank contact adds no block and keeps the anonymous request unchanged. The
existing **500-character total body budget** includes contact labels and line
breaks; a visible Bengali counter explains it, and overflow is rejected without
truncating or erasing any text. Feedback text itself is still required.

There is no automatic GitHub Issue, account/attachment field, profile read,
tracker/quiz answer collection or telemetry. Only contact explicitly entered in
these optional inputs is included; the form does not read a browser profile,
store a contact draft, or start a request as users type. No recipient address or
literal example address is added to shipped form code or placeholders. Synthetic
contact fixtures are constructed only in isolated test memory, never submitted
to the production deployment.

The page, metadata and success notice say feedback goes only to the site operator.
Do not submit passwords, secrets, someone else's contact data or security
vulnerabilities. The established
same-owner [private vulnerability-report route](https://github.com/numb-netizen/Temp/security/advisories/new)
is retained separately and requires GitHub login. Without JavaScript, the form
stays disabled and explains how to enable it; it does not fall back to a public
Issue or pretend to send privately.

## Response and privacy behavior

- Only a successful HTTP response with JSON `{accepted:true}` confirms acceptance.
- JSON `{error:'rate_limit'}`, including HTTP 200, or HTTP 429 shows exactly
  **“এক ঘণ্টা পরে আবার চেষ্টা করো”** and keeps the text.
- Invalid/non-JSON/empty/unconfirmed responses, server/network failures and the
  15-second timeout do not claim acceptance and do not erase the text.
- A disabled submit button prevents concurrent duplicate requests. Edits made
  while a request is pending, including name/email or whitespace-only edits,
  survive its response. A successful acknowledgement then explicitly says those
  later changes were not sent, so a newly edited contact is not mistaken for a
  delivered contact. Acceptance resets all inputs only when none were changed.
- Credentials are omitted and referrer information is suppressed. Standard CORS
  stays enabled; there is no `no-cors`/opaque-response workaround. Redirects must
  be followed because Apps Script ContentService serves JSON from a Google
  response URL. The plain-text header avoids the JSON-content-type preflight.
- A lost acknowledgement can still mean a message was accepted; manually retrying
  can create a duplicate. There is no exactly-once or delivery-time guarantee.
- Apps Script must be deployed to accept the intended unauthenticated web/native
  callers, parse `e.postData.contents` as JSON, enforce its honeypot/rate limit on
  the server and return readable JSON. Recipient configuration, storage, logging,
  retention and actual delivery are controlled by that deployment's owner, not
  verified by the client. No recipient address is embedded in this repository's
  form or migration instructions.

## Native application boundaries

The Android storage origin, Electron protocol, Windows virtual host, Linux local
port, app identities, profiles and persistent signer remain unchanged. Current
download records now identify the verified fresh beta.3 packages; original
producing source, old bytes and historical signing records remain distinguishable. No migration, data clearing, new signing key or public release is
needed to use the current online form. Old packages retain their original bytes;
they may still contain an old bundled form and should use the current online form
until an appropriate site update/new build is installed.

Windows Lite normal mode allows only a **fetch/XHR** POST to the exact approved
Apps Script URL and the resulting HTTPS GET response route
`https://script.googleusercontent.com/macros/echo`, with nonempty
`user_content_key` and `lib` parameters. Other deployments, hosts, paths, methods,
user-info, non-default ports, fragments and arbitrary extra response parameters
are not newly allowed. Remote scripts, frames, general subresources, downloads,
native messaging and permission grants remain blocked. Smoke mode denies both
Google routes, just as it denies every other external request.

Android and Full/Linux desktop retain their existing normal-mode networking;
their offline/smoke harnesses continue to deny external traffic. The shared
`tests/fixtures/feedback-smoke.js` first attempts an intercepted/offline request,
then mocks acceptance, rate-limit JSON, HTTP errors, network/invalid responses,
duplicate pending requests and edit retention. No real deployment receives it.

## Approved WLS-only retirement

The selected deletion scope is exactly:

- `.github/workflows/feedback-issues.yml` (the workflow, including any timer).
- `scripts/process-feedback.cjs` (the GitHub Issue processor).
- `supabase/functions/study-feedback/index.js` (the WLS-only function source).
- After the new web form is deployed, the live Dabi **`study-feedback`** Edge
  Function only. This stops old bundled forms from using that retired endpoint.

**Keep** the private `study_feedback_queue`, pending and delivered records,
`enqueue_study_feedback`, SQL migration history, RLS/grants, all secrets/project
settings and the separate legacy Temp **`feedback`** function/queue/worker. Do not
read, publish, mark, copy, drain, truncate or delete old feedback as part of this
migration. Other projects and services are outside the approved scope. Removing
an Edge Function is not a database-table/data deletion.

There is no replacement Actions timer, dispatch worker, OIDC identity or Issue
permission. `scripts/check-feedback-service.cjs` is now an **offline static
configuration gate** for manual release preparation, not a live Supabase/CORS or
queue probe. It checks the approved transport and native allowlist without any
production request. Existing protected signing and explicit manual publication
gates remain in place.

## Validation and rollout

1. Run Node/Python regressions, the offline transport gate, the offline manifest
   generator and browser tests with all external requests intercepted.
2. Validate the exact plain-text POST/body and Google redirect with mocked
   browser responses. Cover `{accepted:true}`, HTTP-200 rate limits, failures,
   timeout, honeypot forwarding, anonymous/optional contact, email validation,
   total-length boundaries, duplicate prevention and in-flight contact edits.
3. Merge only after applicable CI succeeds; verify the exact-source Pages deploy.
4. Remove only the approved live `study-feedback` function and list function
   metadata again to confirm the separate Temp function remains. Never query or
   mutate feedback records to test this retirement.
5. Record completed deployment/function-retirement evidence in the change PR.
   No production feedback is submitted by regression tests. Mock/static/native-offline
   success is **not** independent live CORS or actual recipient-delivery proof.

## Separate, explicitly consented live check

**Completed once; the permission is consumed.** [Run 46250190972](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250190972) passed at attempt 1: one anonymous/contact-blank submission, one plain-text POST and browser-readable `{accepted:true}`. The matching unique test marker was independently found in Gmail and only that matching message was read. No recipient address is published. There was no resend, unrelated mail access or mail mutation. Native/mock tests are still separate evidence; this one live delivery does not certify every contact variant/device or future availability.

The maintainer has separately authorized one uniquely marked anonymous production
form submission and an exact-marker Gmail delivery search. This does not turn
regression/native/release gates into production probes. The new manual-main
`live-feedback-check.yml` defaults to **DO_NOT_SEND** and requires the explicit
`SEND_ONE_TEST` confirmation plus a unique `WLS-LIVE-`/16-hex marker. It uses the
unchanged production form and standard CORS; it forwards at most one exact
plain-text five-field POST, leaves contact blank, rejects reruns and never
retries automatically. It has no mailbox credentials or feedback queue access.

A readable browser acknowledgement is recorded independently of received mail.
Only a Gmail message containing the same exact marker can verify recipient
delivery; inspect no unrelated mail and do not send direct mail as a substitute.
Do not publish recipient addresses, arbitrary response bodies or Google redirect
tokens. An uncertain/lost acknowledgement can still have delivered. See
[the manual test and publication guide](app-packages.md#one-explicitly-consented-feedback-delivery-check).
