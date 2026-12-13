import csv,json,re,sys
areas=[r['area'] for r in csv.DictReader(open('src/docs/backend-cut-plan/data/areas.csv',encoding='utf-8'))]
raw=open(sys.argv[1],encoding='utf-8').read()
bs=chr(92)
raw=raw.replace(bs+'n','\n').replace(bs+'"','"')
desc={}
for line in re.findall(r'^\|.*\|\s*$',raw,re.M):
    cells=[c.strip() for c in line.strip().strip('|').split('|')]
    if len(cells)<2: continue
    n=cells[0].strip('`').split('/')[-1]
    d=cells[1]
    if n in areas and n not in desc and not re.fullmatch(r'[\d.,\s~%]+',d) and len(d)>8 and not d.startswith('['):
        desc[n]=cells[1:]
print('missing',[a for a in areas if a not in desc])
json.dump(desc,open('out/area-desc.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
for a in areas:
    if a in desc: print(a,'|',' || '.join(x[:70] for x in desc[a]))
