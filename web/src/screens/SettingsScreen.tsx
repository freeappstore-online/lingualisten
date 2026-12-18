import { usePlaybackRateMigration } from "../hooks/usePlaybackRateMigration";
import { ProfilePage, useSetting } from "@freeappstore/sdk/ui";
import type { FreeAppStore } from "@freeappstore/sdk";
import { PREFERENCES } from "../settings";
import { SUPPORTED_LANGUAGES } from "../data/texts";
import {
  matchingDeviceVoices,
  selectDeviceVoice,
  useDeviceVoices,
  useDeviceVoicePreferences,
} from "../hooks/useDeviceVoices";
const field =
  "min-h-11 w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2 text-ink";
export function SettingsScreen({
  app,
  about,
  onLocalTranslations,
}: {
  app: FreeAppStore;
  about: string;
  onLocalTranslations?: () => void;
}) {
  const speedError = usePlaybackRateMigration();
  const [learn] = useSetting<string>("learnLang");
  const [known] = useSetting<string>("knownLang");
  const device = useDeviceVoices();
  const preferences = useDeviceVoicePreferences();
  return (
    <ProfilePage
      app={app}
      appName="LinguaListen"
      settings={PREFERENCES}
      about={about}
    >
      {onLocalTranslations && (
        <section className="mb-4 rounded-xl border border-line bg-panel p-4" aria-labelledby="optional-features-heading">
          <h2 id="optional-features-heading" className="font-semibold">Optional features</h2>
          <p className="mt-2 text-sm text-muted">Create private machine translations with a model on your computer.</p>
          <button type="button" className="mt-2 min-h-11 text-accent underline" onClick={onLocalTranslations}>Local translations</button>
        </section>
      )}
      {speedError && (
        <p role="alert" className="mb-4 text-danger">
          {speedError}
        </p>
      )}
      <section
        className="mb-4 flex min-w-0 flex-col gap-4 rounded-xl border border-line bg-panel p-4"
        aria-labelledby="voices-heading"
      >
        <h2 id="voices-heading" className="font-semibold">
          Device voices
        </h2>
        {[...new Set([learn, known])].map((language) => {
          const name =
            SUPPORTED_LANGUAGES.find((l) => l.code === language)?.nativeName ??
            language;
          const voices = matchingDeviceVoices(device.voices, language);
          const choice = preferences.choices[language] ?? "";
          return (
            <label
              className="flex min-w-0 flex-col gap-2 text-sm"
              key={language}
            >
              {name}
              <select
                aria-label={`${name} voice`}
                value={choice}
                className={field}
                onChange={(e) =>
                  preferences.saveChoice(language, e.target.value)
                }
              >
                <option value="">
                  Automatic
                  {selectDeviceVoice(device.voices, language)?.name
                    ? ` — ${selectDeviceVoice(device.voices, language)?.name}`
                    : ""}
                </option>
                {choice && !voices.some((v) => v.voiceURI === choice) && (
                  <option value={choice}>Saved voice unavailable</option>
                )}
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} · {v.lang}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
        {preferences.error && (
          <p role="alert" className="text-danger">
            {preferences.error}
          </p>
        )}
        <p className="text-sm text-muted">
          Installed device voices are used while shared recordings are pending.
          Try another voice if pronunciation is unclear.
        </p>
        {(learn === "ru" || known === "ru") && (
          <p className="text-sm text-muted">
            Russian currently uses an installed device voice. Shared Russian
            narration is not yet supported. If no Russian voice is listed,
            install one in your device’s language settings, then reload.
          </p>
        )}
      </section>
    </ProfilePage>
  );
}
