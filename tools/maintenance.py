"""Conservative Leonida maintenance core. Python 3.10+, standard library only."""
import argparse, json, re, zipfile, pathlib, datetime, unicodedata
from urllib.parse import urlparse
P=pathlib.Path
START='/*DATEN*/'; END='/*ENDE*/'
FIELDS={'orte':('n','r','t'),'tipps':('thema','t'),'glitches':('n','t'),'bugs':('n','loesung'),'verpassbar':('n','t'),'autos':('titel','text'),'lager':('titel','text'),'jagd':('t',),'patches':('inhalt',)}
def decode(s):
    a = s.index(START) + len(START)
    start = a + len(s[a:]) - len(s[a:].lstrip())
    d, end = json.JSONDecoder().raw_decode(s, start)
    b = end + len(s[end:]) - len(s[end:].lstrip())
    if not s.startswith(END, b):
        raise ValueError("invalid end marker after JSON data")
    return d, start, end

def encode(s,d):
    _,a,b=decode(s); return s[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+s[b:]

def norm(s): return ' '.join(re.findall(r'\w+',unicodedata.normalize('NFKC',s).casefold()))
def key(k,r):
    if k=='orte': return r['id']
    if k=='patches': return (r['version'],r['datum'],r['plattform'])
    return norm(r[FIELDS[k][0]]) if k!='tipps' else norm(r['thema']+' '+r['t'])
def read_site(site):
    if site.is_file():
        with zipfile.ZipFile(site) as z: return [z.read(n).decode('utf-8') for n in ('nachtrag.js','lage.js')]
    return [(site/n).read_bytes().decode('utf-8') for n in ('nachtrag.js','lage.js')]
def audit(n,l):
    issues=[]; ids=set(); sources=n['quellen']; counts={k:len(n[k]) for k in FIELDS}
    for k in FIELDS:
        seen=set()
        for r in n[k]:
            v=key(k,r)
            if v in seen: issues.append(f'duplicate candidate {k}: {v}')
            seen.add(v)
            if k=='orte': ids.add(r['id'])
            for f in FIELDS[k]:
                if not r.get(f) or not r.get('en',{}).get(f): issues.append(f'translation {k}: {v}/{f}')
            for q in r.get('src',[]):
                if q not in sources: issues.append(f'external or unknown source {q}: {v}')
    return {'version':n['version'],'counts':counts,'sources':len(sources),'lage_records':len(l),'findings':issues,'scope':'Nachtrag only; external base IDs and sources require full site check'}
def plan(n,l,b):
    if not isinstance(b, dict) or set(b) != {'batch_id', 'date', 'sources', 'entries'}:
        raise ValueError('batch must contain batch_id, date, sources and entries')
    if not isinstance(b['sources'], dict) or not isinstance(b['entries'], dict):
        raise ValueError('sources and entries must be objects')
    if not re.fullmatch(r'[A-Za-z0-9._-]+',b['batch_id']): raise ValueError('invalid batch id')
    datetime.date.fromisoformat(b['date'])
    if b['batch_id'] in n['importiert']: raise ValueError('batch already imported')
    for q,s in b['sources'].items():
        if not re.fullmatch(r'[A-Za-z0-9._-]+', q) or q in ('__proto__', 'constructor', 'prototype'):
            raise ValueError('invalid source ID')
        if not isinstance(s, dict) or any(not isinstance(s.get(f), str) or not s[f].strip() for f in ('name', 'url', 'grade', 'accessed', 'evidence')):
            raise ValueError('incomplete source')
        u=urlparse(s['url'])
        if u.scheme!='https' or not u.hostname: raise ValueError('invalid URL')
        if s['grade'] not in ('A','B'): raise ValueError('source not approved')
        datetime.date.fromisoformat(s['accessed'])
        value={'name':s['name'],'url':s['url']}
        if q in n['quellen'] and n['quellen'][q]!=value: raise ValueError('source collision')
        n['quellen'][q]=value
    added={}
    for k,rows in b['entries'].items():
        if k not in FIELDS: raise ValueError('unsupported section')
        if not isinstance(rows, list): raise ValueError('section must be a list')
        seen={key(k,r) for r in n[k]}
        for r in rows:
            if not isinstance(r, dict): raise ValueError('entry must be an object')
            src = r.get('src')
            if not isinstance(src, list) or not src or any(not isinstance(q, str) or q not in b['sources'] for q in src):
                raise ValueError('missing batch evidence')
            if not isinstance(r.get('en'), dict): raise ValueError('missing bilingual text')
            if any(not isinstance(r.get(f),str) or not r[f].strip() or not isinstance(r.get('en',{}).get(f),str) or not r['en'][f].strip() for f in FIELDS[k]): raise ValueError('missing bilingual text')
            if any(f in r for f in ('p','g','at')): raise ValueError('coordinates/references require separate verified integration')
            if k=='orte': raise ValueError('new places require full-site ID/category checks; not supported in v0.2')
            if k=='patches':
                if any(not isinstance(r.get(f), str) or not r[f].strip() for f in ('version', 'datum', 'plattform')):
                    raise ValueError('incomplete patch identity')
                datetime.date.fromisoformat(r['datum'])
            v=key(k,r)
            if v in seen: raise ValueError(f'duplicate: {v}')
            seen.add(v); n[k].append(dict(r,neu=b['date'])); added[k]=added.get(k,0)+1
    if not added: raise ValueError('empty batch')
    n['importiert'].append(b['batch_id']); return added

def main():
    p=argparse.ArgumentParser(); p.add_argument('command',choices=['inventory','plan']); p.add_argument('--site',type=P,required=True); p.add_argument('--batch',type=P); p.add_argument('--output',type=P); a=p.parse_args()
    s,t=read_site(a.site); n=decode(s)[0]; l=decode(t)[0]
    if a.command=='inventory': result=audit(n,l)
    else:
        if not a.batch: p.error('--batch required')
        result={'added':plan(n,l,json.loads(a.batch.read_text(encoding='utf-8'))),'status':'preview only; no files modified'}
    out=json.dumps(result,ensure_ascii=False,indent=2)
    if a.output:
        site, output = a.site.resolve(), a.output.resolve()
        if output == site or site in output.parents:
            p.error('--output must be outside source tree')
        with output.open('x', encoding='utf-8') as report:
            report.write(out + '\n')
    else:
        print(out)
if __name__=='__main__': main()
