const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const { readSource } = require("./harness/sourceText");

const main = readSource("main.js");
const start = main.indexOf("function registerMedwisperProtocol() {");
assert.notEqual(start, -1);
const source = main.slice(start, main.indexOf("\n}\n", start) + 2);

function register(platform, alreadyDefault, appArgs = []) {
  const writes = [];
  const restored = [];
  const result = vm.runInNewContext(`(${source})()`, {
    OAUTH_PROTOCOL: "medwisper",
    process: { platform, execPath: "/app/Medwisper" },
    app: {
      isDefaultProtocolClient(protocol) {
        assert.equal(platform, "darwin");
        assert.equal(protocol, "medwisper");
        return alreadyDefault;
      },
      setAsDefaultProtocolClient(...args) {
        assert.ok(!alreadyDefault, "must not repeat an existing macOS registration");
        writes.push(args);
        return true;
      },
    },
    getDefaultHtmlHandler: () => "browser.desktop",
    getProtocolAppArgs: () => appArgs,
    restoreHtmlHandlerIfChanged: (handler) => restored.push(handler),
  });
  return { result, writes, restored };
}

test("macOS startup does not repeat an existing protocol registration", () => {
  assert.deepEqual(register("darwin", true), { result: true, writes: [], restored: [] });
});

test("macOS still registers the sign-in protocol when it is not the default", () => {
  assert.deepEqual(register("darwin", false).writes, [["medwisper"]]);
});

test("Windows keeps the executable and script arguments for development registration", () => {
  assert.deepEqual(register("win32", false, ["/app/main.js"]).writes, [
    ["medwisper", "/app/Medwisper", ["/app/main.js"]],
  ]);
});

test("Linux keeps its HTML handler restoration after protocol registration", () => {
  assert.deepEqual(register("linux", false), {
    result: true,
    writes: [["medwisper"]],
    restored: ["browser.desktop"],
  });
});
