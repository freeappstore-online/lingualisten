#!/usr/bin/env python3
"""Import CC BY short texts from pinned Global Storybooks Markdown snapshots."""
import argparse, json, re, subprocess, tempfile
from pathlib import Path

SOURCES = {
    'asp-source': 'b5c3d5b2266ad936e5f20fa878e839b32b02b4ba',
    'global-asp': '37aa41c3bf929b09adaebbefb763d8c6770ff2bf',
}
LANGUAGES = ('en', 'fr', 'es', 'de', 'pt', 'it', 'zh', 'ru')
MAX_WORDS = 1000

def parse(path, repo, revision):
    raw = path.read_text(encoding='utf-8')
    if not re.search(r'^\* License: \[CC-BY\]\s*$', raw, re.M):
        return None
    # The compact file marker omits the version; the language index carries
    # the actual per-story licence. Prefer it over the repository default.
    index = path.parent / 'README.md'
    row = next((line for line in index.read_text(encoding='utf-8').splitlines()
                if re.match(r'^'+re.escape(path.name[:4])+r'\s*\|', line)), '') if index.exists() else ''
    license_match = re.search(r'\[CC[- ]BY\]\((https?://creativecommons\.org/licenses/by/(3\.0|4\.0)/)\)', row)
    if row and not license_match:
        # Conflicting NC/SA index entries cannot be silently imported as CC BY.
        return None
    if not license_match and repo != 'global-asp':
        raise ValueError(f'Missing explicit per-story license for {path}')
    license_url = license_match.group(1) if license_match else 'https://creativecommons.org/licenses/by/4.0/'
    license_version = license_match.group(2) if license_match else '4.0'
    blocks = re.split(r'^##\s*$', raw, flags=re.M)
    pages = [re.sub(r'\s+', ' ', block).strip() for block in blocks[1:]
             if block.strip() and not block.lstrip().startswith('* License:')]
    if not pages or sum(len(page.split()) for page in pages) > MAX_WORDS:
        return None
    def meta(key):
        match = re.search(r'^\* '+key+r':\s*(.+)$', raw, re.M)
        return match.group(1).strip() if match else ''
    title = blocks[0].lstrip('#').strip()
    if not title or not meta('Text'):
        raise ValueError(f'Missing title/author in {path}')
    credit = {'title': title, 'author': meta('Text'),
              'url': f'https://github.com/global-asp/{repo}/blob/{revision}/{path.parent.name}/{path.name}',
              'license': f'CC BY {license_version}', 'licenseUrl': license_url}
    if meta('Translation'):
        credit['translator'] = meta('Translation')
    return pages, credit

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-root', type=Path, help='Directory containing pinned asp-source and global-asp git checkouts')
    parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1]/'web/src/data/catalogue.json')
    args=parser.parse_args()
    with tempfile.TemporaryDirectory() as temp:
        root=args.source_root or Path(temp)
        if not args.source_root:
            for repo, rev in SOURCES.items():
                subprocess.run(['git','clone','--quiet',f'https://github.com/global-asp/{repo}.git',str(root/repo)],check=True)
                subprocess.run(['git','-C',str(root/repo),'checkout','--quiet',rev],check=True)
        stories={}
        for repo, rev in SOURCES.items():
            actual=subprocess.check_output(['git','-C',str(root/repo),'rev-parse','HEAD'],text=True).strip()
            if actual != rev:
                raise ValueError(f'{repo}: expected {rev}, got {actual}')
            for lang in LANGUAGES:
                for path in sorted((root/repo/lang).glob('*.md')):
                    parsed=parse(path,repo,rev)
                    if parsed:
                        stories.setdefault(path.name[:4],{}).setdefault(lang,parsed)
        result=[]
        for number, translations in sorted(stories.items()):
            base='en' if 'en' in translations else next(iter(translations))
            pages, credit=translations[base]
            aligned={lang:value for lang,value in translations.items() if len(value[0])==len(pages)}
            result.append({'id':f'asp-{number}','title':credit['title'],'author':credit['author'],
                           'category':'story','translations':{lang:v[0] for lang,v in aligned.items()},
                           'translationCredits':{lang:v[1] for lang,v in aligned.items()},
                           'source':{'name':'African Storybook / Global Storybooks','url':credit['url'],
                                     'license':credit['license'],'licenseUrl':credit['licenseUrl'],
                                     'note':'Text only. Source page boundaries preserved as listening passages; no new translations or illustrations.'}})
        args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        print(f'Imported {len(result)} short stories; '+', '.join(f'{lang}: {sum(lang in r["translations"] for r in result)}' for lang in LANGUAGES))
if __name__=='__main__': main()
