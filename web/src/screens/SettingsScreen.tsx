import { ProfilePage, useSetting } from "@freeappstore/sdk/ui";
import type { FreeAppStore } from "@freeappstore/sdk";
import { PREFERENCES } from "../settings";
import { TEXT_TEMPLATES, SUPPORTED_LANGUAGES } from "../data/texts";
import { catalogueMetadata } from "../data/catalogueMetadata";
import {
  matchingDeviceVoices,
  selectDeviceVoice,
  useDeviceVoices,
  useDeviceVoicePreferences,
} from "../hooks/useDeviceVoices";
const field =
  "min-h-11 w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2 text-ink";
function Filter({
  setting,
  label,
  options,
}: {
  setting: string;
  label: string;
  options: { value: string; label: string }[];
}) {
  const [value, setValue] = useSetting<string>(setting);
  return (
    <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
      {label}
      <select
        aria-label={label}
        className={field}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      >
        {!options.some((o) => o.value === value) && (
          <option value={value}>
            {value} (not available in this language)
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
export function SettingsScreen({
  app,
  about,
}: {
  app: FreeAppStore;
  about: string;
}) {
  const [learn] = useSetting<string>("learnLang");
  const [known] = useSetting<string>("knownLang");
  const device = useDeviceVoices();
  const preferences = useDeviceVoicePreferences();
  const available = TEXT_TEMPLATES.filter((t) => t.translations[learn]);
  const metadata = available.map(catalogueMetadata);
  const values = (items: string[]) =>
    [...new Set(items)].sort().map((value) => ({ value, label: value }));
  return (
    <ProfilePage
      app={app}
      appName="LinguaListen"
      settings={PREFERENCES}
      about={about}
    >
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
      </section>
      <section
        className="mb-4 flex min-w-0 flex-col gap-4 rounded-xl border border-line bg-panel p-4"
        aria-labelledby="library-settings"
      >
        <h2 id="library-settings" className="font-semibold">
          Library filters
        </h2>
        <Filter
          setting="filterCoverage"
          label="Translation"
          options={[
            { value: "bilingual", label: "With known-language translation" },
            { value: "all", label: "All in learning language" },
          ]}
        />
        <Filter
          setting="filterType"
          label="Type"
          options={[
            { value: "all", label: "All types" },
            ...Object.entries({
              story: "Short story",
              fable: "Fable",
              poem: "Poem",
              proverb: "Proverbs",
            }).map(([value, label]) => ({ value, label })),
          ]}
        />
        <Filter
          setting="filterLength"
          label="Length"
          options={[
            { value: "all", label: "All lengths" },
            { value: "tiny", label: "Up to 100 words / Chinese characters" },
            { value: "brief", label: "101–300 words / Chinese characters" },
          ]}
        />
        <Filter
          setting="filterAuthor"
          label="Author"
          options={[
            { value: "all", label: "All authors" },
            ...values(metadata.map((m) => m.author)),
          ]}
        />
        <Filter
          setting="filterLabel"
          label="Label"
          options={[
            { value: "all", label: "All labels" },
            ...values(metadata.flatMap((m) => m.labels)),
          ]}
        />
        <Filter
          setting="filterOrigin"
          label="Country / cultural origin"
          options={[
            { value: "all", label: "All origins" },
            ...[
              ...new Map(
                metadata.flatMap((m) =>
                  m.origin ? [[m.origin.id, m.origin] as const] : [],
                ),
              ).values(),
            ].map((o) => ({ value: o.id, label: o.label })),
            { value: "unknown", label: "Origin not recorded" },
          ]}
        />
      </section>
    </ProfilePage>
  );
}
