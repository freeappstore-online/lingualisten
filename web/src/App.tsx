import { type ReactNode, useEffect, useState, useCallback } from "react";
import { initApp } from "@freeappstore/sdk";
import {
  type NavItem,
  type SettingSpec,
  PageHeader,
  Shell,
  useSetting,
  useToast,
} from "@freeappstore/sdk/ui";
import { setPreference, getPreference } from "@freeappstore/sdk/persist";
import { LibraryScreen } from "./screens/LibraryScreen";
import { PlayerScreen } from "./screens/PlayerScreen";
import { ProgressScreen } from "./screens/ProgressScreen";
import { TEXT_TEMPLATES, SUPPORTED_LANGUAGES } from "./data/texts";

// "lingualisten" is replaced by the CLI scaffold or deployment flow with this app's id.
export const fas = initApp({ appId: "lingualisten" });

// ── Icons ─────────────────────────────────────────────────────────────────────
function Icon({ d, fill = false }: { d: string; fill?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: "1.25rem", height: "1.25rem" }}
    >
      <path d={d} />
    </svg>
  );
}

// ── Navigation ────────────────────────────────────────────────────────────────
const NAV: NavItem[] = [
  {
    label: "Library",
    href: "/",
    title: "Library — LinguaListen",
    icon: <Icon d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z" />,
  },
  {
    label: "Progress",
    href: "/progress",
    title: "Progress — LinguaListen",
    icon: <Icon d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  },
];

// ── Settings specs ────────────────────────────────────────────────────────────
const LANG_OPTIONS = SUPPORTED_LANGUAGES.map((l) => ({
  value: l.code,
  label: `${l.nativeName} (${l.name})`,
}));

const SETTINGS: SettingSpec[] = [
  {
    key: "learnLang",
    label: "Language I'm learning",
    type: "select",
    options: LANG_OPTIONS,
    default: "fr",
  },
  {
    key: "knownLang",
    label: "Language I know",
    type: "select",
    options: LANG_OPTIONS,
    default: "en",
  },
];

// ── About text ────────────────────────────────────────────────────────────────
const ABOUT = `LinguaListen plays texts — poems, stories, fables and proverbs — sentence by sentence in two languages: the one you're learning and the one you know. Tap any sentence to replay it, adjust speed (0.6×–1.2×) and the pause between sentences. All content and progress are stored on your device.`;

// ── Validator ─────────────────────────────────────────────────────────────────
function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [playerTemplateId, setPlayerTemplateId] = useState<string | null>(null);

  const navigate = useCallback((href: string) => {
    window.history.pushState({}, "", href);
    setPath(href);
    setPlayerTemplateId(null);
  }, []);

  useEffect(() => {
    const onPop = () => {
      setPath(window.location.pathname);
      setPlayerTemplateId(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const handleSelectText = useCallback((templateId: string) => {
    setPlayerTemplateId(templateId);
  }, []);

  const handleBackFromPlayer = useCallback(() => {
    setPlayerTemplateId(null);
  }, []);

  const SCREENS: Record<string, () => ReactNode> = {
    "/": () =>
      playerTemplateId !== null ? (
        <PlayerScreen
          templateId={playerTemplateId}
          onBack={handleBackFromPlayer}
        />
      ) : (
        <LibraryScreen onSelect={handleSelectText} />
      ),
    "/progress": () => <ProgressScreen />,
  };

  const Screen = SCREENS[path] ?? SCREENS["/"];

  return (
    <Shell
      app={fas}
      appName="LinguaListen"
      nav={NAV}
      onNavigate={navigate}
      settings={SETTINGS}
      about={ABOUT}
    >
      <Screen />
    </Shell>
  );
}

// ── Progress tracker (inner component used in PlayerScreen via context) ───────
// Exported so PlayerScreen can call it after a session finishes.
export function useMarkListened() {
  const learnLang = useSetting<string>("learnLang");
  const knownLang = useSetting<string>("knownLang");
  const toast = useToast();

  return useCallback(
    (templateId: string) => {
      const result = getPreference<string[]>("lingualisten", "listenedIds", isStringArray);
      const current: string[] = result.ok ? result.value : [];
      if (current.includes(templateId)) return;
      const updated = [...current, templateId];
      const saveResult = setPreference("lingualisten", "listenedIds", updated, isStringArray);
      if (!saveResult.ok) {
        toast.show("Could not save progress: " + saveResult.reason, { variant: "error" });
      }
      void learnLang; // consumed via settings
      void knownLang;
    },
    [learnLang, knownLang, toast]
  );
}

// ── Template list helper (re-export for screens) ──────────────────────────────
export { TEXT_TEMPLATES, SUPPORTED_LANGUAGES };
