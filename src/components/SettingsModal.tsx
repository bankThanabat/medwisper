import React, { useEffect, useMemo } from "react";
import { useStore } from "zustand";
import type { SettingsNavigationStore } from "../stores/settingsNavigationStore";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/react/shallow";
import { usePolicyStore } from "../stores/policyStore";
import { useWorkspaceStore } from "../stores/workspaceStore";
import {
  ChevronRight,
  Sliders,
  Mic,
  Brain,
  UserCircle,
  Wrench,
  Keyboard,
  CreditCard,
  Shield,
  ShieldCheck,
  Users,
  SquareSparkle,
  Settings,
  Key,
  Office,
  HelpCircle,
} from "./icons";
import SidebarModal, { type SidebarItem } from "./ui/SidebarModal";
import SettingsPage from "./SettingsPage";
import WorkspaceSwitcher from "./WorkspaceSwitcher";
import { usePlansBillingRequest } from "./settings/billing/usePlansBillingRequest";
import { useAuth } from "../hooks/useAuth";
import { workspaceCan } from "../lib/capabilities";
import { usesWorkspacePlanCard } from "../lib/workspacePlanCard";
import { settingsWorkspace } from "../lib/workspaceSwitcher";
import {
  buildSettingsNav,
  resolveSettingsSection,
  type SettingsSectionType,
} from "../lib/settingsNav";

export type { SettingsSectionType };

const SECTION_ICONS: Record<SettingsSectionType, React.ComponentType<{ className?: string }>> = {
  dictation: Mic,
  account: UserCircle,
  general: Sliders,
  toneStyle: SquareSparkle,
  hotkeys: Keyboard,
  plansBilling: CreditCard,
  workspaceGeneral: Settings,
  workspacePeople: Users,
  workspaceTeamspaces: Office,
  workspaceDeveloper: Key,
  speechToText: Mic,
  llms: Brain,
  privacyData: Shield,
  system: Wrench,
  help: HelpCircle,
};

interface SettingsModalProps {
  navigation: SettingsNavigationStore;
  onOpenChange: (open: boolean) => void;
}

export default function SettingsModal({
  navigation,
  onOpenChange,
}: SettingsModalProps): React.ReactElement | null {
  const requestedSection = useStore(navigation, (state) => state.section);
  const requestedSubTab = useStore(navigation, (state) => state.requestedSubTab);
  const openSettings = useStore(navigation, (state) => state.openSettings);
  // Takes the user to a teamspace in Notes; the control panel closes Settings.
  const onOpenTeamspace = useStore(navigation, (state) => state.openTeamspace) ?? undefined;
  const { t } = useTranslation();
  const { isSignedIn } = useAuth();
  const policyManaged = usePolicyStore((s) => s.managed);
  const deviceManaged = usePolicyStore((s) => s.deviceManaged);
  const workspaceManaged = usePolicyStore((s) => s.workspaceManaged);
  const localOnly = usePolicyStore((s) => s.localOnly);
  const { workspaces, activeWorkspaceId, workspacesLoaded } = useWorkspaceStore(
    useShallow((s) => ({
      workspaces: s.workspaces,
      activeWorkspaceId: s.activeWorkspaceId,
      workspacesLoaded: s.loaded,
    }))
  );
  const activeWorkspace = settingsWorkspace(workspaces, activeWorkspaceId);
  const hasWorkspace = activeWorkspace !== null;
  const canManageSettings = activeWorkspace
    ? workspaceCan(activeWorkspace, "manage_settings")
    : false;
  const signedIn = Boolean(isSignedIn);

  const nav = useMemo(
    () => buildSettingsNav({ isSignedIn: signedIn, hasWorkspace, canManageSettings }),
    [signedIn, hasWorkspace, canManageSettings]
  );
  // Until the workspace list loads, which workspace pages exist is unknown; a deep link to one
  // waits for the list rather than falling back to General.
  const navKnown = !signedIn || workspacesLoaded;

  const [expanded, setExpanded] = React.useState(false);
  const [billingRequest, setBillingRequest] = usePlansBillingRequest(navigation);

  // The open section can disappear (manage_settings revoked, the last workspace left or
  // deleted, signed out); land on the nearest page that still exists.
  const activeSection =
    requestedSection && navKnown && !nav.some((entry) => entry.id === requestedSection)
      ? resolveSettingsSection(requestedSection, nav)
      : requestedSection;
  useEffect(() => {
    if (!activeSection || activeSection === requestedSection) return;
    openSettings(activeSection);
  }, [activeSection, requestedSection, openSettings]);

  const handleSectionChange = (section: SettingsSectionType, subTab?: string): void => {
    if (section !== requestedSection || subTab !== undefined) openSettings(section, subTab);
  };

  const isAdvanced = nav.some(({ id, group }) => id === activeSection && group !== "everyday");
  const advancedOpen = expanded || isAdvanced;
  if (!activeSection) return null;

  type Item = SettingsSectionType | "advanced";
  // Keep the complete navigation available for links and permission checks.
  const sidebarItems: SidebarItem<Item>[] = [];
  const advancedItems: SidebarItem<Item>[] = [];
  for (const { id, group } of nav) {
    if (group !== "everyday" && !advancedOpen) continue;
    const items = group === "everyday" ? sidebarItems : advancedItems;
    items.push({
      id,
      label: t(`settingsModal.sections.${id}.label`),
      icon: SECTION_ICONS[id],
      group:
        group === "everyday" || group === "system" ? undefined : t(`settingsModal.groups.${group}`),
    });
  }
  sidebarItems.push(
    {
      id: "advanced",
      label: t("settingsModal.advanced"),
      icon: ChevronRight,
      expanded: advancedOpen,
    },
    ...advancedItems
  );

  const widePlansBilling =
    activeSection === "plansBilling" &&
    (!activeWorkspace ||
      (activeWorkspace.plan !== "enterprise" &&
        workspaceCan(activeWorkspace, "manage_billing") &&
        usesWorkspacePlanCard(activeWorkspace)));

  return (
    <SidebarModal<Item>
      open
      onOpenChange={onOpenChange}
      wide={widePlansBilling}
      title={t("settingsModal.title")}
      sidebarItems={sidebarItems}
      activeSection={activeSection}
      onSectionChange={(section) => {
        if (section !== "advanced") {
          if (isAdvanced) setExpanded(true);
          return handleSectionChange(section);
        }
        if (isAdvanced) handleSectionChange("dictation");
        setExpanded(!advancedOpen);
      }}
      header={signedIn ? <WorkspaceSwitcher placement="settings" /> : undefined}
      compactHeader={signedIn ? <WorkspaceSwitcher placement="settings" compact /> : undefined}
      notice={
        policyManaged
          ? {
              icon: <ShieldCheck className="h-3.5 w-3.5 shrink-0" />,
              label: deviceManaged
                ? t(workspaceManaged ? "common.managedDeviceAndWorkspace" : "common.managedDevice")
                : t("settingsModal.managedAccount"),
              description: localOnly
                ? t("common.deviceLocalOnly")
                : t("settingsModal.managedByOrg"),
            }
          : undefined
      }
    >
      <SettingsPage
        navigation={navigation}
        activeSection={activeSection}
        onNavigateToSection={handleSectionChange}
        initialSubTab={requestedSubTab ?? undefined}
        onOpenTeamspace={onOpenTeamspace}
        billingRequest={billingRequest}
        onBillingRequestChange={setBillingRequest}
      />
    </SidebarModal>
  );
}
