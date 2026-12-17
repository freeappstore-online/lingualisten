# Author profiles and images

Every canonical catalogue author/credited tradition has a profile and an all-language works list. An attribution to a tradition or a combined author credit is not treated as a securely identified individual. Where no verified biography is available, the profile says so. Biographical summaries are original short paraphrases; evidence links are included in each profile in `web/src/data/authors.ts`.

Sources include the Academy of American Poets (Frost), University of Edinburgh (Aesop and uncertainty about his identity), Encyclopedia of Science Fiction (Saki), BBC (Wilde), GRIMMWELT Kassel (Grimm), Royal Danish Library (Andersen), Uganda Christian University's repository (Gulere), African Storybook and Storybooks Canada (limited source-credit notes for Nafula and Machoga). Missing publication dates remain unknown. Source edition years are separate from first publication years and do not imply that the individual story first appeared in that year.

## Bundled portraits

Images are resized to at most480×600 pixels for the application; credit, source and license links remain visible in author profiles and story details. No unknown author's appearance is invented. These four public-domain portraits total about150KB, are local assets and can be cached for offline use.

- `authors/wilde.jpg`: Napoleon Sarony, *Oscar Wilde*,1882. [Metropolitan Museum of Art object283247](https://www.metmuseum.org/art/collection/search/283247), [Open Access policy](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access). The collection API reports `isPublicDomain:true`; original image: `https://images.metmuseum.org/CRDImages/ph/web-large/DP136272.jpg`.
- `authors/saki.jpg`: photograph published in *The War Illustrated*,31July1915, photographer unrecorded. [Wikimedia Commons file and public-domain record](https://commons.wikimedia.org/wiki/File:Hector_Hugh_Munro.jpg).
- `authors/grimm.jpg`: Elisabeth Jerichau-Baumann, double portrait of Jacob and Wilhelm Grimm,1855. [Wikimedia Commons file and public-domain record](https://commons.wikimedia.org/wiki/File:Grimm.jpg).
- `authors/andersen.jpg`: Thora Hallager, photograph of Hans Christian Andersen,1869. [Wikimedia Commons file and public-domain record](https://commons.wikimedia.org/wiki/File:Hans_Christian_Andersen_by_Thora_Hallager_1869.jpg).

The application's MIT code license does not replace source-text or image attribution. Portraits are pictures of the credited authors, not illustrations of events in the stories.

## Country browsing

Authors opens a country index with catalogue-author counts and a separate **Country not recorded / traditions** group. Selecting a country loads every currently catalogued author in that group across all languages (not every author in the world). **All authors** retains an ungrouped complete directory. Search matches names, biography text and country names; the selected country and search survive profile and Settings navigation. Country controls remain in the sticky search area for long lists.

Country connections are explicit author metadata in `authors.ts`, never inferred from translation language, story setting, publisher location or source-text country labels. They describe documented literary/biographical associations, not a claim about citizenship or current political borders. Multiple connections are supported without duplicate author rows within a group. Initially sourced associations are Denmark (Andersen, Royal Danish Library), Germany (Grimm, GRIMMWELT Kassel), Ireland (Wilde, BBC biography), United Kingdom (Saki, Encyclopedia of Science Fiction), United States (Frost, Academy of American Poets), and Uganda (Gulere's professional/literary association with Uganda Christian University, explicitly not a citizenship assertion). Those existing evidence links and a short country note appear on each profile. Saki's association is British literary identity, not his birthplace in present-day Myanmar. Aesop's uncertain ancient identity is not assigned a modern nationality. Remaining individual/combined credits and traditions remain reachable in the unrecorded group until biographical evidence is established; no nationalities are fabricated for them.
