import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useHotkey } from "../../hooks/useHotkey";
import { useShallow } from "zustand/react/shallow";
import { useSettingsStore } from "../../stores/settingsStore";
import { formatHotkeyListLabel } from "../../utils/hotkeys";
import { BookOpen, ChevronRight, Keyboard, Languages, Mic } from "../icons";
import LanguageSelector from "../ui/LanguageSelector";
import MicrophoneSettings from "../ui/MicrophoneSettings";
import { SettingsPanel } from "../ui/SettingsSection";
import { Toggle } from "../ui/toggle";

const row = "flex w-full items-center gap-3 px-4 py-3.5 text-start text-[13px] font-medium";
const action =
  row +
  " hover:bg-state-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus";
const icon = "size-4 shrink-0 text-secondary";

interface DictationSettingsProps {
  children: ReactNode;
  onOpenDictionary?: () => void;
}

export default function DictationSettings({ children, onOpenDictionary }: DictationSettingsProps) {
  const { t } = useTranslation();
  const { hotkey } = useHotkey();
  const [expanded, setExpanded] = useState<"shortcut" | "mic" | null>(null);
  const choosingMic = expanded === "mic";
  const choosingShortcut = expanded === "shortcut";
  const {
    activationMode,
    preferredLanguage,
    updateTranscriptionSettings,
    microphoneSelectionMode,
    selectedMicDeviceId,
    selectedMicDeviceLabel,
    micWarmHoldSeconds,
    setMicrophoneSelectionMode,
    setSelectedMicDevice,
    setMicWarmHoldSeconds,
    autoPasteEnabled,
    setAutoPasteEnabled,
    audioCuesEnabled,
    setAudioCuesEnabled,
  } = useSettingsStore(
    useShallow((s) => ({
      activationMode: s.activationMode,
      preferredLanguage: s.preferredLanguage,
      updateTranscriptionSettings: s.updateTranscriptionSettings,
      microphoneSelectionMode: s.microphoneSelectionMode,
      selectedMicDeviceId: s.selectedMicDeviceId,
      selectedMicDeviceLabel: s.selectedMicDeviceLabel,
      micWarmHoldSeconds: s.micWarmHoldSeconds,
      setMicrophoneSelectionMode: s.setMicrophoneSelectionMode,
      setSelectedMicDevice: s.setSelectedMicDevice,
      setMicWarmHoldSeconds: s.setMicWarmHoldSeconds,
      autoPasteEnabled: s.autoPasteEnabled,
      setAutoPasteEnabled: s.setAutoPasteEnabled,
      audioCuesEnabled: s.audioCuesEnabled,
      setAudioCuesEnabled: s.setAudioCuesEnabled,
    }))
  );
  const micLabel =
    microphoneSelectionMode === "system"
      ? t("microphoneSettings.systemDefault")
      : microphoneSelectionMode === "built-in"
        ? t("microphoneSettings.preferBuiltIn.label")
        : selectedMicDeviceLabel || t("microphoneSettings.selectPlaceholder");

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-4">
      <h2 className="pe-12 text-xl font-semibold tracking-tight">
        {t("settingsModal.sections.dictation.label")}
      </h2>
      <SettingsPanel className="overflow-hidden rounded-xl">
        <div>
          <button
            type="button"
            className={action}
            aria-expanded={choosingShortcut}
            onClick={() => setExpanded(choosingShortcut ? null : "shortcut")}
          >
            <Keyboard className={icon} />
            <span className="flex-1">
              {t("settingsPage.general.hotkey.title")}
              <span className="mt-0.5 block text-xs font-normal text-secondary">
                {t(
                  activationMode === "push"
                    ? "onboarding.activation.holdDescription"
                    : "onboarding.activation.tapDescription"
                )}
              </span>
            </span>
            {!choosingShortcut && (
              <kbd
                dir="ltr"
                className="max-w-[45%] rounded-md border border-default bg-surface-secondary px-2 py-1 font-sans text-xs [overflow-wrap:anywhere]"
              >
                {formatHotkeyListLabel(hotkey)}
              </kbd>
            )}
            <ChevronRight
              className={icon + (choosingShortcut ? " rotate-90" : " rtl:rotate-180")}
            />
          </button>
          {choosingShortcut && children}
        </div>
        <div className={row}>
          <Languages className={icon} />
          <span className="flex-1">{t("settings.language.transcriptionLabel")}</span>
          <LanguageSelector
            className="min-w-0 max-w-[50%]"
            value={preferredLanguage}
            ariaLabel={t("settings.language.transcriptionLabel")}
            onChange={(preferredLanguage) => updateTranscriptionSettings({ preferredLanguage })}
          />
        </div>
        <div>
          <button
            type="button"
            className={action}
            aria-expanded={choosingMic}
            onClick={() => setExpanded(choosingMic ? null : "mic")}
          >
            <Mic className={icon} />
            <span className="flex-1">{t("settingsPage.general.microphone.title")}</span>
            {!choosingMic && (
              <span className="max-w-[50%] truncate font-normal text-secondary" title={micLabel}>
                {micLabel}
              </span>
            )}
            <ChevronRight className={icon + (choosingMic ? " rotate-90" : " rtl:rotate-180")} />
          </button>
          {/* Enumerating microphones can request permission. Wait for an explicit choice. */}
          {choosingMic && (
            <div className="px-4 pb-4">
              <MicrophoneSettings
                deviceOnly
                microphoneSelectionMode={microphoneSelectionMode}
                selectedMicDeviceId={selectedMicDeviceId}
                selectedMicDeviceLabel={selectedMicDeviceLabel}
                micWarmHoldSeconds={micWarmHoldSeconds}
                onSelectionModeChange={setMicrophoneSelectionMode}
                onDeviceSelect={setSelectedMicDevice}
                onMicWarmHoldSecondsChange={setMicWarmHoldSeconds}
              />
            </div>
          )}
        </div>
        {onOpenDictionary && (
          <button type="button" className={action} onClick={onOpenDictionary}>
            <BookOpen className={icon} />
            <span className="flex-1">{t("settingsModal.wordsAndSnippets")}</span>
            <ChevronRight className={icon + " rtl:rotate-180"} />
          </button>
        )}
      </SettingsPanel>
      <SettingsPanel className="rounded-xl">
        {[
          { key: "clipboard.autoPaste", checked: autoPasteEnabled, change: setAutoPasteEnabled },
          {
            key: "soundEffects.dictationSounds",
            checked: audioCuesEnabled,
            change: setAudioCuesEnabled,
          },
        ].map(({ key, checked, change }) => {
          const label = t(`settingsPage.general.${key}`);
          return (
            <div key={key} className={row}>
              <div className="flex-1">
                {label}
                <p className="mt-0.5 text-xs font-normal leading-relaxed text-secondary">
                  {t(`settingsPage.general.${key}Description`)}
                </p>
              </div>
              <Toggle ariaLabel={label} checked={checked} onChange={change} />
            </div>
          );
        })}
      </SettingsPanel>
    </div>
  );
}
