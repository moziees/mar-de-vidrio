#!/usr/bin/env python3
from bs4 import BeautifulSoup
from pathlib import Path
import json, re
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'Mar_de_Vidrio.html').read_text(errors='ignore'),'html.parser')
ids={};dups=[]
for x in soup.find_all(id=True):
 ids.setdefault(x['id'],0);ids[x['id']]+=1
for k,v in ids.items():
 if v>1:dups.append((k,v))
unnamed=[]
for b in soup.find_all('button'):
 name=' '.join(b.stripped_strings).strip() or b.get('aria-label') or b.get('title')
 if not name:unnamed.append(str(b)[:140])
unlabel=[]
label_for={x.get('for') for x in soup.find_all('label') if x.get('for')}
for i in soup.find_all(['input','select','textarea']):
 if i.get('type')=='hidden':continue
 if i.get('aria-label') or i.get('title') or i.get('id') in label_for or i.find_parent('label'):continue
 # placeholder is useful but not a full label: report, do not hard-fail
 unlabel.append(i.get('id') or i.get('name') or str(i)[:80])
css=(root/'Mar_de_Vidrio.html').read_text(errors='ignore')
report={'duplicate_ids':dups,'unnamed_buttons':unnamed,'controls_without_label':unlabel,'reduced_motion':'prefers-reduced-motion' in css,'focus_visible':':focus-visible' in css}
(root/'distribucion'/'ACCESIBILIDAD_ESTATICA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print('a11y',json.dumps({k:(len(v) if isinstance(v,list) else v) for k,v in report.items()},ensure_ascii=False))
if dups or unnamed: raise SystemExit(2)
