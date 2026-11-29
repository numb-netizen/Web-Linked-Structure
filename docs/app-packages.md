# Updated app publication and GitHub Packages

## Scope and status

The maintainer requested **new current-source apps on both GitHub Releases and
GitHub Packages (GHCR)**. Only the new version is in scope for the registry;
historical releases, tags, assets, licence terms and pre-policy beta.3 candidates
must not be changed, relabelled or mirrored. Build preparation alone is not
publication. The public download records are advanced only after the new native
Releases have been verified and explicitly published.

The five user-facing installers are:

- Android release APK, non-debuggable, application ID `bd.edu.chugc.studyportal`,
  reusing the existing protected persistent key and a higher versionCode.
- Windows Full x64 installer and Linux Full x86_64 AppImage.
- Windows Lite x64 ZIP and Linux Lite `.deb`, retaining their shared-runtime
  requirements and separate native tests.

Full's extra debug-signed Android archive is **not** one of those five and is not
included in the GHCR bundle. It is never an update to a release-signed install.
Windows Full/Lite remain **unsigned**; the Android key does not sign them.

## Published current-version evidence

All three new prereleases are public, producing source
`5e7d39aad85386b918d95ac781f14df92033160f`:

| Release | ID | Successful producing run |
| --- | ---: | --- |
| [Signed Android beta.3](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v1.0.0-beta.3-android-signed) | 462252624 | [46250300144](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250300144) |
| [Full beta.3](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-v1.0.0-beta.3) | 462250865 | [46250295423](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250295423) |
| [Lite beta.3](https://github.com/numb-netizen/Web-Linked-Structure/releases/tag/study-portal-lite-v1.0.0-beta.3) | 462250433 | [46250297680](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250297680) |

[Publication run 46251159854](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46251159854)
succeeded at that source, attempt 1. It downloaded/rehashed the actual public
Release files, repeated signer/Lite checks, uploaded the five-installer bundle,
then pulled by digest with authentication and rehashed **all restored files**.
Its original `anonymousPullVerified:true` field was **manifest-only evidence**,
not anonymous blob-download proof. The GitHub package page also reports Public.
A separate credential-free actual-file verification is tracked below; do not
infer it from either authenticated readback or the original field name.

Immutable download reference:

```text
ghcr.io/numb-netizen/web-linked-structure-apps@sha256:16165c8b650c02ccc53494283358fdbc0f630dd7c35a3c5d4c0349bba122e289
```

[data/app-packages.json](../data/app-packages.json) records the digest, original
source/run/release IDs and exact sizes/SHA-256 of **five** installers. The Full
release's additional debug APK is intentionally excluded. The five historical
Releases/29 assets and all original tag targets were compared after publication
and remain unchanged. No historical installer was mirrored or relicensed.

## Native build and publication gates

1. Review/merge source only after local tests and exact-head website CI pass.
   Keep app identities, profiles, tracker keys, narrow request policies and the
   source's mixed licensing notices. Never generate/replace a signing key.
2. On reviewed `main`, run `app-release.yml` and `desktop-lite.yml` with
   `prepare_release=true`, and `android-signing.yml` with
   `prepare_signed_draft=true`. Each prepares a **new draft**, never publishes or
   overwrites old assets. Avoid a second native build for the same reviewed
   source when a suitable verified candidate is already available.
3. Review the exact source, completed successful native jobs, real package smoke
   tests, Android protected signer/payload/install tests, checksums, public asset
   digests and release notes. Android signed output has exactly five public files.
   Do not substitute a historical candidate, green run from another source or
   a pending/skipped required test.
4. Explicitly publish each reviewed immutable draft by its complete version tag.
   Only then update `data/app-downloads.json`,
   `data/android-signed-release.json`, the download page and current-release docs.
   Historical notes, tags and bytes remain intact.

## GHCR: a download-only OCI bundle

`.github/workflows/app-packages.yml` publication is **manual/main only**, with a
noncancelling publication concurrency group. Its separate credential-free
`public-download` verification job may run on a reviewed working branch, with
`contents: read` only; that path never stages native releases, logs into GHCR,
gets a package token or uploads/retags anything. It does not build apps, publish native Releases,
consume signing secrets or run production feedback tests. Default mode
`verify_existing` never creates anything; `publish` also requires the explicit
`confirm_publish=true` input.

Supply the exact reviewed source SHA and the three successful producing run IDs.
The read-only job checks:

- Exact-source successful main website CI and every required native job.
- The same source/version across all three Releases, their actual tag targets,
  complete public asset allowlists, GitHub-reported sizes/SHA-256 and original
  checksum files. Drafts and retargeted/missing/extra assets are rejected.
- The APK's non-debuggable identity, pinned persistent signer, public certificate,
  tested payload and release provenance using the public verification tools.
- The exact source snapshot/notices in both Lite packages and both native
  first-launch/restart reports. New publication rejects changed packaged inputs
  since the source. Verification-only mode instead compares preserved bytes to
  an isolated archive of their exact producing source, so later download-page
  updates do not prevent a visibility recheck. No branch is switched or created.
  A publishing-tool/docs-only commit does not force another app build.

Only the verified public five-installer bundle passes to a second job with
`packages: write`. It uses a short-lived repository workflow token through stdin,
not a PAT, stored outside the checkout and removed on completion. ORAS 1.4.0's
binary is SHA-256 pinned. An existing tag, denied/ambiguous registry response or
network error refuses publication; nothing is overwritten. There is no mutable
`latest` tag. After upload, the job validates every manifest layer, **pulls by
immutable registry digest and rehashes every restored file**. Its separate
anonymous check fetches the manifest into an isolated empty registry config,
verifies its raw digest, downloads **actual blobs** into a fresh directory, checks
the exact safe filename allowlist and rehashes every file. Manifest success alone
sets only `anonymousManifestAccessVerified`; `anonymousDigestPinnedPullVerified`
(and the corrected `anonymousPullVerified` alias) require a complete matching
actual-file download.

The versioned reference is:

```text
ghcr.io/numb-netizen/web-linked-structure-apps:1.0.0-beta.3
```

This version was actually uploaded by the linked publication run; the digest
above is its immutable result, not a planned destination. Public page/manifest
access and authenticated readback have separate evidence from anonymous installer
bytes. No visibility mutation was needed or performed by this agent.
Ordinary users should use the [download page](https://chugc.cc.cd/android-app/).
A GHCR client can download the complete five-installer bundle with:

```sh
oras pull ghcr.io/numb-netizen/web-linked-structure-apps:1.0.0-beta.3
sha256sum -c SHA256SUMS.txt
```

Prefer the result's `@sha256:...` immutable reference for a pinned download. This
is **not a runnable Docker image**: do not `docker run` it. Extract/install only
the package appropriate for the device; read `README.txt` and
`LITE-START-HERE.txt`. All five installers download together; Releases remains
the simpler per-device download. `PACKAGE-INFO.json` preserves original release
IDs/URLs, source/run provenance and public asset hashes. Source-specific licence,
third-party and preserved AGPL notices accompany the files without retroactively
relicensing older releases.

## Independent anonymous installer download

Run this workflow in `verify_existing` mode from the reviewed working branch to
execute **only** `public-download`; the main-only staging/login/publishing jobs
are skipped. Supply the original source and native run IDs from the table above.
`verify-public` reads the committed immutable publication record, not an arbitrary
registry URL. It supplies ORAS with an empty auth config and isolated HOME, a
minimal environment without GH_TOKEN/GITHUB_TOKEN/PACKAGE_TOKEN, and never logs
in. It validates the raw manifest digest and safe names **before** pulling, then
verifies every restored file, original source/releases and all five installer
hashes against the independent committed record. Missing/corrupt bytes, denied
blobs or a public manifest alone cannot pass. Only sanitized JSON evidence is
retained, not credentials, downloaded installers or user profiles.

**Completed:** [independent run 46252429865](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46252429865),
attempt 1, ran the `public-download` job successfully from reviewed tooling source
`eaf84de45bb233efbbbf68dcb39f14d8ec10b70a`. Main-only `verify` and `publish` jobs
were skipped. The isolated anonymous client fetched the pinned raw manifest and
**all actual blobs**, then rehashed every restored file; all five installer
sizes/SHA-256 exactly matched the committed Release-derived record. Both
`anonymousManifestAccessVerified` and `anonymousDigestPinnedPullVerified` are now
true in [the public record](../data/app-packages.json). There was no registry
login, write, retag, native rebuild, visibility change or feedback/mail access.

Local isolated fixtures separately cover public-manifest/denied-blob,
corrupt/missing bytes, wrong manifest digest, empty credentials and a successful
full download. They test the verifier, not public network availability; the
linked independent run supplies the actual anonymous-download evidence.

## If GHCR visibility needs an owner action

New personal-account container packages can default to **private**. Linking a
public repository is not by itself public-download proof. This beta.3 package's
public page and anonymous manifest access were independently observed; do not
ask the owner to change visibility unless a new failed check actually needs it. GitHub exposes the owner-facing visibility
change in package settings, not the documented package REST/GraphQL mutations
available to this publisher. Do not request/store a PAT or automate an account
login to bypass it.

If anonymous verification is false, the owner can review
[the package settings](https://github.com/users/numb-netizen/packages/container/web-linked-structure-apps/settings),
choose **Change visibility → Public**, and confirm the package name. Making a
package public is not reversible to private; review before confirming. Then run
this workflow in **`verify_existing`** mode with the same source/run IDs: it
verifies the existing digest without republishing, retagging or rebuilding.
Until anonymous **actual-file** verification succeeds, distinguish any observed
public page/manifest from unverified public blob downloads. An authenticated
full pull does not fill that evidence gap.

Official GitHub documentation source:
[visibility](https://github.com/github/docs/blob/main/content/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility.md),
[container registry](https://github.com/github/docs/blob/main/content/packages/working-with-a-github-packages-registry/working-with-the-container-registry.md).

## One explicitly consented feedback delivery check

**Completed; do not repeat.** [Run 46250190972](https://github.com/numb-netizen/Web-Linked-Structure/actions/runs/46250190972)
succeeded at attempt 1 with one contact-blank form submission, one plain-text POST
and readable `{accepted:true}`. The exact marker's Gmail message was separately
verified privately. No direct email substitute, unrelated message access or mail
mutation was used. Recipient address, mailbox ID and redirect tokens are not
published. This proves that one delivery, not every client/contact variant or
future availability.


Ordinary regressions, native smoke tests and release transport checks remain
**offline/mocked**; a green result does not prove recipient delivery.
`live-feedback-check.yml` is a separate, read-only, manual-main check, defaulting
to **DO_NOT_SEND**. Only explicit operator consent allows `SEND_ONE_TEST` and a
unique `WLS-LIVE-` plus 16-hex test ID. It uses the unchanged production form,
checks the loaded script's source hash, leaves optional contact blank, then
forwards at most **one exact five-field plain-text POST** through ordinary CORS.
It rejects run attempts after the first, blocks other POSTs/hosts, never retries,
and never receives Gmail credentials. Sanitized results omit Google redirect
tokens, arbitrary response bodies and recipient addresses.

Browser `{accepted:true}` acknowledgement and a Gmail message containing the
**same exact marker** are separate pieces of evidence. With the user's Gmail
permission, search only that marker and inspect only a matching test message.
Do not send a direct email, broaden to unrelated messages, mutate mail labels,
read old feedback queues or repeat a failed/uncertain POST. A lost response may
still have delivered; a fresh submission needs a fresh explicit decision.
