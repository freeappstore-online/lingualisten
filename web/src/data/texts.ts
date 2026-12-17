export type TextCategory = "poem" | "story" | "proverb" | "fable";

// Re-export language data so existing imports from "./texts" keep working
export { SUPPORTED_LANGUAGES, LANG_TO_LOCALE } from "./languages";

export interface BilingualSentence {
  learn: string; // language being learned
  known: string; // language the user knows
}

export interface BilingualText {
  id: string;
  title: string;
  author: string;
  category: TextCategory;
  sentences: BilingualSentence[];
  /** BCP-47 tag for the "learn" language */
  learnLang: string;
  /** BCP-47 tag for the "known" language */
  knownLang: string;
  /** True when both languages have a known/credited translation (not machine-generated) */
  hasKnownTranslation?: boolean;
}

// Built-in library — each text is stored in multiple language pairs.
// The app lets the user pick their pair from Settings; we ship a few
// popular pairs so the app works fully offline.

export interface TextSource {
  name: string;
  url: string;
  licenseUrl: string;
  license: string;
  note?: string;
}

export interface TranslationCredit {
  author?: string;
  translator?: string;
  url?: string;
  licenseUrl?: string;
  license?: string;
}

export interface TextTemplate {
  id: string;
  title: string;
  author: string;
  category: TextCategory;
  translations: Partial<Record<string, string[]>>; // lang-code → sentences
  /** Source publication / attribution info */
  source?: TextSource;
  /** Per-language translation credits */
  translationCredits?: Partial<Record<string, TranslationCredit>>;
}

