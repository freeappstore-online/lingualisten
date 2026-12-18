import {
  useEffect,
  useState,
  useCallback,
  useRef,
  lazy,
  Suspense,
} from "react";
import { initApp } from "@freeappstore/sdk";
import {
  type NavItem,
  Shell,
  useSetting,
  useToast,
} from "@freeappstore/sdk/ui";
import { SETTINGS } from "./settings";
import { LanguageControl } from "./components/LanguageControl";
const ReaderNavbar = lazy(() => import("./components/ReaderNavbar").then(m => ({ default: m.ReaderNavbar })));

const LocalTranslationsScreen = lazy(() =>
  import("./screens/LocalTranslationsScreen").then((m) => ({ default: m.LocalTranslationsScreen })),
);
const LibraryScreen = lazy(() =>
  import("./screens/LibraryScreen").then((m) => ({ default: m.LibraryScreen })),
);
const PlayerScreen = lazy(() =>
  import("./screens/PlayerScreen").then((m) => ({ default: m.PlayerScreen })),
);
const SettingsScreen = lazy(() =>
  import("./screens/SettingsScreen").then((m) => ({
    default: m.SettingsScreen,
  })),
);
const ProgressScreen = lazy(() =>
  import("./screens/ProgressScreen").then((m) => ({
    default: m.ProgressScreen,
  })),
);

const AuthorsScreen = lazy(() =>
  import("./screens/AuthorsScreen").then((m) => ({ default: m.AuthorsScreen })),
);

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
    label: "Translate",
    href: "/translations",
    title: "Local translations — LinguaListen",
    icon: <Icon d="M4 5h12M10 3v2M6 5c0 6 6 10 6 10M14 5c0 6-6 10-6 10M14 21l4-10 4 10M16 17h4" />,
  },
  {
    label: "All",
    href: "/",
    title: "All stories — LinguaListen",
    icon: (
      <Icon d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z" />
    ),
  },
  {
    label: "My favourites",
    href: "/favourites",
    title: "My favourites — LinguaListen",
    icon: (
      <Icon d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    ),
  },
  {
    label: "History",
    href: "/history",
    title: "History — LinguaListen",
    icon: <Icon d="M3 12a9 9 0 1 0 2.6-6.4M3 3v5h5M12 7v5l3 2" />,
  },
  {
    label: "Authors",
    href: "/authors",
    title: "Authors — LinguaListen",
    icon: (
      <Icon d="M20 21v-2a7 7 0 0 0-14 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8" />
    ),
  },
];

const ABOUT =
  `LinguaListen plays short stories, fables and small texts — one brief passage at a time ` +
  `in two languages: the one you're learning and the one you know. Tap any passage to replay ` +
  `it, adjust speed (0.6×–1.2×) and the pause between passages. All content and progress are ` +
  `stored on your device. Generated narration is used when available, with device voices as a fallback.`;

// Hooks that consume Shell contexts must be rendered below Shell.
function LanguageWarning() {
  const [learnLang] = useSetting<string>("learnLang");
  const [knownLang] = useSetting<string>("knownLang");
  const toast = useToast();
  useEffect(() => {
    if (learnLang === knownLang) {
      toast.show("Learning and known languages should be different", {
        variant: "error",
      });
    }
  }, [learnLang, knownLang, toast]);
  return null;
}

function settingsReturn() {
  const value =
    new URLSearchParams(window.location.search).get("returnTo") ?? "/";
  return value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/settings")
    ? value
    : "/";
}

