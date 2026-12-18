# Local desktop translations

Open **Translate** in LinguaListen inside FreeAppStore Desktop. In desktop Home,
configure **Local AI**, select an installed Ollama model (or a local OpenAI-compatible
server), and allow LinguaListen. No model is downloaded by LinguaListen.

Choose source and target languages, then paste a story or copy a library text into
the editor. **Queue translation** saves its sentence list to the computer's durable
queue. The desktop translates one sentence at a time and checkpoints each completed
sentence. This can take as long as your model needs. Keep the desktop running; the
LinguaListen window may close. Quitting or sleeping suspends work, and reopening the
desktop recovers the queue.

**View sentences** shows the original beside each translated sentence. These are
machine translations, not verified editions. Sentence-by-sentence inference can lose
story context. Review the meaning before using a translation for learning. Pause,
resume, cancel and retry controls affect the selected task. Export JSON before
removing a task if you want a separate copy, including partial results.

Everything stays on this computer. There is no private task queue on FreeAppStore's
servers, automatic cloud-model fallback, automatic sharing, or phone/browser task
handoff in this first version. The file export can be carried to another device,
and completed tasks open in the normal reader with **Read and listen**. This uses
the task languages without changing your saved learning languages. Private text
uses offline device voices only (install an offline voice if unavailable); it is never submitted for public narration. File import and
adding private tasks to the public library are not supported yet.
Existing library stories and their translations are unchanged.

## Optional Settings feature

Open **Settings → Optional features → Local translations**. This desktop feature is not part of the main story menu. **Back to settings** returns to Settings, and closing Settings returns to the original reading or library URL. Existing `/translations` links remain usable and return through Settings.