export const TEXT_TEMPLATES: TextTemplate[] = [
  {
    id: "little-prince-1",
    title: "The Little Prince — Chapter 1",
    author: "Antoine de Saint-Exupéry",
    category: "story",
    translations: {
      en: [
        "Once when I was six years old I saw a magnificent picture in a book.",
        "It was a picture of a boa constrictor in the act of swallowing an animal.",
        "In the book it said: 'Boa constrictors swallow their prey whole, without chewing it.'",
        "After some work with a colored pencil I succeeded in making my first drawing.",
        "I showed my masterpiece to the grown-ups, and asked them whether the drawing frightened them.",
        "But they answered: 'Frighten? Why should any one be frightened by a hat?'",
        "My drawing was not a picture of a hat. It was a picture of a boa constrictor digesting an elephant.",
        "I had to choose another profession, so I learned to pilot airplanes.",
      ],
      fr: [
        "Lorsque j'avais six ans j'ai vu, une fois, une magnifique image.",
        "Ça représentait un serpent boa qui avalait un fauve.",
        "Il était écrit dans le livre : « Les serpents boas avalent leur proie tout entière, sans la mâcher. »",
        "Après quelques essais j'avais réussi à tracer mon premier dessin.",
        "Je montrai mon chef-d'œuvre aux grandes personnes et je leur demandai si mon dessin leur faisait peur.",
        "Elles me répondirent : « Pourquoi un chapeau ferait-il peur ? »",
        "Mon dessin ne représentait pas un chapeau. Il représentait un serpent boa qui digérait un éléphant.",
        "J'ai dû choisir un autre métier et j'ai appris à piloter des avions.",
      ],
      es: [
        "Cuando yo tenía seis años vi en un libro sobre la selva virgen una magnífica lámina.",
        "Representaba una serpiente boa que se tragaba a una fiera.",
        "En el libro se afirmaba: «Las serpientes boas se tragan su presa entera, sin masticarla.»",
        "Después de algunas meditaciones logré trazar mi primer dibujo.",
        "Mostré mi obra maestra a las personas mayores y les pregunté si mi dibujo les daba miedo.",
        "Me respondieron: «¿Por qué habría de asustar un sombrero?»",
        "Mi dibujo no representaba un sombrero, sino una serpiente boa que digería un elefante.",
        "Tuve que elegir otra profesión y aprendí a pilotear aviones.",
      ],
      de: [
        "Als ich sechs Jahre alt war, sah ich einmal ein wunderbares Bild.",
        "Es stellte eine Riesenschlange dar, die ein Tier verschlang.",
        "In dem Buch stand geschrieben: «Riesenschlangen verschlingen ihre Beute ganz, ohne sie zu kauen.»",
        "Nach einigen Versuchen gelang mir meine erste Zeichnung.",
        "Ich zeigte den Erwachsenen mein Meisterwerk und fragte sie, ob meine Zeichnung ihnen Angst mache.",
        "Sie antworteten mir: «Warum sollte ein Hut Angst machen?»",
        "Meine Zeichnung stellte keinen Hut dar, sondern eine Riesenschlange, die einen Elefanten verdaute.",
        "Ich musste einen anderen Beruf wählen und lernte, Flugzeuge zu steuern.",
      ],
      pt: [
        "Quando eu tinha seis anos, vi uma vez uma imagem magnífica num livro.",
        "Era uma imagem de uma cobra jiboia engolindo um animal.",
        "No livro dizia: «As cobras jiboias engolem a sua presa inteira, sem mastigá-la.»",
        "Depois de algumas tentativas consegui fazer meu primeiro desenho.",
        "Mostrei minha obra-prima às pessoas grandes e perguntei se meu desenho as assustava.",
        "Elas responderam: «Por que um chapéu assustaria alguém?»",
        "Meu desenho não era um chapéu. Era uma cobra jiboia digerindo um elefante.",
        "Tive que escolher outra profissão e aprendi a pilotar aviões.",
      ],
      it: [
        "Quando avevo sei anni vidi, in un libro sulla foresta vergine, una magnifica illustrazione.",
        "Rappresentava un serpente boa che inghiottiva una belva.",
        "Nel libro stava scritto: «I serpenti boa inghiottono la loro preda intera, senza masticarla.»",
        "Dopo qualche tentativo riuscii a fare il mio primo disegno.",
        "Mostrai il mio capolavoro alle persone grandi e chiesi loro se il disegno facesse paura.",
        "Mi risposero: «Perché un cappello dovrebbe fare paura?»",
        "Il mio disegno non rappresentava un cappello, ma un serpente boa che digeriva un elefante.",
        "Dovetti scegliere un'altra professione e imparai a pilotare gli aerei.",
      ],
    },
  },
  {
    id: "road-not-taken",
    title: "The Road Not Taken",
    author: "Robert Frost",
    category: "poem",
    translations: {
      en: [
        "Two roads diverged in a yellow wood,",
        "And sorry I could not travel both",
        "And be one traveler, long I stood",
        "And looked down one as far as I could",
        "To where it bent in the undergrowth.",
        "Then took the other, as just as fair,",
        "And having perhaps the better claim,",
        "Because it was grassy and wanted wear.",
        "I shall be telling this with a sigh",
        "Somewhere ages and ages hence:",
        "Two roads diverged in a wood, and I—",
        "I took the one less traveled by,",
        "And that has made all the difference.",
      ],
      fr: [
        "Deux routes divergeaient dans un bois doré,",
        "Et, navré de ne pouvoir les prendre toutes deux",
        "En étant un seul voyageur, longtemps je suis resté",
        "À regarder l'une d'elles aussi loin que je pouvais",
        "Jusqu'où elle se courbait dans les sous-bois.",
        "Puis j'ai pris l'autre, tout aussi belle,",
        "Et ayant peut-être le meilleur droit,",
        "Car elle était herbeuse et demandait à être foulée.",
        "Je le raconterai avec un soupir",
        "Quelque part dans des âges et des âges :",
        "Deux routes divergeaient dans un bois, et moi —",
        "J'ai pris celle qui était la moins fréquentée,",
        "Et cela a fait toute la différence.",
      ],
      es: [
        "Dos caminos divergían en un bosque amarillo,",
        "Y lamentando no poder tomar los dos",
        "Siendo un solo viajero, me quedé largo tiempo",
        "Mirando uno de ellos tan lejos como pude",
        "Hasta donde se perdía en la maleza.",
        "Luego tomé el otro, igualmente hermoso,",
        "Y con quizás mejor razón,",
        "Por ser herboso y querer ser pisado.",
        "Lo estaré contando con un suspiro",
        "En algún lugar dentro de muchos años:",
        "Dos caminos divergían en un bosque, y yo—",
        "Tomé el menos transitado,",
        "Y eso ha marcado toda la diferencia.",
      ],
      de: [
        "Zwei Wege trennten sich in einem gelben Wald,",
        "Und schade, dass ich nicht beide nehmen konnte",
        "Als ein Reisender, stand ich lange",
        "Und schaute einen so weit ich konnte",
        "Bis er sich im Unterholz bog.",
        "Dann nahm ich den anderen, genauso schön,",
        "Und vielleicht mit besserem Anspruch,",
        "Weil er grasig war und betreten werden wollte.",
        "Ich werde das mit einem Seufzer erzählen",
        "Irgendwo in Zeitaltern und Zeitaltern:",
        "Zwei Wege trennten sich in einem Wald, und ich—",
        "Ich nahm den weniger begangenen,",
        "Und das hat den ganzen Unterschied gemacht.",
      ],
      pt: [
        "Dois caminhos divergiam numa floresta amarela,",
        "E lamentando não poder percorrer os dois",
        "Sendo um só viajante, fiquei por muito tempo",
        "Olhando para um deles o mais longe que podia",
        "Até onde ele se curvava na vegetação.",
        "Depois tomei o outro, igualmente belo,",
        "E tendo talvez o melhor direito,",
        "Por ser gramado e querer ser pisado.",
        "Estarei contando isso com um suspiro",
        "Em algum lugar daqui a muitas eras:",
        "Dois caminhos divergiam numa floresta, e eu—",
        "Tomei o menos percorrido,",
        "E isso fez toda a diferença.",
      ],
      it: [
        "Due strade divergevano in un bosco giallo,",
        "E dispiaciuto di non poterle percorrere entrambe",
        "Essendo un solo viaggiatore, a lungo rimasi",
        "A guardare una di esse fin dove potevo",
        "Fino a dove si curvava nel sottobosco.",
        "Poi presi l'altra, altrettanto bella,",
        "E forse con miglior ragione,",
        "Perché era erbosa e chiedeva di essere calpestata.",
        "Lo racconterò con un sospiro",
        "Da qualche parte tra secoli e secoli:",
        "Due strade divergevano in un bosco, e io—",
        "Presi quella meno battuta,",
        "E questo ha fatto tutta la differenza.",
      ],
    },
  },
  {
    id: "tortoise-hare",
    title: "The Tortoise and the Hare",
    author: "Aesop",
    category: "fable",
    translations: {
      en: [
        "A hare one day ridiculed the short feet and slow pace of the tortoise.",
        "The tortoise replied: 'Though you be swift as the wind, I will beat you in a race.'",
        "The hare, believing this to be simply impossible, agreed to the proposal.",
        "They agreed that the fox should choose the course and fix the goal.",
        "On the day appointed for the race the two started together.",
        "The tortoise never for a moment stopped, but went on with a slow but steady pace.",
        "The hare lay down by the wayside and fell fast asleep.",
        "At last the hare woke up, and ran as fast as he could.",
        "But when he reached the goal, the tortoise had already won.",
        "Slow and steady wins the race.",
      ],
      fr: [
        "Un lièvre se moquait un jour des courtes pattes et de la lenteur de la tortue.",
        "La tortue répondit : « Bien que tu sois rapide comme le vent, je te battrai à la course. »",
        "Le lièvre, croyant cela simplement impossible, accepta la proposition.",
        "Ils convinrent que le renard choisirait le parcours et fixerait le but.",
        "Le jour fixé pour la course, les deux partirent ensemble.",
        "La tortue ne s'arrêta pas un seul instant, mais avança d'un pas lent mais régulier.",
        "Le lièvre se coucha au bord du chemin et s'endormit profondément.",
        "Enfin le lièvre se réveilla et courut aussi vite qu'il put.",
        "Mais quand il atteignit le but, la tortue avait déjà gagné.",
        "Lentement mais sûrement, on arrive au but.",
      ],
      es: [
        "Una liebre se burlaba un día de las cortas patas y el lento paso de la tortuga.",
        "La tortuga respondió: «Aunque seas rápida como el viento, te ganaré en una carrera.»",
        "La liebre, creyendo esto simplemente imposible, aceptó la propuesta.",
        "Acordaron que el zorro elegiría el recorrido y fijaría la meta.",
        "El día señalado para la carrera, los dos partieron juntos.",
        "La tortuga no se detuvo ni un momento, sino que avanzó con paso lento pero firme.",
        "La liebre se acostó al borde del camino y se quedó profundamente dormida.",
        "Por fin la liebre se despertó y corrió tan rápido como pudo.",
        "Pero cuando llegó a la meta, la tortuga ya había ganado.",
        "Despacio pero seguro, se llega lejos.",
      ],
      de: [
        "Ein Hase verspottete eines Tages die kurzen Beine und das langsame Tempo der Schildkröte.",
        "Die Schildkröte antwortete: «Obwohl du schnell wie der Wind bist, werde ich dich im Rennen schlagen.»",
        "Der Hase, der dies für schlicht unmöglich hielt, stimmte dem Vorschlag zu.",
        "Sie einigten sich, dass der Fuchs die Strecke wählen und das Ziel festlegen sollte.",
        "Am festgesetzten Tag für das Rennen starteten die beiden gemeinsam.",
        "Die Schildkröte hörte keinen Moment auf zu laufen, sondern ging mit langsamem, stetigem Schritt.",
        "Der Hase legte sich am Wegrand hin und schlief tief ein.",
        "Schließlich wachte der Hase auf und lief so schnell er konnte.",
        "Aber als er das Ziel erreichte, hatte die Schildkröte bereits gewonnen.",
        "Langsam und stetig gewinnt das Rennen.",
      ],
      pt: [
        "Uma lebre certa vez ridicularizou os pés curtos e o passo lento da tartaruga.",
        "A tartaruga respondeu: «Embora sejas rápida como o vento, vou te vencer numa corrida.»",
        "A lebre, achando isso simplesmente impossível, aceitou a proposta.",
        "Concordaram que a raposa escolheria o percurso e fixaria a meta.",
        "No dia marcado para a corrida, os dois partiram juntos.",
        "A tartaruga nunca parou por um momento, mas seguiu em frente com passo lento mas firme.",
        "A lebre deitou-se à beira do caminho e adormeceu profundamente.",
        "Por fim a lebre acordou e correu o mais rápido que pôde.",
        "Mas quando chegou à meta, a tartaruga já tinha vencido.",
        "Devagar e sempre, chega-se longe.",
      ],
      it: [
        "Una lepre un giorno derideva i piedi corti e il passo lento della tartaruga.",
        "La tartaruga rispose: «Sebbene tu sia veloce come il vento, ti batterò in una gara.»",
        "La lepre, ritenendo ciò semplicemente impossibile, accettò la proposta.",
        "Concordarono che la volpe avrebbe scelto il percorso e fissato il traguardo.",
        "Il giorno stabilito per la gara i due partirono insieme.",
        "La tartaruga non si fermò un solo momento, ma avanzò con passo lento ma costante.",
        "La lepre si sdraiò sul bordo della strada e si addormentò profondamente.",
        "Alla fine la lepre si svegliò e corse più veloce che poteva.",
        "Ma quando raggiunse il traguardo, la tartaruga aveva già vinto.",
        "Chi va piano, va sano e va lontano.",
      ],
    },
  },
  {
    id: "proverbs-wisdom",
    title: "Proverbs of the World",
    author: "Traditional",
    category: "proverb",
    translations: {
      en: [
        "A journey of a thousand miles begins with a single step.",
        "Actions speak louder than words.",
        "Every cloud has a silver lining.",
        "The early bird catches the worm.",
        "Where there is a will, there is a way.",
        "Better late than never.",
        "Two heads are better than one.",
        "Practice makes perfect.",
        "Honesty is the best policy.",
        "Time heals all wounds.",
      ],
      fr: [
        "Un voyage de mille lieues commence par un seul pas.",
        "Les actes parlent plus fort que les mots.",
        "Après la pluie, le beau temps.",
        "L'avenir appartient à ceux qui se lèvent tôt.",
        "Vouloir, c'est pouvoir.",
        "Mieux vaut tard que jamais.",
        "Deux avis valent mieux qu'un.",
        "C'est en forgeant qu'on devient forgeron.",
        "L'honnêteté est la meilleure politique.",
        "Le temps guérit toutes les blessures.",
      ],
      es: [
        "Un viaje de mil millas comienza con un solo paso.",
        "Las acciones hablan más que las palabras.",
        "No hay mal que por bien no venga.",
        "Al que madruga, Dios le ayuda.",
        "Querer es poder.",
        "Más vale tarde que nunca.",
        "Dos cabezas piensan mejor que una.",
        "La práctica hace al maestro.",
        "La honestidad es la mejor política.",
        "El tiempo cura todas las heridas.",
      ],
      de: [
        "Eine Reise von tausend Meilen beginnt mit einem einzigen Schritt.",
        "Taten sprechen lauter als Worte.",
        "Auf Regen folgt Sonnenschein.",
        "Der frühe Vogel fängt den Wurm.",
        "Wo ein Wille ist, ist auch ein Weg.",
        "Besser spät als nie.",
        "Zwei Köpfe denken besser als einer.",
        "Übung macht den Meister.",
        "Ehrlichkeit ist die beste Politik.",
        "Die Zeit heilt alle Wunden.",
      ],
      pt: [
        "Uma jornada de mil milhas começa com um único passo.",
        "Ações falam mais alto que palavras.",
        "Depois da tempestade vem a bonança.",
        "Deus ajuda quem cedo madruga.",
        "Querer é poder.",
        "Antes tarde do que nunca.",
        "Duas cabeças pensam melhor do que uma.",
        "A prática leva à perfeição.",
        "A honestidade é a melhor política.",
        "O tempo cura todas as feridas.",
      ],
      it: [
        "Un viaggio di mille miglia inizia con un solo passo.",
        "I fatti parlano più delle parole.",
        "Dopo la pioggia viene il sereno.",
        "Il mattino ha l'oro in bocca.",
        "Volere è potere.",
        "Meglio tardi che mai.",
        "Due teste pensano meglio di una.",
        "La pratica rende perfetti.",
        "L'onestà è la migliore politica.",
        "Il tempo guarisce tutte le ferite.",
      ],
    },
  },
];

/** Build a BilingualText from a template + two language codes */
export function buildBilingualText(
  template: TextTemplate,
  learnLang: string,
  knownLang: string
): BilingualText | null {
  const learnSentences = template.translations[learnLang];
  const knownSentences = template.translations[knownLang];
  if (!learnSentences || !knownSentences) return null;
  if (learnSentences.length !== knownSentences.length) return null;

  const sentences: BilingualSentence[] = learnSentences.map((learn, i) => ({
    learn,
    known: knownSentences[i] ?? "",
  }));

  return {
    id: `${template.id}-${learnLang}-${knownLang}`,
    title: template.title,
    author: template.author,
    category: template.category,
    sentences,
    learnLang,
    knownLang,
    hasKnownTranslation: true,
  };
}
