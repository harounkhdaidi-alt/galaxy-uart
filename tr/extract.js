const fs=require('fs'),vm=require('vm');const S=__dirname+'/../src/';
const set=new Set();const add=s=>{if(s&&typeof s==='string'&&/[a-zA-ZÀ-ÿ]/.test(s))set.add(s);};
// 1) T("...") literals in js
for(const f of ['app.js','nor.js','db.js','kb.js','mes.js','photos.js']){const src=fs.readFileSync(S+f,'utf8');
  const re=/\bT\(\s*"((?:[^"\\]|\\.)*)"/g;let m;while((m=re.exec(src)))add(JSON.parse('"'+m[1]+'"'));
  const re2=/\bT\(\s*'((?:[^'\\]|\\.)*)'/g;while((m=re2.exec(src)))add(m[1]);
  // T(test ? "a" : "b")
  for(let i=src.indexOf('T(');i>=0;i=src.indexOf('T(',i+2)){if(/[\w$.]/.test(src[i-1]||'')||src[i+2]==='"'||src[i+2]==="'")continue;
    let d=1,k=i+2,arg='';for(;k<src.length&&d;k++){const c=src[k];if(c==='"'){const j=k;do{k++;if(src[k]==='\\')k++;}while(src[k]!=='"');arg+=src.slice(j,k+1);continue;}if(c==='('||c==='{'||c==='[')d++;if(c===')'||c==='}'||c===']')d--;if(d===1&&c===',')break;arg+=c;}
    for(const x of arg.matchAll(/(?:[?:]|\|\|)\s*("(?:[^"\\]|\\.)*")/g))add(JSON.parse(x[1]));}}
// 2) data values
const ctx={T:(s)=>s,console};vm.createContext(ctx);
const code=['db.js','kb.js','mes.js','photos.js'].map(f=>fs.readFileSync(S+f,'utf8')).join('\n')+';this.X={ZONES,FAMILIES,SYS_STATE,SYS_HINT,OS_STATE,UPCAUSE,DEVPM,BOARDS,CONSO,SYMPTOMS,ZONE_STEPS,FUSE_ROLE,MES,ETATS,MSRC,HD_NOM,PH_PTS,PH_FACES,verdict,hdVerdict};';
vm.runInContext(code,ctx);const X=ctx.X;
Object.keys(X.ZONES).forEach(add);Object.values(X.SYS_STATE).forEach(add);Object.values(X.SYS_HINT).forEach(add);
[0,1,5,0x10,0x20,0x40,0x41,0x50,0xC0,0xFF].forEach(v=>add(X.OS_STATE(v)));add("OS éteint");
Object.values(X.UPCAUSE).forEach(add);Object.values(X.DEVPM).forEach(add);Object.values(X.BOARDS).forEach(b=>add(b.n));
Object.values(X.CONSO).forEach(c=>add(c.lbl));Object.values(X.SYMPTOMS).forEach(c=>add(c.lbl));Object.values(X.ZONE_STEPS).flat().forEach(add);
const famCodes=['80801120','808011F7','80801504','80801640','E1000000','E2000000','80050000','80060000','80800099','80830099','80871099','80870099','80880000','80890000','808A0050','808B0001','808C0001','808D0009','808E0009','808F0009','80900001','80910002','80C00199','80D00102','B0000001','C0010303','C00B0303','C0990303','E3000000','01234567','80802205','80930110'];
for(const c of famCodes){const f=X.FAMILIES.find(f=>f.re.test(c));if(!f)continue;const v=f.v(c);v.forEach(add);if(f.n)add(f.n);add(typeof f.t==='function'?f.t(c):f.t);}
add("Code inconnu de la base");add("Noter le code avec la révision de carte et le symptôme, et l'ajouter dans « Mes notes ».");
["SoC principal (I2C)","SoC principal (I2C SB-TSI)","SoC principal (SB-RMI)","mémoire flash série (NOR)","contrôleur VRM","PMIC du sous-système","contrôleur SSD","potentiomètre","PCIe","PMIC du SSD","encodeur HDMI","contrôleur PD USB-C","multiplexeur USB/DP","redriver USB-C"].forEach(add);
["Arrêt fatal demandé par le système","Contrôleur SSD : réponse de commande en erreur","Contrôleur SSD (famille 8087)","Contrôleur SSD : démarrage EAP","Contrôleur SSD : démarrage EFC (alimentation ou court)","Chien de garde du contrôleur SSD","Erreur USB Type-C","Arrêt thermique","Communication avec l'EAP (contrôleur SSD)","Communication SMCU (SSD ↔ EMC, TPM)","Arrêt fatal avec code additionnel","Événement de l'EMC (southbridge)","Bluetooth du module Wi-Fi : erreur USB","Erreur du bus Sonics","Erreur interne du southbridge (rare)","Code hors format : probablement une lecture corrompue","Erreur interne (rare) — attribuée par certains au contrôleur VRM XDPE","confirmé","probable","à confirmer","Journal","Résultat de l'essai","Codes capturés en direct","Journal lu dans la NOR","Journal collé"].forEach(add);
// mesures guidées : textes, puis verdicts rendus pour toutes les valeurs possibles
Object.values(X.FUSE_ROLE).forEach(add);Object.values(X.ETATS).forEach(e=>add(e.l));Object.values(X.MSRC).forEach(s=>add(s[0]));Object.values(X.HD_NOM).forEach(add);X.PH_PTS.forEach(add);Object.values(X.PH_FACES).forEach(add);
["bon","ouvert","masse","Bon","Mauvais","À comparer"].forEach(add);
const VAL=["OL",0,.01,.03,.1,.2,.3,.4,.5,.6,.7,.75,.8,.85,.9,1,1.1,1.2,1.3,1.7,1.9,2.2,2.5,3,3.2,3.5,4,4.7,5,5.6,8,11,12,14,30,60,200,2e3,1e5];
X.MES.forEach(m=>{add(m.n);(typeof m.ou==='string'?[m.ou]:Object.values(m.ou)).forEach(add);add(m.ok);if(m.autre)add(m.autre[2]);[m,...Object.values(m.puces||{})].forEach(p=>{add(p.att);if(p.entre)add(p.entre[1]);add(p.trop);});
  [m.bas,m.haut].forEach(b=>{if(b)(typeof b[0]==='string'?[b[0]]:Object.values(b[0])).forEach(add);});
  if(!m.g)VAL.forEach(v=>{const r=X.verdict(m,v);if(typeof r.t==='string')add(r.t);add(r.mot);});});
for(let p=1;p<20;p++)VAL.forEach(v=>[{},{H1:.8,H3:.8,H4:.8,H6:.8,H7:.8,H9:.8,H10:.8,H12:.8,H15:.65,H16:.65}].forEach(mes=>add(X.hdVerdict(p,v,mes).t)));
// scenarios names
const app=fs.readFileSync(S+'app.js','utf8');let m;const rn=/\bn:"([^"]+)"/g;while((m=rn.exec(app)))add(m[1]);
// 3) static template
const tpl=fs.readFileSync(S+'index.tpl.html','utf8').replace(/<style>[\s\S]*?<\/style>/,'').replace(/<script>[\s\S]*?<\/script>/g,'');
tpl.replace(/<([a-z0-9]+)[^>]*\sdata-html[^>]*>([\s\S]*?)<\/\1>/g,(x,t,inner)=>{add(inner.trim());return '';});
const noHtml=tpl.replace(/<([a-z0-9]+)[^>]*\sdata-html[^>]*>[\s\S]*?<\/\1>/g,'');
noHtml.replace(/>([^<>]+)</g,(x,t)=>{t=t.trim();if(t&&!/^[\s·—?]*$/.test(t))add(t.replace(/\s+/g,' '));return x;});
noHtml.replace(/(placeholder|title)="([^"]+)"/g,(x,a,v)=>{add(v);return x;});
const arr=[...set].filter(s=>!/^(Galaxy UART Pro|PS5|SoC|EAP|USB|PCIe|UART|LF|CR\+LF|OK|errlog 0|errlog 1|Kiban|MAC LAN|MAC Wi-Fi|Slim|Wi-Fi|HDMI-CEC|HDMI|APU|SSD|VRM|TPM|NOR|USB-C)$/.test(s));
// Ajout en fin de liste seulement : les numéros existants (clés de t1.json à t9.json) ne bougent jamais.
const old=fs.existsSync(__dirname+'/strings.json')?JSON.parse(fs.readFileSync(__dirname+'/strings.json','utf8')):[];
const fresh=arr.filter(s=>!old.includes(s));
fs.writeFileSync(__dirname+'/strings.json',JSON.stringify(old.concat(fresh),null,0));
console.log(old.length+fresh.length,'textes,',fresh.length,'nouveaux à traduire');fresh.forEach((s,i)=>console.log(old.length+i,s));
