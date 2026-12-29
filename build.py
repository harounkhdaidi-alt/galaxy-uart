import pathlib,json
S=pathlib.Path('src');r=lambda n:(S/n).read_text(encoding='utf-8')
strings=json.load(open('tr/strings.json',encoding='utf-8'))
tr={}
for f in sorted(pathlib.Path('tr').glob('t[0-9].json')): tr.update(json.load(open(f,encoding='utf-8')))
D={'en':{},'pt':{},'es':{}};missing=[]
for i,s in enumerate(strings):
    t=tr.get(str(i))
    if not t: missing.append((i,s));continue
    for k,v in zip(['en','pt','es'],t): D[k][s]=v
# placeholder sanity
import re
bad=[(s,k) for k in D for s,v in D[k].items() if sorted(re.findall(r'\{\w+\}',s))!=sorted(re.findall(r'\{\w+\}',v)) and not re.search(r'\{F\d',s)]
bad2=[(s,k) for k in D for s,v in D[k].items() if re.findall(r'\{F[\d,]+\}',s)!=re.findall(r'\{F[\d,]+\}',v)]
print('missing',len(missing),[m[0] for m in missing]);print('placeholder issues',bad[:5],bad2[:5])
trjs='I18N.en='+json.dumps(D['en'],ensure_ascii=False)+';\nI18N.pt='+json.dumps(D['pt'],ensure_ascii=False)+';\nI18N.es='+json.dumps(D['es'],ensure_ascii=False)+';\n'
js=r('i18n.js')+trjs
h=r('index.tpl.html').replace('/*CSS*/',r('app.css')).replace('<script>/*DB*/</script>','<script>'+js+'</script>\n<script>/*DB*/</script>').replace('/*DB*/',r('db.js')+'\n'+r('db_en.js')).replace('/*KB*/',r('kb.js')).replace('/*SEQ*/',r('seq.js')).replace('/*APP*/',r('nor.js')+'\n'+r('mes.js')+'\n'+r('photos.js')+'\n'+r('app.js'))
(pathlib.Path('.')/'index.html').write_text(h,encoding='utf-8');print('size',len(h))
