import os,re,csv,sys,collections
S=sys.argv[1]; src=S+'/src'
files=[]
for r,d,f in os.walk(src):
    if '.git' in r.split(os.sep): continue
    for x in f: files.append(os.path.relpath(os.path.join(r,x),src).replace(chr(92),'/'))
tok=re.compile(r'[A-Za-z0-9_][A-Za-z0-9_.\-]*\.[A-Za-z0-9]{1,6}')
refs=collections.defaultdict(set)
textext=None
for p in files:
    fp=src+'/'+p
    try:
        if os.path.getsize(fp)>3_000_000: continue
        b=open(fp,'rb').read()
        if b'\0' in b[:2000]: continue
        t=b.decode('utf8','ignore')
    except: continue
    for m in set(tok.findall(t)): refs[m].add(p)
def kind(p):
    b=os.path.basename(p)
    if p.startswith('docs/') or p.endswith('.md'): return 'doc'
    if '.test.' in b or b.startswith('test') or '/tests/' in p or '.Tests/' in p: return 'test'
    return 'code'
cands=[p for p in files if p.split('/')[0] in('scripts','tools','deploy') and os.path.splitext(p)[1] in('.sh','.mjs','.py','.ps1','.js','.cjs','.c','.service','.timer','.yml','.yaml','.json','.txt')]
rows=[]
for p in cands:
    b=os.path.basename(p); stem=re.split(r'[.]',b)[0].replace('test-','').replace('_','-')
    rs=refs.get(b,set())-{p}
    own=set(); other=collections.defaultdict(set)
    for r in rs:
        rb=os.path.basename(r).replace('_','-')
        if stem in rb and ('test' in rb) : own.add(r)
        elif os.path.dirname(r)==os.path.dirname(p) and stem==re.split(r'[.]',rb)[0] : own.add(r)
        else: other[kind(r)].add(r)
    if other['code']: c='code/CI'
    elif other['test']: c='other-test-only'
    elif other['doc']: c='docs-only'
    elif own: c='own-test-only'
    else: c='unreferenced'
    rows.append([p,c,len(other['code']),len(other['test']),len(other['doc']),len(own),';'.join(sorted(other['code'])[:3])])
with open(S+'/out/scripts-refs.csv','w',newline='') as f:
    w=csv.writer(f);w.writerow(['path','class','code','test','doc','own','code_examples']);w.writerows(rows)
c=collections.Counter((r[0].split('/')[0],r[1]) for r in rows)
for k,v in sorted(c.items()):print(k,v)
