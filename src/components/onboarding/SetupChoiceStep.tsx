import { useRegistryVersion } from "../../hooks/useRegistryVersion";
import { useEffect, useState } from "react";
import { AlertCircle, ChevronRight, Cloud, KeyRound, Laptop, Server } from "../icons";
import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog";
import { usePolicySnapshot } from "../../hooks/usePolicy";
import {
  getParakeetModels,
  getWhisperModels,
  getTranscriptionProviders,
  modelRegistry,
} from "../../models/ModelRegistry";
import type { OnboardingSetupMode } from "./flow";
import { getOnboardingSetupAvailability, hasAvailableOnboardingSetup } from "./setupEligibility";
import { LocalModelPolicyNotice } from "../ui/LocalModelPolicyNotice";
type SetupMode = Exclude<OnboardingSetupMode, null>;

// What the Local card quotes until OnboardingFlow has worked out the local setup.
const DEFAULT_LOCAL_SPACE_GB = 1;

interface SetupChoiceStepProps {
  isSignedIn: boolean;
  agentAllowed: boolean;
  /**
   * Free space the local setup needs at least, in whole GB: dictation alone (the
   * optional rows turn off to fit), with the room its download reserves to unpack.
   */
  localSpaceGb?: number;
  onSelect: (mode: SetupMode, options?: { selfHosted?: boolean }) => void;
}

interface MoreSetupOption {
  id: "byok" | "self-hosted";
  icon: typeof KeyRound;
  title: string;
  description: string;
}

