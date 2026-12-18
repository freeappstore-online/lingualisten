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
import { LibraryNavbar } from "./components/LibraryNavbar";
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

// Every primary destination has a direct icon target on mobile.
const NAV: NavItem[] = [
  { label: "All", href: "/", title: "All stories — LinguaListen",
    icon: <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM4 19.5A2.5 2.5 0 0 0 6.5 22H20" /></svg> },
  { label: "My favourites", href: "/favourites", title: "My favourites — LinguaListen",
    icon: <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" /></svg> },
  { label: "History", href: "/history", title: "History — LinguaListen",
    icon: <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg> },
  { label: "Authors", href: "/authors", title: "Authors — LinguaListen",
    icon: <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="7" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></svg> },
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
  const localTranslationsRoute = path === "/settings/local-translations" || path === "/translations";
  const settingsArea = path === "/settings" || localTranslationsRoute;
  const navigate = useCallback((href: string) => {
    if (!window.location.pathname.startsWith("/settings") && window.location.pathname !== "/translations")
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
    if (settingsArea) return;
    const frame = requestAnimationFrame(() =>
      window.scrollTo({
        top: positions.current[path] ?? 0,
        behavior: "instant",
      }),
    );
    return () => cancelAnimationFrame(frame);
  }, [path, settingsArea]);

  const returnPath =
    settingsArea
      ? new URL(settingsReturn(), window.location.origin).pathname
      : path;
  const templateId = returnPath.startsWith("/player/")
    ? returnPath.slice("/player/".length)
    : null;
  const readerUrl =
    settingsArea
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
  const settingsHref = `/settings?returnTo=${encodeURIComponent(settingsReturn())}`;
  const openLanguages = () => {
    if (localTranslationsRoute) { navigate(settingsHref); return; }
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
      nav={settingsArea ? [] : templateId ? [{ label: "Reader", href: returnPath }] : NAV}
      renderNav={settingsArea ? undefined : templateId ? () => (
        <Suspense fallback={<span className="min-w-0 flex-1" />}>
          <ReaderNavbar templateId={templateId} readingLanguage={readingLanguage}
            onBack={() => navigate(readerReturn.current)} />
        </Suspense>
      ) : context => <LibraryNavbar {...context} />}
      navPlacement="top"
      onNavigate={(href) =>
        href === "/settings" ? openLanguages() : navigate(href)
      }
      profileHref="/settings"
      headerAppearance={false}
      headerActions={
        settingsArea ? (
          <button
            className="grid size-[44px] place-items-center rounded-full text-ink"
            aria-label={localTranslationsRoute ? "Back to settings" : "Close settings"}
            onClick={() => navigate(localTranslationsRoute ? settingsHref : returnHref())}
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
          <div hidden={settingsArea}>
            <PlayerScreen
              key={templateId}
              templateId={templateId}
              active={!settingsArea}
              readingLanguage={readingLanguage}
              onAuthor={(id) => navigate(`/authors/${id}`)}
              onEdition={(id, language) => navigate(`/player/${id}?readLanguage=${encodeURIComponent(language)}`)}
              onBack={() => navigate(readerReturn.current)}
            />
          </div>
        )}
        {localTranslationsRoute ? (
          <LocalTranslationsScreen />
        ) : path === "/settings" ? (
          <SettingsScreen app={fas} about={ABOUT}
            onLocalTranslations={() => navigate(`/settings/local-translations?returnTo=${encodeURIComponent(settingsReturn())}`)} />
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
