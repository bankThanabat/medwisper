const test = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");
const path = require("node:path");

async function loadStore(t, getNoteRecordingConfig) {
  const previousWindow = globalThis.window;
  globalThis.window = { electronAPI: { getNoteRecordingConfig } };
  t.after(() => {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  });
  const { build } = await import("vite");
  const buildResult = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      ssr: path.join(__dirname, "../../src/stores/streamingProvidersStore.ts"),
      write: false,
      rolldownOptions: { output: { format: "cjs" } },
    },
  });
  const chunk = buildResult.output.find((entry) => entry.type === "chunk");
  assert.ok(chunk, "the store must compile to an SSR chunk");
  const compiledModule = new Module(chunk.fileName);
  compiledModule.filename = path.join(__dirname, chunk.fileName);
  compiledModule.paths = Module._nodeModulePaths(path.join(__dirname, "../.."));
  compiledModule._compile(chunk.code, compiledModule.filename);
  return compiledModule.exports;
}

test("local setup does not request hosted note recording settings", async (t) => {
  const getConfig = t.mock.fn(async () => ({ success: true, providers: [] }));
  const { fetchProviders } = await loadStore(t, getConfig);
  assert.equal(await fetchProviders(false), null);
  assert.equal(getConfig.mock.callCount(), 0);
});

test("note recording config failures retain their structured policy metadata", async (t) => {
  t.mock.method(console, "warn", () => {});
  const failure = {
    success: false,
    error: "Blocked by workspace policy",
    code: "POLICY_RESTRICTED",
    status: 403,
  };
  const { fetchProviders, useStreamingProvidersStore } = await loadStore(t, async () => failure);
  const existingProviders = [{ id: "openai", name: "OpenAI", models: [] }];
  useStreamingProvidersStore.setState({ providers: existingProviders });

  const result = await fetchProviders(true);

  assert.deepEqual(result, failure);
  assert.deepEqual(useStreamingProvidersStore.getState().providers, existingProviders);
});

test("note recording config normalizes managed gemini provider with top-level model field", async (t) => {
  const previousWindow = globalThis.window;
  globalThis.window = {
    electronAPI: {
      getNoteRecordingConfig: async () => ({
        success: true,
        providers: [{ id: "gemini", name: "Gemini", model: "gemini-3.5-transcribe-live" }],
      }),
    },
  };
  t.after(() => {
    globalThis.window = previousWindow;
  });

  const { build } = await import("vite");
  const buildResult = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      ssr: path.join(__dirname, "../../src/stores/streamingProvidersStore.ts"),
      write: false,
      rolldownOptions: { output: { format: "cjs" } },
    },
  });
  const chunk = buildResult.output.find((entry) => entry.type === "chunk");
  const compiledModule = new Module(chunk.fileName);
  compiledModule.filename = path.join(__dirname, chunk.fileName);
  compiledModule.paths = Module._nodeModulePaths(path.join(__dirname, "../.."));
  compiledModule._compile(chunk.code, compiledModule.filename);
  const { fetchProviders, useStreamingProvidersStore } = compiledModule.exports;

  const result = await fetchProviders();
  assert.equal(result.success, true);
  assert.deepEqual(useStreamingProvidersStore.getState().providers, [
    {
      id: "gemini",
      name: "Gemini",
      model: "gemini-3.5-transcribe-live",
      models: [{ id: "gemini-3.5-transcribe-live", name: "Gemini", default: true }],
    },
  ]);
});
