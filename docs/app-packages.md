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

`.github/workflows/app-packages.yml` is **manual/main only**, with a noncancelling
publication concurrency group. It does not build apps, publish native Releases,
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
anonymous manifest check reports whether public registry access really works.

The versioned reference is:

```text
ghcr.io/numb-netizen/web-linked-structure-apps:1.0.0-beta.3
```

This reference is a planned/current-version destination, **not evidence by itself
that upload/public visibility has completed**. The workflow result records the
actual digest, producing source and authenticated/anonymous verification states.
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

## GHCR visibility is a separate owner action

GitHub's personal-account container packages default to **private**. Linking a
public repository grants repository access permissions but does not automatically
make a new package publicly pullable. GitHub exposes the owner-facing visibility
change in package settings, not the documented package REST/GraphQL mutations
available to this publisher. Do not request/store a PAT or automate an account
login to bypass it.

If anonymous verification is false, the owner can review
[the package settings](https://github.com/users/numb-netizen/packages/container/web-linked-structure-apps/settings),
choose **Change visibility → Public**, and confirm the package name. Making a
package public is not reversible to private; review before confirming. Then run
this workflow in **`verify_existing`** mode with the same source/run IDs: it
verifies the existing digest without republishing, retagging or rebuilding.
Until that anonymous check succeeds, describe it as an uploaded/verified package
with **public visibility unverified/pending**, not a completed public download.

Official GitHub documentation source:
[visibility](https://github.com/github/docs/blob/main/content/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility.md),
[container registry](https://github.com/github/docs/blob/main/content/packages/working-with-a-github-packages-registry/working-with-the-container-registry.md).

## One explicitly consented feedback delivery check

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
