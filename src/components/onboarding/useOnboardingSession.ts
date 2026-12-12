import { useCallback, useEffect, useState } from "react";
import type { PermissionGuideId } from "../../types/permissionGuide";
import {
  LEGACY_ONBOARDING_STEP_KEY,
  ONBOARDING_SESSION_KEY,
  createOnboardingSession,
  migrateLegacyOnboardingStep,
  parseOnboardingSession,
  type OnboardingAuthPath,
  type OnboardingEntry,
  type OnboardingSession,
  type OnboardingSetupMode,
  type OnboardingStepId,
} from "./flow";

function readInitialSession(entry: OnboardingEntry): OnboardingSession {
  if (typeof window === "undefined") return createOnboardingSession(entry);

  const stored = parseOnboardingSession(localStorage.getItem(ONBOARDING_SESSION_KEY));
  if (stored) {
    if (entry === "auth") return stored;
    // Upgrade an unfinished welcome screen before the first render. Neither
    // a reload nor Back should expose the old account form to a guest.
    if (stored.currentStepId === "auth") return createOnboardingSession();
    // Older guest routes went straight from permissions to the shortcut.
    // Offer languages once without losing a confirmed key or a download.
    const missedLanguages =
      (stored.currentStepId === "dictation-hotkey" || stored.currentStepId === "setup-choice") &&
      !stored.history.includes("languages") &&
      localStorage.getItem("spokenLanguages") === null;
    return {
      ...stored,
      authPath: "guest",
      currentStepId: missedLanguages ? "languages" : stored.currentStepId,
      history: stored.history.filter((step) =>
        missedLanguages ? step === "permissions" : step !== "auth"
      ),
      setupMode: stored.setupMode === "cloud" ? null : stored.setupMode,
    };
  }

  const session = createOnboardingSession(entry);
  const legacy = migrateLegacyOnboardingStep(localStorage.getItem(LEGACY_ONBOARDING_STEP_KEY));
  if (legacy === "auth") return session;
  session.currentStepId = legacy;
  session.authPath =
    entry === "guest" || localStorage.getItem("authenticationSkipped") === "true"
      ? "guest"
      : "account";
  return session;
}

export function useOnboardingSession({
  localOnly,
  isSignedIn,
  requireSignIn,
}: {
  localOnly: boolean;
  isSignedIn: boolean;
  requireSignIn: boolean;
}) {
  const entry = localOnly || (!isSignedIn && !requireSignIn) ? "guest" : "auth";
  const [session, setSession] = useState<OnboardingSession>(() => readInitialSession(entry));

  useEffect(() => {
    localStorage.setItem(ONBOARDING_SESSION_KEY, JSON.stringify(session));
    // AppRouter uses presence of this legacy key to distinguish an OAuth
    // callback from a returning user. Keep it until finalization is atomic.
    localStorage.setItem(LEGACY_ONBOARDING_STEP_KEY, session.currentStepId);
  }, [session]);

  const goTo = useCallback((stepId: OnboardingStepId) => {
    setSession((current) => {
      if (current.currentStepId === stepId) return current;
      return {
        ...current,
        currentStepId: stepId,
        history: [...current.history, current.currentStepId],
      };
    });
  }, []);

  const goBack = useCallback(() => {
    setSession((current) => {
      const history = [...current.history];
      const previous = history.pop();
      return previous ? { ...current, currentStepId: previous, history } : current;
    });
  }, []);

  const setAuthPath = useCallback((authPath: OnboardingAuthPath) => {
    setSession((current) => ({ ...current, authPath }));
  }, []);

  const setSetupMode = useCallback((setupMode: OnboardingSetupMode) => {
    setSession((current) => ({ ...current, setupMode }));
  }, []);

  const setSelfHostedRequested = useCallback((selfHostedRequested: boolean) => {
    setSession((current) => ({ ...current, selfHostedRequested }));
  }, []);

  const setScreenContextRequested = useCallback((screenContextRequested: boolean) => {
    setSession((current) => ({ ...current, screenContextRequested }));
  }, []);

  const setPermissionGuide = useCallback((permissionGuide: PermissionGuideId | null) => {
    setSession((current) => ({ ...current, permissionGuide }));
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(ONBOARDING_SESSION_KEY);
    localStorage.removeItem(LEGACY_ONBOARDING_STEP_KEY);
  }, []);

  return {
    session,
    setSession,
    goTo,
    goBack,
    setAuthPath,
    setSetupMode,
    setSelfHostedRequested,
    setScreenContextRequested,
    setPermissionGuide,
    clearSession,
  };
}
