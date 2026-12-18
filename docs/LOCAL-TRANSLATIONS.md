# Local desktop translations

Open **Settings → Local translations** in LinguaListen. Install and run a local model with Ollama,
then use either the CLI worker or a desktop version with integrated Local AI.
LinguaListen never downloads a model.

## CLI worker on the existing desktop release

Keep FreeAppStore Desktop running on the same computer. Install/update the CLI:

```sh
npm install -g @freeappstore/cli@latest
```

Enter your exact installed model name on the Translate screen to display its
worker command, or replace `MODEL` here:

```sh
fas local-ai run --app lingualisten --provider ollama --endpoint http://127.0.0.1:11434 --model MODEL
```

Allow LinguaListen in the desktop's local AI bridge, then choose **Connect CLI
worker**. The app never opens that connection automatically. The connection
indicator reports off, connecting, connected or rejected. If rejected, allow the
app in desktop Home, disconnect and connect again.

The CLI discovers the desktop's existing local authentication automatically; no
login or token entry is needed. Advanced profiles may use `--desktop-user-data
PATH` and `--desktop-port PORT`. Press Ctrl-C to stop the worker with its
checkpoint retained.

The app's queue and sentence results stay in its local browser/desktop profile.
The worker claims a task and can continue after the app closes. Keep its terminal
running. It holds completed work locally until you reopen this app in the same
profile and explicitly connect again. Pause/cancel is checked on the next worker progress exchange while the app and
worker are connected; current inference may finish; stale results are rejected on reconnect.
Disconnecting prevents new handoffs but does not stop already claimed inference.
Sleep or quitting the worker suspends inference. There is no phone-to-computer
handoff. If the installed desktop supports integrated Local AI, LinguaListen uses
that native queue by default. Use the **Task queue** selector to return to your
existing CLI worker queue after a desktop update. Switching never deletes tasks
or automatically enables the connection; the queues remain separate.

## Integrated desktop queue

In a desktop release with Local AI support, configure **Local AI** in desktop
Home, select your installed model and allow LinguaListen. This queue is held by
the desktop and continues when the LinguaListen window closes. Keep the desktop
running; quitting or sleeping suspends work, and reopening recovers the queue.

## Queue and results

Choose source and target languages, then paste a story or copy a library text
into the editor. **Queue translation** saves its sentence list locally. Inference
translates one sentence at a time and checkpoints each completed sentence.

**View sentences** shows the original beside each translated sentence. These are
machine translations, not verified editions. Sentence-by-sentence inference can
lose story context. Review meaning before using a translation for learning. Pause,
resume, cancel and retry controls affect the selected task. Export JSON before
removing a task to keep a separate copy, including partial results.

Completed tasks open in the normal reader with **Read and listen**. This uses the
task languages without changing saved learning languages. Private text uses only
offline device voices (install an offline voice if unavailable); it never enters
public narration lookup. File import and adding private tasks to the public
library are not supported. Existing library stories and translations are unchanged.

There is no private task queue on FreeAppStore's servers, automatic cloud-model
fallback or automatic sharing. Browser and desktop app-profile queues remain
separate. Export files to keep copies outside the profile that submitted a task.

The reader uses the task language pair without changing saved preferences. It
labels private output as machine translation. Local task texts do not enter the
public catalogue, filters, favourites or history.

## Optional Settings feature

Open **Settings → Optional features → Local translations**. This feature is not
part of the main story menu. **Back to settings** returns to Settings, and closing
Settings returns to the original reading or library URL. Existing `/translations`
links remain usable and return through Settings.
