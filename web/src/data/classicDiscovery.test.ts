import { expect, it } from "vitest";
import { TEXT_TEMPLATES, type TextTemplate } from "./texts";
import { catalogueSearchText, classicDiscoveryRank, normalizeCatalogueSearch } from "./classicDiscovery";

it("finds source title variants through familiar aliases without inventing translations", () => {
  for (const [source, alias] of [["Snow-white", "Snow White"], ["Little Briar-Rose", "Sleeping Beauty"], ["Little Red-Cap", "Little Red Riding Hood"]]) {
    const text: TextTemplate = {id:"classic-grimm-test", title:source, author:"Brothers Grimm",category:"story",translations:{en:["Original."]}};
    expect(catalogueSearchText(text)).toContain(normalizeCatalogueSearch(alias));
    expect(text.translations.zh).toBeUndefined();
  }
  const otherTale:TextTemplate={id:"separate-tale",title:"Snow-white and Rose-red",author:"Brothers Grimm",category:"story",translations:{en:["A different tale."]}};
  expect(catalogueSearchText(otherTale)).not.toContain("sleeping beauty");
});

it("ranks available Russian famous editions in the first page alongside global classics", () => {
  const sorted=[...TEXT_TEMPLATES].sort((a,b)=>classicDiscoveryRank(a,"ru")-classicDiscoveryRank(b,"ru")).slice(0,24);
  for (const title of ["Filipok", "A Chameleon", "Vanka", "Fat and Thin"])
    expect(sorted.some(text=>text.title===title && text.translations.ru)).toBe(true);
  expect(sorted.some(text=>text.author==="Brothers Grimm")).toBe(true);
});

it("recognises historical Chinese credits and promotes readable famous Chinese editions", () => {
  const base=TEXT_TEMPLATES.find(t=>t.author==="Brothers Grimm" && t.id.startsWith("classic-grimm-"))!;
  const chinese:TextTemplate={...base,title:"Sleeping Beauty · historical Chinese edition",author:"Brothers Grimm",category:"story",translations:{zh:["古译。"]},translationCredits:{zh:{title:"玫瑰花萼 · Sleeping Beauty",author:"Brothers Grimm",url:"https://example.test",license:"Public domain",licenseUrl:"https://example.test"}}};
  const english:TextTemplate={...chinese,title:"Little Briar-Rose",translations:{en:["Original."]},translationCredits:undefined};
  expect(catalogueSearchText(chinese)).toContain(normalizeCatalogueSearch("Little Briar-Rose"));
  expect(classicDiscoveryRank(chinese,"zh")).toBeLessThan(classicDiscoveryRank(english,"zh"));
  expect(chinese.translations.en).toBeUndefined();
});
