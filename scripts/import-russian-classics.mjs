// Complete source editions, intentionally not guessed bilingual passage alignments.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(new URL('../web/package.json',import.meta.url));
const {Window}=require('happy-dom');
const root=new URL('../',import.meta.url);
const hash=s=>createHash('sha256').update(s).digest('hex');
const clean=s=>s.replace(/\s+/gu,' ').trim();
const window=new Window();
const plain=s=>{const e=window.document.createElement('div');e.innerHTML=s;return e.textContent;};
const raw=await readFile(new URL('scripts/sources/russian-classics-wikisource.json',root),'utf8');
const pages=JSON.parse(raw);
const titles={ 'Филипок':['Filipok','Leo Tolstoy'], 'Прыжок':['The Jump','Leo Tolstoy'], 'Лев и собачка':['The Lion and the Dog','Leo Tolstoy'], 'Смерть чиновника':['The Death of a Government Clerk','Anton Chekhov',1883], 'Лошадиная фамилия':['A Horsey Name','Anton Chekhov',1885], 'Злоумышленник':['A Malefactor','Anton Chekhov',1885], 'Хамелеон':['A Chameleon','Anton Chekhov',1884], 'Тоска':['Misery','Anton Chekhov',1886], 'Ванька':['Vanka','Anton Chekhov',1886], 'Толстый и тонкий':['Fat and Thin','Anton Chekhov',1883], 'Красная Шапочка':['Little Red Riding Hood','Brothers Grimm'] };
function templateEnd(s,start=0){let depth=0;const re=/{{|}}/g;re.lastIndex=start;for(let m;(m=re.exec(s));){depth+=m[0]==='{{'?1:-1;if(!depth)return re.lastIndex;}throw Error('Unclosed template');}
function removeNotes(s){for(let i;(i=s.indexOf('{{Примечание ВТ'))>=0;)s=s.slice(0,i)+s.slice(templateEnd(s,i));return s.replace(/{{примечания ВТ}}/g,'').replace(/{{эпиграф2\|([\s\S]*?)}}/g,'$1');}
const result=[];
for(const page of pages){
 const revision=page.revisions[0], rawText=revision.slots.main.content;
 const title=Object.keys(titles).find(t=>page.title.startsWith(t));if(!title)throw Error(page.title);
 const [englishTitle,author,firstPublished]=titles[title];
 let body=rawText.slice(templateEnd(rawText));
 body=body.split(/==\s*Примечания|\[\[Категория/)[0];
 body=removeNotes(body).replace(/<ref\b[^>]*>[\s\S]*?<\/ref>|<ref\b[^>]*\/>/g,'').replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,'$2').replace(/\[\[([^\]]+)\]\]/g,'$1').replace(/''/g,'');
 if(/{{|}}|\[\[/.test(body))throw Error('Unresolved markup '+page.title);
 const paragraphs=body.split(/\n\s*\n/).map(p=>clean(plain(p))).filter(Boolean);
 if(paragraphs.length<2||paragraphs.join(' ').split(/\s+/u).length>3000)throw Error('Unexpected story length '+title);
 const url=`https://ru.wikisource.org/w/index.php?oldid=${revision.revid}`;
 const translator=author==='Brothers Grimm'?'P. N. Polevoy (editor of the Russian translation)':undefined;
 const note='Complete Russian source edition. Public-domain original text; Wikisource transcription attribution and CC BY-SA terms retained. Modern editorial notes and navigation excluded. English title is a catalogue aid, not an aligned English translation.';
 result.push({id:`classic-russian-${author==='Leo Tolstoy'?'tolstoy':author==='Anton Chekhov'?'chekhov':'grimm'}-${hash(page.title).slice(0,8)}`,title:englishTitle,author,category:'story',translations:{ru:paragraphs},translationCredits:{ru:{title,author, ...(translator?{translator}:{}),url,license:'Public-domain text; Wikisource transcription CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',note}},publication:{...(firstPublished?{firstPublished}:{}),editionLabel:author==='Brothers Grimm'?'P. N. Polevoy Russian collection, 1895':'Russian Wikisource source edition; bibliography retained in pinned transcription',sourceUrl:url},source:{name:'Russian Wikisource public-domain classics',url,license:'Public-domain text; transcription CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',note}});
}
const html=await readFile(new URL('scripts/sources/tolstoy-pg38025.html.snapshot',root),'utf8');window.document.body.innerHTML=html;
for(const e of window.document.querySelectorAll('.pagenum,.figcenter,.caption'))e.remove();
const selection=['THE LION AND THE MOUSE','THE FOX AND THE GRAPES','THE WOLF AND THE LAMB','THE TWO COMPANIONS','THE THREE HERMITS','LITTLE GIRLS WISER THAN OLD PEOPLE','THE TWO BROTHERS AND THE GOLD','ILYÁS'];
for(const title of selection){
 const heading=[...window.document.querySelectorAll('h2,h3')].find(e=>clean(e.textContent)===title||clean(e.textContent)===title+' 1884');if(!heading)throw Error('Heading absent '+title);
 const ps=[];for(let e=heading.nextElementSibling;e&&!/^H[23]$/.test(e.tagName);e=e.nextElementSibling){if(e.tagName==='P')ps.push(clean(e.textContent));else if(e.querySelectorAll('p').length)ps.push(...[...e.querySelectorAll('p')].map(p=>clean(p.textContent)));}
 const paragraphs=ps.filter(Boolean);const words=paragraphs.join(' ').split(/\s+/u).length;if(words<20||words>3000)throw Error(title+' '+words);
 const url='https://www.gutenberg.org/ebooks/38025';const display=title.toLowerCase().replace(/(^|\s)\p{L}/gu,m=>m.toUpperCase());
 const note='Complete standalone work from Leo Wiener’s 1904 source edition. No passage alignment with the separately imported Russian editions is asserted.';
 result.push({id:`classic-russian-tolstoy-en-${hash(title).slice(0,8)}`,title:display,author:'Leo Tolstoy',category:selection.indexOf(title)<4?'fable':'story',translations:{en:paragraphs},translationCredits:{en:{title:display,author:'Leo Tolstoy',translator:'Leo Wiener',url,license:'Public domain in the USA',licenseUrl:'https://www.gutenberg.org/policy/license.html',note}},publication:{editionYear:1904,editionLabel:'Dana Estes & Company, Leo Wiener translation, 1904',sourceUrl:url},source:{name:'Project Gutenberg: Fables for Children and Moral Tales',url,license:'Public domain in the USA',licenseUrl:'https://www.gutenberg.org/policy/license.html',note}});
 console.log(title,words,paragraphs.at(-1).slice(-80));
}
// One explicitly requested assistant sample, pinned to this exact English edition.
const sampleRaw=await readFile(new URL('scripts/sources/assistant-sample-fox-grapes.json',root),'utf8');
const sample=JSON.parse(sampleRaw);
const sampleText=result.find(t=>t.id===sample.workId);
if(!sampleText||JSON.stringify(sampleText.translations.en)!==JSON.stringify(sample.sourcePassages)||
 hash(JSON.stringify(sampleText.translations.en))!==sample.sourceSha256||
 sample.translations.length!==sample.sourcePassages.length||sample.translations.some(p=>!p.trim()))throw Error('Assistant sample does not match its pinned English source');
sampleText.translations.zh=sample.translations;
sampleText.translationCredits.zh={title:'狐狸与葡萄',author:sampleText.author,
 translator:'GPT-6 / OpenAI assistant, AI-assisted modern Mandarin sample',
 url:'https://github.com/freeappstore-online/lingualisten/blob/main/scripts/sources/assistant-sample-fox-grapes.json',
 license:sample.provenance.license,licenseUrl:sample.provenance.licenseUrl,
 note:'Translated directly from the exact Leo Wiener 1904 English passages, one source unit per Mandarin unit. AI-assisted sample; not human-reviewed. Source text, SHA-256 and model provenance are retained in the linked sample. This is not a historical Mandarin edition or a platform translation run.'};
await writeFile(new URL('web/src/data/russianClassics.json',root),JSON.stringify(result,null,2)+'\n');
await writeFile(new URL('scripts/sources/russian-classics-provenance.json',root),JSON.stringify({sources:[{file:'assistant-sample-fox-grapes.json',sha256:hash(sampleRaw)},{file:'russian-classics-wikisource.json',sha256:hash(raw),revisions:pages.map(p=>({title:p.title,revision:p.revisions[0].revid}))},{file:'tolstoy-pg38025.html.snapshot',sha256:hash(html),url:'https://www.gutenberg.org/cache/epub/38025/pg38025-images.html'}],entries:result.map(t=>({id:t.id,title:t.title,language:Object.keys(t.translations)[0],paragraphs:Object.values(t.translations)[0].length,sha256:hash(JSON.stringify(t.translations))}))},null,2)+'\n');
console.log('Imported',result.length,'complete source editions.');
