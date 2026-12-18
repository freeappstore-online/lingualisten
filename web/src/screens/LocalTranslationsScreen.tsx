import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  createLocalTasks,
  splitSentences,
  type LocalTask,
} from "@freeappstore/sdk/local-tasks";
import { SUPPORTED_LANGUAGES } from "../data/languages";
import { TEXT_TEMPLATES } from "../data/texts";

const PlayerScreen = lazy(() =>
  import("./PlayerScreen").then((module) => ({ default: module.PlayerScreen })),
);

const field =
  "min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-ink";
const button =
  "min-h-11 rounded-xl border border-line bg-panel px-4 py-2 text-ink disabled:opacity-50";
type Action = "pause" | "resume" | "cancel" | "retry" | "remove";
function taskActions(status: LocalTask["status"]): Action[] {
  if (status === "queued" || status === "running") return ["pause", "cancel"];
  if (status === "paused") return ["resume", "cancel"];
  if (status === "failed" || status === "cancelled") return ["retry", "remove"];
  return ["remove"];
}
const languageName = (code: string) =>
  SUPPORTED_LANGUAGES.find((language) => language.code === code)?.name ?? code;

export function LocalTranslationsScreen() {
  const client = useMemo(() => createLocalTasks(), []);
  const [tasks, setTasks] = useState<LocalTask[]>([]);
  const [text, setText] = useState("");
  const [source, setSource] = useState("en");
  const [target, setTarget] = useState("zh");
  const [error, setError] = useState("");
  const [queueError, setQueueError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [reading, setReading] = useState<LocalTask>();
  const live = useRef(true);
  const stories = useMemo(
    () => TEXT_TEMPLATES.filter((story) => story.translations[source]),
    [source],
  );

  useEffect(() => {
    live.current = true;
    if (!client.available) return;
    let loading = false;
    const refresh = async () => {
      if (loading || document.visibilityState === "hidden") return;
      loading = true;
      try {
        const result = await client.list();
        if (live.current) {
          setTasks(result);
          setQueueError("");
        }
      } catch (cause) {
        if (live.current)
          setQueueError(
            cause instanceof Error
              ? cause.message
              : "Could not read local tasks.",
          );
      } finally {
        loading = false;
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 3000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      live.current = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [client]);

  async function run(operation: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await operation();
      const result = await client.list();
      if (live.current) setTasks(result);
    } catch (cause) {
      if (live.current)
        setError(
          cause instanceof Error
            ? cause.message
            : "The local task could not be updated.",
        );
    } finally {
      if (live.current) setBusy(false);
    }
  }
  function exportTask(task: LocalTask) {
    const blob = new Blob(
      [
        JSON.stringify(
          { format: "lingualisten-local-translation-v1", ...task },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `lingualisten-translation-${task.id}.json`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  const detail = tasks.find((task) => task.id === selected);
  const readingTask = reading;
  const localTranslation = useMemo(
    () =>
      readingTask
        ? {
            template: {
              id: `local-${readingTask.id}`,
              title: "Local machine translation",
              author: "Private text · machine translated",
              category: "story" as const,
              translations: {
                [readingTask.sourceLanguage]: readingTask.sentences,
                [readingTask.targetLanguage]: readingTask.result,
              },
            },
            learnLang: readingTask.targetLanguage,
            knownLang: readingTask.sourceLanguage,
          }
        : undefined,
    [readingTask],
  );
  if (localTranslation)
    return (
      <div>
        <button
          className={`${button} m-4`}
          onClick={() => setReading(undefined)}
        >
          Back to translations
        </button>
        <Suspense fallback={<p role="status">Opening local translation…</p>}>
          <PlayerScreen
            templateId={localTranslation.template.id}
            localTranslation={localTranslation}
            onBack={() => setReading(undefined)}
          />
        </Suspense>
      </div>
    );
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4 pb-8">
      <h1 className="text-2xl font-semibold">Local translations</h1>
      <p className="text-sm text-muted">
        Translate a story sentence by sentence using a model on your computer.
        Results are machine generated; check their meaning before relying on
        them.
      </p>
      {!client.available ? (
        <section className="rounded-xl border border-line bg-panel p-4">
          <h2 className="font-semibold">
            Open LinguaListen in FreeAppStore Desktop
          </h2>
          <p className="mt-2 text-sm">
            Install and run a local model with Ollama or a compatible local
            server, then configure Local AI in the desktop Home screen and allow
            LinguaListen. This feature requires a desktop version with Local AI
            support.
          </p>
          <p className="mt-2 text-sm text-muted">
            Phone and browser tabs cannot submit tasks yet. Tasks and
            translations stay on the computer that runs them.
          </p>
          <a
            className="mt-3 inline-block min-h-11 py-2 text-accent underline"
            href="https://freeappstore.online/download"
          >
            Get FreeAppStore Desktop
          </a>
        </section>
      ) : (
        <>
          <p className="rounded-xl border border-line bg-panel p-4 text-sm">
            Enable Local AI in desktop Home, select your installed model and
            allow LinguaListen. The desktop keeps the queue when this app
            closes. Quit or sleep pauses work; reopen the desktop to continue.
            Results stay private on this computer. Export a file to keep a
            separate copy.
          </p>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (busy) return;
              void run(async () => {
                const sentences = splitSentences(text, source);
                if (!sentences.length)
                  throw new Error("Enter a story to translate.");
                if (
                  sentences.length > 500 ||
                  sentences.some((sentence) => sentence.length > 4000)
                )
                  throw new Error(
                    "Use up to 500 sentences, each no longer than 4,000 characters. Split a longer story into separate tasks.",
                  );
                const task = await client.translate({
                  sentences,
                  sourceLanguage: source,
                  targetLanguage: target,
                });
                setSelected(task.id);
              });
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                Source language
                <select
                  className={field}
                  value={source}
                  onChange={(event) => setSource(event.target.value)}
                >
                  {SUPPORTED_LANGUAGES.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2">
                Translate into
                <select
                  className={field}
                  value={target}
                  onChange={(event) => setTarget(event.target.value)}
                >
                  {SUPPORTED_LANGUAGES.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-2">
              Use a library text (optional)
              <select
                className={field}
                value=""
                onChange={(event) => {
                  const story = stories.find(
                    (item) => item.id === event.target.value,
                  );
                  if (story) setText(story.translations[source]!.join("\n\n"));
                }}
              >
                <option value="">Choose a text to copy into the editor</option>
                {stories.map((story) => (
                  <option key={story.id} value={story.id}>
                    {story.title} — {story.author}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2">
              Story
              <textarea
                className={`${field} min-h-48`}
                value={text}
                maxLength={100_000}
                onChange={(event) => setText(event.target.value)}
                required
              />
            </label>
            <p className="text-sm text-muted">
              Up to 500 sentences per task, each at most 4,000 characters. The
              exact source is saved with the task. Each sentence is translated
              separately; a model may miss context between sentences.
            </p>
            <button
              className={button}
              disabled={busy || !text.trim() || source === target}
            >
              Queue translation
            </button>
          </form>
          <section
            className="flex flex-col gap-3"
            aria-labelledby="tasks-heading"
          >
            <h2 id="tasks-heading" className="text-xl font-semibold">
              Translation queue
            </h2>
            {tasks.length === 0 && (
              <p className="text-sm text-muted">No local translations yet.</p>
            )}
            {tasks.map((task) => (
              <article
                key={task.id}
                className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4"
              >
                <h3 className="font-semibold">
                  {languageName(task.sourceLanguage)} →{" "}
                  {languageName(task.targetLanguage)}
                </h3>
                <p className="line-clamp-2 text-sm">{task.sentences[0]}</p>
                <p role="status" className="text-sm">
                  {task.status} · {task.result.length} / {task.sentences.length}{" "}
                  sentences
                </p>
                <progress
                  className="w-full"
                  aria-label="Translation progress"
                  value={task.result.length}
                  max={task.sentences.length}
                />
                {task.error && (
                  <p className="text-sm text-danger">{task.error}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    className={button}
                    onClick={() => setSelected(task.id)}
                  >
                    View sentences
                  </button>
                  {task.status === "completed" && (
                    <button className={button} onClick={() => setReading(task)}>
                      Read and listen
                    </button>
                  )}
                  {taskActions(task.status).map((action) => (
                    <button
                      className={button}
                      key={action}
                      disabled={busy}
                      onClick={() => {
                        if (
                          action === "remove" &&
                          !window.confirm(
                            "Delete this local task and its translation? Export a copy first if you need it.",
                          )
                        )
                          return;
                        void run(() => client.action(task.id, action));
                      }}
                    >
                      {action.charAt(0).toUpperCase() + action.slice(1)}
                    </button>
                  ))}
                  <button className={button} onClick={() => exportTask(task)}>
                    Export JSON
                  </button>
                </div>
              </article>
            ))}
          </section>
          {detail && (
            <section
              aria-labelledby="sentences-heading"
              className="flex flex-col gap-3"
            >
              <h2 id="sentences-heading" className="text-xl font-semibold">
                Sentence pairs
              </h2>
              <p className="text-sm text-muted">
                Machine translation · {detail.status}. Source order is
                preserved.
              </p>
              <ol className="divide-y divide-line">
                {detail.sentences.map((sentence, index) => (
                  <li key={index} className="flex flex-col gap-2 py-4">
                    <p lang={detail.sourceLanguage}>{sentence}</p>
                    <p lang={detail.targetLanguage} className="text-muted">
                      {detail.result[index] ?? "Waiting for translation…"}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
      {(error || queueError) && (
        <p role="alert" className="text-danger">
          {error || queueError}
        </p>
      )}
    </div>
  );
}
