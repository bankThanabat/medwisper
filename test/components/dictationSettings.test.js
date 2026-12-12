const assert = require("node:assert/strict");
const test = require("node:test");
const React = require("react");
const { createRoot } = require("react-dom/client");
const {
  createRendererServer,
  installBrowserGlobals,
  installHookDom,
} = require("../lib/rendererTestHarness");

// Inspect the props of the real SettingsModal without mounting its portal or any native controls.
async function openSettings(t, initialSection) {
  let root;
  t.after(() => React.act(async () => root?.unmount()));
  installBrowserGlobals(t);
  const container = installHookDom(t);
  const vite = await createRendererServer(t, {
    noExternal: ["react-i18next"],
    mockModules: {
      "react-i18next": "export const useTranslation = () => ({ t: (key) => key });",
      "/hooks/useAuth": "export const useAuth = () => ({ isSignedIn: false });",
      "/ui/SidebarModal": "export default function SidebarModal() {}",
      "/SettingsPage": "export default function SettingsPage() {}",
      "/WorkspaceSwitcher": "export default function WorkspaceSwitcher() {}",
      "/stores/policyStore": "export const usePolicyStore = () => false;",
      "/stores/workspaceStore":
        "export const useWorkspaceStore = () => ({workspaces: [], loaded: true});",
      "/settings/billing/usePlansBillingRequest": "export const usePlansBillingRequest = () => [];",
    },
  });
  const { default: SettingsModal } = await vite.ssrLoadModule("/components/SettingsModal.tsx");
  const { createSettingsNavigationStore } = await vite.ssrLoadModule(
    "/stores/settingsNavigationStore.ts"
  );
  const navigation = createSettingsNavigationStore(initialSection);
  navigation.getState().openSettings();
  let sidebar;
  function Probe() {
    sidebar = SettingsModal({ navigation, onOpenChange() {} }).props;
    return null;
  }
  root = createRoot(container);
  await React.act(async () => root.render(React.createElement(Probe)));
  return {
    ids: () => sidebar.sidebarItems.map((item) => item.id),
    select: (id) => React.act(async () => sidebar.onSectionChange(id)),
    page: () => sidebar.children.props,
  };
}

test("Advanced keeps the current page until its active child is hidden", async (t) => {
  const settings = await openSettings(t);
  const primary = ["dictation", "privacyData", "account", "help", "advanced"];
  assert.deepEqual(settings.ids(), primary);
  assert.equal(settings.page().activeSection, "dictation");
  await settings.select("privacyData");
  await settings.select("advanced");
  assert.equal(settings.page().activeSection, "privacyData");
  assert.ok(settings.ids().includes("llms"));
  assert.ok(!settings.ids().includes("workspaceDeveloper"));
  await settings.select("system");
  await settings.select("advanced");
  assert.deepEqual(settings.ids(), primary);
  assert.equal(settings.page().activeSection, "dictation");
});

test("a setup error opens the matching advanced page and tab directly", async (t) => {
  const settings = await openSettings(t, "noteRecording");
  assert.ok(settings.ids().includes("speechToText"));
  assert.equal(settings.page().activeSection, "speechToText");
  assert.equal(settings.page().initialSubTab, "noteRecording");
});
