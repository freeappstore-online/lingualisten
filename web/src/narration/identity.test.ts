import { expect, it } from "vitest";
import { narrationKey } from "./identity";

it("deduplicates NFC/trim-equivalent text with a reproducible SHA-256 job key", async () => {
  expect(await narrationKey(" Bonjour ")).toBe("s1-9172e8eec99f144f72eca9a568759580edadb2cfd154857f07e657569493bc44");
  expect(await narrationKey(" e\u0301 ")).toBe(await narrationKey("é"));
  expect(await narrationKey("Hello!")).not.toBe(await narrationKey("Hello?"));
});
