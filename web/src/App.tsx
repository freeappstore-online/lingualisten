import { type ReactNode, useEffect, useState, useCallback } from "react";
import { initApp } from "@freeappstore/sdk";
import {
  type NavItem,
  type SettingDefinition,
  Shell,
  useSetting,
  useToast,
} from "@freeappstore/sdk/ui";
import { LibraryScreen } from "./screens/LibraryScreen";
import { PlayerScreen } from "./screens/PlayerScreen";
import { ProgressScreen } from "./screens/ProgressScreen";
import { SUPPORTED_LANGUAGES } from "./data/languages";

// ── Language mismatch warning (must be inside Shell/ToastProvider) ─────────────
function LangMismatchWatcher() {
  const [learnLang] = useSetting<string>("learnLang");
  const [knownLang] = useSetting<string>("knownLang");
  const toast = useToast();

  useEffect(() => {
    if (learnLang && learnLang === knownLang) {
      toast.show("Learning and known languages should be different", { variant: "error" });
    }
  }, [learnLang, knownLang, toast]);

  return null;
}

// "lingualisten" is replaced by the CLI scaffold or deployment flow with this app's id.
export const fas = initApp({ appId: "lingualisten" });

// ── Icons ─────────────────────────────────────────────────────────────────────
function Icon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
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
    icon: <Icon d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  },
];

const LANG_OPTIONS = SUPPORTED_LANGUAGES.map((l) => ({
  value: l.code,
  label: l.nativeName,
}));

const SETTINGS: SettingDefinition[] = [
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

const ABOUT =
  `LinguaListen plays texts — poems, stories, fables and proverbs — sentence by sentence ` +
  `in two languages: the one you're learning and the one you know. Tap any sentence to replay ` +
  `it, adjust speed (0.6×–1.2×) and the pause between sentences. All content and progress are ` +
  `stored on your device.`;

/** Parse the template id from a /player/:id pathname, or null otherwise */
function parsePlayerPath(pathname: string): string | null {
  const m = pathname.match(/^\/player\/([^/]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

/** Return the "base" nav path for a given pathname */
function basePath(pathname: string): string {
  if (pathname === "/progress") return "/progress";
  return "/";
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const initialPathname = window.location.pathname;
  const [path, setPath] = useState<string>(() => basePath(initialPathname));
  const [playerTemplateId, setPlayerTemplateId] = useState<string | null>(
    () => parsePlayerPath(initialPathname)
  );

  const navigate = useCallback((href: string) => {
    setPath(href);
    setPlayerTemplateId(null);
    window.history.pushState({}, "", href);
  }, []);

  useEffect(() => {
    const onPop = () => {
      const pn = window.location.pathname;
      const tid = parsePlayerPath(pn);
      if (tid !== null) {
        setPlayerTemplateId(tid);
        setPath("/");
      } else {
        setPlayerTemplateId(null);
        setPath(basePath(pn));
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const handleSelectText = useCallback((templateId: string) => {
    setPlayerTemplateId(templateId);
    setPath("/");
    window.history.pushState({}, "", `/player/${templateId}`);
  }, []);

  const handleBack = useCallback(() => {
    setPlayerTemplateId(null);
    setPath("/");
    window.history.pushState({}, "", "/");
  }, []);

  const SCREENS: Record<string, () => ReactNode> = {
    "/": () =>
      playerTemplateId !== null ? (
        <PlayerScreen templateId={playerTemplateId} onBack={handleBack} />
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
      <LangMismatchWatcher />
      {Screen?.() ?? null}
    </Shell>
  );
}
