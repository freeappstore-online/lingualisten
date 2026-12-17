import { expect, it } from "vitest";
import archivedData from "./catalogue.json";
import { TEXT_TEMPLATES } from "./texts";
import { catalogueMetadata } from "./catalogueMetadata";

it("preserves narrator input while adding evidence-backed browsing metadata", () => {
  const before = JSON.stringify(TEXT_TEMPLATES);
  const metadata = TEXT_TEMPLATES.map(catalogueMetadata);
  expect(JSON.stringify(TEXT_TEMPLATES)).toBe(before);
  const historicalChinese = TEXT_TEMPLATES.filter((t) =>
    t.id.startsWith("aesop-linshu-"),
  ).length;
  expect(metadata.filter((m) => m.author === "Aesop")).toHaveLength(
    312 + historicalChinese,
  );
  expect(metadata.filter((m) => m.labels.includes("Classics"))).toHaveLength(
    313 +
      TEXT_TEMPLATES.filter((t) => t.id.startsWith("classic-")).length +
      historicalChinese,
  );
  expect(
    metadata.every(
      (m) =>
        !m.origin ||
        (m.origin.sourceUrl.startsWith("https://") && !!m.origin.basis),
    ),
  ).toBe(true);
});
it("uses explicit cultural attribution rather than language, nationality or setting", () => {
  const archivedStorybooks = archivedData as import("./texts").TextTemplate[];
  const find = (id: string) =>
    catalogueMetadata([...TEXT_TEMPLATES, ...archivedStorybooks].find((t) => t.id === id)!);
  expect(find("asp-0006").origin?.label).toBe("Ghana");
  expect(find("asp-0024").origin?.label).toBe("Mozambique");
  expect(find("asp-0039").origin?.kind).toBe("region");
  expect(find("asp-0072").origin?.label).toBe("Zulu tradition");
  expect(find("asp-0001").origin).toBeUndefined();
  expect(find("asp-0010").origin).toBeUndefined(); // Animals of Uganda names a setting, not provenance.
  expect(find("tortoise-hare").origin?.kind).toBe("culture");
  expect(find("road-not-taken").origin?.label).toBe(
    "United States (publication)",
  );
});
