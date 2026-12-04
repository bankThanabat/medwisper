# Medwisper identity: open items

The identity rename (app ID `com.medwisper.app`, product name `Medwisper`, URL scheme `medwisper`) left these items open on purpose. JSON config files can't hold comments, so this page tracks them.

## Code signing and notarization

The Gizmo Labs signing setup is gone. No signing is configured, so every build is unsigned.

- macOS: `electron-builder.json` sets `mac.identity` to `null` and `mac.notarize` to `false`. To sign, add a Developer ID Application identity and set `notarize` back to `true`. The workflows read `APPLE_CERTIFICATE_BASE64`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_API_KEY_BASE64`, `APPLE_API_KEY_ID`, `APPLE_API_ISSUER` and `APPLE_TEAM_ID`.
- Windows: `win.forceCodeSigning` is `false` and `win.azureSignOptions` is gone, so `scripts/afterPack.js` and `scripts/afterSign.js` skip their signature checks. To sign, add `azureSignOptions` (or `signtoolOptions`) with Medwisper's publisher and set `forceCodeSigning` back to `true`. The workflows read `AZURE_TENANT_ID`, `AZURE_CLIENT_ID` and `AZURE_CLIENT_SECRET`.
- Windows tray: `extraMetadata.windowsTrayIdentity` is `false`, because Windows binds the tray GUID to a signed publisher. Before you turn it back on with a signed build, replace `WINDOWS_PRODUCTION_TRAY_GUID` in `src/helpers/tray.js` with a new GUID. The current one belongs to OpenWhispr's signed builds. Then update `test/helpers/trayPlacement.test.js`.

## Releases and auto-update

- `src/updater.js` reads no update feed until `MEDWISPER_ENABLE_AUTO_UPDATE=1` is set or its default changes. The feed already points at `bankThanabat/medwisper`. Turn it on after the first GitHub release has `latest*.yml` files.
- `.github/workflows/release.yml` runs on a `v*.*.*` tag push or a manual run, and publishes with `--publish always`.
- `.github/workflows/build-and-notarize.yml` runs on pushes to `main` and `develop` and on pull requests. It builds with `--publish never`. Without signing secrets, its signing steps produce unsigned builds.
- The workflows still read OpenWhispr's secrets and variables (`GH_TOKEN`, calendar and connector client IDs, `VITE_AUTH_URL`). Set Medwisper's own or remove them.
- `nix/package.nix`, `flake.nix` and `.github/workflows/update-nix.yml` still package OpenWhispr's release. Update them after the first Medwisper release (new URL, hash and `medwisper.desktop`).

## Contact and packaging metadata

- `package.json` has no author email. Add a real contact address when one exists.
- `linux.maintainer` in `electron-builder.json` is `Medwisper` with no email, because deb and rpm builds need a maintainer. Change it to `Name <email>` when a contact address exists.

## Icons and branding

- `mac.extendInfo.CFBundleIconName` is still `openwhispr`. It must match the icon name in `src/assets/Assets.car`, which `scripts/compile-macos-icon.js` builds from `src/assets/openwhispr.icon`. Rename the icon bundle, the script constant and this value together.
- All icons and logos are still OpenWhispr artwork.

## Cloud and auth (PR C)

- The desktop now sends `protocol=medwisper` to `https://openwhispr.com/auth/desktop-callback`. If that page accepts only the OpenWhispr schemes, OpenWhispr cloud sign-in stops working on desktop.
- The mobile app now uses the `medwisper` scheme for Better Auth callbacks. If the OpenWhispr API trusts only `openwhispr://` origins, OpenWhispr cloud sign-in stops working on mobile.
- The session cookie name in `main.js` (`openwhispr.session_token`) stays, because the OpenWhispr auth server sets it.
- Invitation, shared note and affiliate links from OpenWhispr web pages open `openwhispr://` URLs. Medwisper no longer handles that scheme.

## Mobile

- `owner` (Expo account), `extra.eas.projectId` and `updates.url` are gone from `openwhispr-mobile/app.base.json`, because they belonged to OpenWhispr's EAS project. Run `eas init` with Medwisper's Expo account, then add the new project ID and update URL.
- `ios.appleTeamId` and `submit.production.ios` (`appleTeamId`, `ascAppId`) are gone. Add Medwisper's Apple team and App Store Connect app ID.
- The `@sentry/react-native/expo` plugin is gone, because it pointed at OpenWhispr's Sentry organization. Runtime Sentry still starts only when `EXPO_PUBLIC_SENTRY_DSN` is set. Add the plugin back with Medwisper's organization and project to upload source maps.
- StoreKit product IDs (`com.openwhispr.pro.monthly`, `com.openwhispr.pro.annual` in `Products.storekit` and `config/storekit-products.json`) belong to OpenWhispr's App Store Connect app. Create Medwisper's products before you change them.
- Register `com.medwisper.app`, `com.medwisper.app.keyboard`, `com.medwisper.app.activity` and the App Group `group.com.medwisper.app` (plus the `.dev` variants) in the Apple Developer account. Register the Android package `com.medwisper.app` in Google Play.

## Data that does not move

- The desktop app's user data folder follows the app name: the npm package name `medwisper` on Windows and Linux, and `Medwisper` (set in `main.js`) on macOS. Development and staging use `Medwisper-development` and `Medwisper-staging`. Settings, notes and keys from an OpenWhispr install do not carry over.
- Downloaded models still live in `~/.cache/openwhispr`, which OpenWhispr also uses. The deb after-remove script and the Windows uninstaller delete `~/.cache/openwhispr/models`, so uninstalling Medwisper also removes models that an OpenWhispr install on the same machine uses.
- `scripts/complete-uninstall.sh` (a manual developer tool) still removes OpenWhispr's app, data and permissions, not Medwisper's.
