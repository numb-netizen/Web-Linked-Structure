# Updated Android, Windows and Linux builds — beta.3 candidates

> **Historical build-only phase.** The later maintainer request authorizes fresh
> current-source apps on Releases and GHCR; see [the publication guide](app-packages.md).
> The `748c503` candidates below are not the current optional-contact build and
> must not be republished/relabelled as the new updated apps. Their original
> source, terms and bytes remain preserved. The original scope below records that
> completed earlier phase, not a prohibition on the later approved publication.

The requested update is **build and test all existing platforms**, not a new public release. Version **1.0.0-beta.3** (Android versionCode **3**) packages the current site's college archive/gallery and dated Board references, ICT topic quiz, speech page and native-safe clean-URL logic. Web directory aliases remain Pages-only; native bundles keep the exact flat source pages and local fonts/study tools. Videos/external portals/feedback still need internet.

## Licensing boundary

The completed beta.3 candidates from source **`748c5037fbdaa6e5a6576a9baf5bf774c1e9733c`** precede the [permission-based policy change](licensing-policy.md). Their original supplied licensing terms and exact package bytes remain unchanged. The later source policy is prospective only for authorized rights-controlled material; it does not retroactively relicense these candidates or any published release. A future artifact must be identified by its own `BUILD-INFO.json` source SHA, not only the beta.3 version string. This policy update does not itself publish or replace a native package.

## Five user-facing packages

| Candidate | File | Signing / requirements |
| --- | --- | --- |
| Android 6.0+ | `CHUGC-Study-Portal-1.0.0-beta.3-android-release.apk` | Non-debuggable; reuse the existing protected persistent Android key, never generate a replacement |
| Windows Full x64 | `CHUGC-Study-Portal-1.0.0-beta.3-windows-x64-setup.exe` | Unsigned Windows beta, bundled Chromium/Electron |
| Linux Full x86_64 | `CHUGC-Study-Portal-1.0.0-beta.3-linux-x86_64.AppImage` | AppImage/system library/FUSE requirements remain |
| Windows Lite x64 | `CHUGC-Study-Portal-Lite-1.0.0-beta.3-windows-x64.zip` | Unsigned; .NET Framework 4.8+ and shared WebView2, extract the whole ZIP |
| Linux Lite | `CHUGC-Study-Portal-Lite-1.0.0-beta.3-linux.deb` | Debian/Ubuntu-compatible system; Python/PyGObject/GTK3/WebKitGTK 4.1 dependencies |

The legacy Full pipeline also produces an explicitly debug-signed Android **test/archive candidate**. It is **not** the primary Android deliverable and must never be offered as an update to an installation signed with the persistent release key. Its debug signer is not stable across hosted CI machines.

## Build version versus published downloads

- At the historical build-only phase, native configs were beta.3 while public download records remained beta.2. That separation prevented links to an unpublished candidate.
- The later approved publication is now **fresh beta.3 from `5e7d39aad85386b918d95ac781f14df92033160f`**, not the `748c503` candidates described here. All three new Releases are public; the five user-facing installers also have a digest-pinned GHCR bundle. See [current evidence and hashes](app-packages.md).
- `data/app-downloads.json` and `data/android-signed-release.json` now point to those verified public beta.3 assets; they remain independent of future native version bumps. Historical beta.1/beta.2 releases, original candidate terms and exact source provenance remain intact.
- **No site download URL is advanced merely because a version was bumped or an artifact built.** Native/publication checks and explicit immutable publication must precede any pointer update.

## Automated build/verification flow

1. Run Node, Python and browser regression tests before merging the preparation changes. Do not relax assertions, app URL policies or signing protections to get a green build.
2. Full packaging tests both real desktop packages and builds its explicitly labelled debug Android candidate. A read-only `candidate` job independently prepares SHA-256 sums and exact-source/run provenance and retains `chugc-full-tested-candidate` for 30 days. This is an Actions artifact, not a public GitHub Release.
3. Lite packaging tests the actual extracted Windows ZIP and installed Linux .deb offline, then again after process restart. Its read-only `candidate` job verifies the exact tested archive hashes and contents, measures sizes, and retains checksums, `BUILD-INFO.json`, `TEST-RESULTS.json`, start guide and packages in `chugc-lite-tested-candidate` for 30 days.
4. After the reviewed version preparation reaches main, manually run **Verify and sign Android release** on `main` with **`prepare_signed_draft=false`**. Only the existing protected `android-signing` job can use the existing key. It signs the exact offline-tested non-debuggable payload, checks the pinned certificate and installs/launches the actual signed APK on an emulator. Only five allowlisted public files enter `android-release-signed-public`; no key/password/test-signed APK is uploaded.
5. Use **`prepare_release=false`** for Full/Lite manual builds. Draft creation remains separately gated behind explicit inputs, and no workflow publishes automatically. Record exact successful run IDs and source SHAs in the delivery report; never substitute a stale successful run or a pending build.

Full/Lite `candidate` jobs also run on their ordinary path-triggered build workflows, after their platform tests. A draft downloads that verified candidate rather than rebuilding or mutating it.

## Update and data safety

The Android application ID, signer, intercepted storage origin, desktop app ID, Lite profile locations and `hsc2027:*` tracker keys remain unchanged. VersionCode advances monotonically; the Windows assembly identity stays stable while its product/file version advances. No progress-clearing or migration code is added. These safeguards and fresh packaged-app restart checks establish compatibility; they are not a claim that every old user's device was tested.

**Do not uninstall/clear data to update.** An existing release-signed Android beta.2 installation is compatible with the same signer/application ID and higher versionCode. Older debug APKs use different keys and cannot be updated in-place by the release-signed APK. Full, Lite, browser and historical HSC/Temp installations remain separate; automatic cross-app/device progress transfer is not provided. Preserve older installations/data where needed.

No Windows trusted certificate was supplied; do not claim Authenticode signing or disable SmartScreen. Android signing does not sign Windows/Linux or certify Play Store/Play Protect approval. Backend/student-data/portal-login operations are not part of this app build.
