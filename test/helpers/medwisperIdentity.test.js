const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { getDesktopProtocol } = require("../../src/helpers/desktopProtocol");
const { validateCallbackDeepLink } = require("../../src/helpers/oauthDeepLinkGuard");
const { homeCachePath } = require("../../src/helpers/homeCache");

test("the installers, desktop app and mobile keyboard use the same Medwisper identity", () => {
  const desktop = require("../../electron-builder.json");
  const pkg = require("../../package.json");
  const mobile = require("../../openwhispr-mobile/app.base.json").expo;
  assert.equal(pkg.name, "medwisper");
  assert.equal(pkg.productName, "Medwisper");
  assert.equal(desktop.productName, pkg.productName);
  assert.equal(desktop.appId, "com.medwisper.app");
  assert.equal(mobile.name, pkg.productName);
  assert.equal(mobile.android.package, desktop.appId);
  assert.equal(mobile.ios.bundleIdentifier, desktop.appId);
  assert.deepEqual(desktop.protocols.schemes, [getDesktopProtocol({})]);
  assert.equal(mobile.scheme, getDesktopProtocol({}));
  const extensions = mobile.extra.eas.build.experimental.ios.appExtensions;
  assert.ok(
    extensions.some(({ bundleIdentifier }) => bundleIdentifier === desktop.appId + ".keyboard")
  );
  const icon = desktop.mac.extendInfo.CFBundleIconName;
  assert.ok(fs.existsSync(path.join(__dirname, "../../src/assets", icon + ".icon", "icon.json")));
});

test("desktop callbacks use the scheme registered for each build", () => {
  assert.equal(getDesktopProtocol({}), "medwisper");
  assert.equal(getDesktopProtocol({ OPENWHISPR_CHANNEL: "development" }), "medwisper-dev");
  assert.equal(getDesktopProtocol({ OPENWHISPR_CHANNEL: "staging" }), "medwisper-staging");
  assert.equal(getDesktopProtocol({ OPENWHISPR_PROTOCOL: "Clinic-Test" }), "clinic-test");
  assert.equal(getDesktopProtocol({ OPENWHISPR_PROTOCOL: "invalid:" }), "medwisper");
  assert.equal(validateCallbackDeepLink("openwhispr://verified").reason, "wrong_protocol");
  assert.equal(validateCallbackDeepLink("medwisper://verified").kind, "noop");
});

test("the default model and local search caches belong to Medwisper", () => {
  const home = path.resolve("example-home");
  for (const dir of ["whisper-models", "embedding-models", "qdrant-data", "yt-dlp"]) {
    assert.equal(homeCachePath(home, dir), path.join(home, ".cache", "medwisper", dir));
  }
});

test("setup and menus name the app while optional sign-in names the account provider", () => {
  const root = path.join(__dirname, "../../src/locales");
  for (const locale of fs.readdirSync(root, { withFileTypes: true })) {
    if (!locale.isDirectory()) continue;
    const copy = require(path.join(root, locale.name, "translation.json"));
    assert.equal(copy.menu.appLabel, "Medwisper", locale.name);
    assert.equal(copy.window.controlPanelTitle, "Medwisper", locale.name);
    assert.match(copy.onboarding.rehaul.permissions.title, /Medwisper/, locale.name);
    assert.match(copy.auth.welcomeTitle, /Medwisper/, locale.name);
    assert.match(copy.auth.welcomeSubtitle, /OpenWhispr/, locale.name);
  }
});