export default function App() {
  const positions = useRef<Record<string, number>>({});
  const [authorSearch, setAuthorSearch] = useState("");
  const [authorCountry, setAuthorCountry] = useState<string>();
  const [libraryStates, setLibraryStates] = useState<
    Record<string, { query: string; limit: number }>
  >({});
  const readerReturn = useRef("/");
  const [location, setLocation] = useState(() => window.location.href);
  const path = new URL(location).pathname;
  const navigate = useCallback((href: string) => {
    if (window.location.pathname !== "/settings")
      positions.current[window.location.pathname] = window.scrollY;
    window.history.pushState({}, "", href);
    setLocation(window.location.href);
  }, []);

  useEffect(() => {
    const onPop = () => setLocation(window.location.href);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (path === "/settings") return;
    const frame = requestAnimationFrame(() =>
      window.scrollTo({
        top: positions.current[path] ?? 0,
        behavior: "instant",
      }),
    );
    return () => cancelAnimationFrame(frame);
  }, [path]);

  const returnPath =
    path === "/settings"
      ? new URL(settingsReturn(), window.location.origin).pathname
      : path;
  const templateId = returnPath.startsWith("/player/")
    ? returnPath.slice("/player/".length)
    : null;
  const readerUrl =
    path === "/settings"
      ? new URL(settingsReturn(), window.location.origin)
      : new URL(window.location.href);
  const readingLanguage = templateId
    ? (readerUrl.searchParams.get("readLanguage") ?? undefined)
    : undefined;
  const authorRoute = path === "/authors" || path.startsWith("/authors/");
  const currentAuthorId = path.startsWith("/authors/")
    ? path.slice("/authors/".length)
    : undefined;
  const returnHref = settingsReturn;
  const openLanguages = () => {
    if (window.location.pathname === "/settings") return;
    const returnTo =
      window.location.pathname + window.location.search + window.location.hash;
    navigate(`/settings?returnTo=${encodeURIComponent(returnTo)}`);
  };
  return (
    <Shell
      app={fas}
      appName="LinguaListen"
      pinnedHeader
      nav={path === "/settings" ? [] : templateId ? [{ label: "Reader", href: returnPath }] : NAV}
      renderNav={templateId && path !== "/settings" ? () => (
        <Suspense fallback={<span className="min-w-0 flex-1" />}>
          <ReaderNavbar templateId={templateId} readingLanguage={readingLanguage}
            onBack={() => navigate(readerReturn.current)} />
        </Suspense>
      ) : undefined}
      navPlacement="bottom"
      onNavigate={(href) =>
        href === "/settings" ? openLanguages() : navigate(href)
      }
      profileHref="/settings"
      headerAppearance={false}
      headerActions={
        path === "/settings" ? (
          <button
            className="grid size-[44px] place-items-center rounded-full text-ink"
            aria-label="Close settings"
            onClick={() => navigate(returnHref())}
          >
            ✕
          </button>
        ) : (
          <>
            {currentAuthorId && (
              <button
                className="grid size-[44px] place-items-center rounded-full text-ink"
                aria-label={
                  currentAuthorId ? "Back to authors" : "Back to library"
                }
                onClick={() =>
                  navigate(currentAuthorId ? "/authors" : readerReturn.current)
                }
              >
                ←
              </button>
            )}
            <LanguageControl
              onOpen={openLanguages}
              readingLanguage={readingLanguage}
            />
          </>
        )
      }
      settings={SETTINGS}
      about={ABOUT}
      statusBar={false}
    >
      <LanguageWarning />
      <Suspense
        fallback={
          <p className="p-4 text-muted" role="status">
            Loading short texts…
          </p>
        }
      >
        {templateId !== null && (
          <div hidden={path === "/settings"}>
            <PlayerScreen
              key={templateId}
              templateId={templateId}
              active={path !== "/settings"}
              readingLanguage={readingLanguage}
              onAuthor={(id) => navigate(`/authors/${id}`)}
              onEdition={(id, language) => navigate(`/player/${id}?readLanguage=${encodeURIComponent(language)}`)}
              onBack={() => navigate(readerReturn.current)}
            />
          </div>
        )}
        {path === "/settings" ? (
          <SettingsScreen app={fas} about={ABOUT} />
        ) : templateId !== null ? null : authorRoute ? (
          <AuthorsScreen
            key={path}
            authorId={currentAuthorId}
            country={authorCountry}
            onCountry={setAuthorCountry}
            search={authorSearch}
            onSearch={setAuthorSearch}
            onAuthor={(id) => navigate(`/authors/${id}`)}
            onSelect={(id, language) => {
              readerReturn.current = path;
              navigate(
                `/player/${id}${language ? `?readLanguage=${encodeURIComponent(language)}` : ""}`,
              );
            }}
          />
        ) : path === "/translations" ? (
          <LocalTranslationsScreen />
        ) : path === "/progress" ? (
          <ProgressScreen />
        ) : (
          <>
            {path === "/history" && (
              <button
                type="button"
                className="mx-4 min-h-11 self-start text-accent underline"
                onClick={() => navigate("/progress")}
              >
                Listening progress
              </button>
            )}
            <LibraryScreen
              collection={
                path === "/favourites"
                  ? "favourites"
                  : path === "/history"
                    ? "history"
                    : "all"
              }
              onSelect={(id, language) => {
                readerReturn.current = path;
                navigate(`/player/${id}${language ? `?readLanguage=${encodeURIComponent(language)}` : ""}`);
              }}
              state={libraryStates[path] ?? { query: "", limit: 24 }}
              onState={(state) =>
                setLibraryStates((previous) => ({ ...previous, [path]: state }))
              }
              onSettings={openLanguages}
              onAuthors={() => navigate("/authors")}
            />
          </>
        )}
      </Suspense>
    </Shell>
  );
}