export default function SetupChoiceStep({
  isSignedIn,
  agentAllowed,
  localSpaceGb = DEFAULT_LOCAL_SPACE_GB,
  onSelect,
}: SetupChoiceStepProps) {
  useRegistryVersion();
  const { t } = useTranslation();
  const policy = usePolicySnapshot();
  // Unknown counts as supported, or a Parakeet-only policy would flash "unavailable"
  // on every device while the check runs.
  const [parakeetUnsupported, setParakeetUnsupported] = useState(false);
  useEffect(() => {
    let cancelled = false;
    window.electronAPI
      ?.checkParakeetInstallation?.()
      .then((capability) => {
        if (!cancelled) setParakeetUnsupported(capability.supported === false);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);
  const [showMore, setShowMore] = useState(false);

  const availability = getOnboardingSetupAvailability({
    policy,
    agentAllowed,
    transcriptionProviders: getTranscriptionProviders(),
    llmProviders: modelRegistry.getCloudProviders(),
    supportedLocalTranscriptionModels: [
      ...Object.keys(getWhisperModels()),
      ...(parakeetUnsupported ? [] : Object.keys(getParakeetModels())),
    ].map((id) => ({ id })),
  });
  const { local: localAllowed, byok: byokAllowed, selfHosted: selfHostedAllowed } = availability;
  const cloudAllowed = availability.cloud && isSignedIn;
  const moreOptionsAllowed = byokAllowed || selfHostedAllowed;

  const moreSetupOptions: MoreSetupOption[] = [];
  if (byokAllowed) {
    moreSetupOptions.push({
      id: "byok",
      icon: KeyRound,
      title: t("onboarding.rehaul.setupChoice.byok.title"),
      description: t("onboarding.rehaul.setupChoice.byok.description"),
    });
  }
  if (selfHostedAllowed) {
    moreSetupOptions.push({
      id: "self-hosted",
      icon: Server,
      title: t("onboarding.rehaul.setupChoice.moreOptions.selfHosted.title"),
      description: t("onboarding.rehaul.setupChoice.moreOptions.selfHosted.description"),
    });
  }

  if (!hasAvailableOnboardingSetup({ ...availability, cloud: cloudAllowed })) {
    return (
      <div
        role="alert"
        className="mx-auto mt-8 flex w-full max-w-md flex-col items-center rounded-2xl border border-[var(--onboarding-control-border)] bg-[var(--onboarding-surface)] px-6 py-8 text-center"
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-[var(--onboarding-surface-secondary)] text-[var(--onboarding-accent)]">
          <AlertCircle className="size-5" />
        </span>
        <h2 className="mt-4 text-base font-semibold text-[var(--onboarding-text-primary)]">
          {t("onboarding.rehaul.setupChoice.unavailable.title")}
        </h2>
        <p className="mt-2 text-sm leading-5 text-[var(--onboarding-text-secondary)]">
          {t("onboarding.rehaul.setupChoice.unavailable.description")}
        </p>
        <LocalModelPolicyNotice scope="transcription" hasSupportedModel={false} />
      </div>
    );
  }

  return (
    <div className="mx-auto mt-6 flex w-full max-w-[30rem] flex-col items-center gap-4">
      {!localAllowed && <LocalModelPolicyNotice scope="transcription" hasSupportedModel={false} />}
      {(localAllowed || cloudAllowed) && (
        <div className="w-full divide-y divide-[var(--onboarding-control-border)] overflow-hidden rounded-2xl border border-[var(--onboarding-control-border)] bg-[var(--onboarding-surface)]">
          {localAllowed && (
            <div className="flex items-start gap-4 p-5">
              <Laptop className="mt-0.5 size-5 shrink-0 text-[var(--onboarding-accent)]" />
              <div className="min-w-0 flex-1 text-start">
                <h2 className="text-base font-semibold">
                  {t("onboarding.rehaul.setupChoice.local.title")}
                </h2>
                <p className="mt-1 text-sm text-[var(--onboarding-text-secondary)]">
                  {t("onboarding.rehaul.setupChoice.local.description", {
                    minimumSpace: localSpaceGb,
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => onSelect("local")}
                  className="onboarding-pressable mt-4 rounded-lg bg-[var(--onboarding-accent)] px-5 py-2 text-sm font-medium text-[var(--onboarding-accent-foreground)] hover:brightness-95"
                >
                  {t("onboarding.rehaul.setupChoice.local.download")}
                </button>
              </div>
            </div>
          )}
          {cloudAllowed && (
            <div className="flex items-start gap-4 p-5">
              <Cloud className="mt-0.5 size-5 shrink-0 text-[var(--onboarding-text-secondary)]" />
              <div className="min-w-0 flex-1 text-start">
                <h2 className="text-base font-semibold">
                  {t("onboarding.rehaul.setupChoice.cloud.title")}
                </h2>
                <p className="mt-1 text-sm text-[var(--onboarding-text-secondary)]">
                  {t("onboarding.rehaul.setupChoice.cloud.description")}
                </p>
                <button
                  type="button"
                  onClick={() => onSelect("cloud")}
                  className="onboarding-pressable mt-3 rounded-md py-1 text-sm font-medium text-[var(--onboarding-accent)] hover:underline"
                >
                  {t("onboarding.rehaul.setupChoice.cloud.continue")}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {moreOptionsAllowed && (
        <button
          type="button"
          onClick={() => setShowMore(true)}
          className="onboarding-pressable rounded-[38px] border border-[var(--onboarding-control-border)] px-4 py-1.5 text-xs font-medium leading-[1.4] text-[var(--onboarding-text-primary)] hover:bg-[var(--onboarding-surface-hover)]"
        >
          {t("settingsModal.advanced")}
        </button>
      )}

      <Dialog open={showMore} onOpenChange={(open) => !open && setShowMore(false)}>
        <DialogContent
          overlayClassName="bg-[var(--onboarding-scrim)]! backdrop-blur-[11px]"
          className="w-full max-w-sm gap-6 rounded-3xl border-0 bg-[var(--onboarding-surface)] px-4 pb-6 pt-5 text-start"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-2 text-center">
              {/* Important modifiers are load-bearing: DialogTitle renders an h2, and both
                  its own shadcn classes and the global h1–h6 rule set weight 600 and a
                  tighter tracking that a plain utility loses to. */}
              <DialogTitle className="text-xl! font-medium! leading-[1.4]! tracking-normal! text-[var(--onboarding-text-primary)]">
                {t("onboarding.rehaul.setupChoice.moreOptions.title")}
              </DialogTitle>
              <DialogDescription className="w-full max-w-xs text-sm leading-[1.4] text-[var(--onboarding-text-secondary)]">
                {t("onboarding.rehaul.setupChoice.moreOptions.description")}
              </DialogDescription>
            </div>

            {/* Frame 16: pad 20 16, surface-secondary, radius 20. Rows follow the
                shared rhythm — nothing above the first, divider between. */}
            <div className="rounded-2xl bg-[var(--onboarding-surface-secondary)] px-3.5 py-4">
              {moreSetupOptions.map((row, index) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => {
                    setShowMore(false);
                    // Both rows land on the BYOK step; self-hosted differs only in
                    // starting it with the self-hosted field set on.
                    onSelect("byok", { selfHosted: row.id === "self-hosted" });
                  }}
                  className={`onboarding-pressable flex w-full items-center gap-[14px] text-start ${
                    index === 0 ? "pb-4" : "border-t border-[var(--onboarding-control-border)] pt-4"
                  }`}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border-[1.47px] border-[var(--onboarding-control-border)] text-[var(--onboarding-accent)]">
                    <row.icon className="size-[18px]" strokeWidth={1.667} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <span className="text-sm font-medium leading-[1.4] text-[var(--onboarding-text-primary)]">
                      {row.title}
                    </span>
                    <span className="text-sm leading-[1.4] text-[var(--onboarding-text-secondary)]">
                      {row.description}
                    </span>
                  </span>
                  {/* Frame 25: 32px surface-tertiary disc with a tertiary chevron. */}
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--onboarding-surface-tertiary)] text-[var(--onboarding-text-tertiary)]">
                    <ChevronRight className="size-4 rtl:rotate-180" strokeWidth={1.667} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
