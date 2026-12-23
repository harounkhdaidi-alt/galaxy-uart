const fs=require('fs'),vm=require('vm');const S=__dirname+'/../src/';
const set=new Set();const add=s=>{if(s&&typeof s==='string'&&/[a-zA-ZÀ-ÿ]/.test(s))set.add(s);};
// 1) T("...") literals in js
for(const f of ['app.js','nor.js','db.js','kb.js']){const src=fs.readFileSync(S+f,'utf8');
  const re=/\bT\(\s*"((?:[^"\\]|\\.)*)"/g;let m;while((m=re.exec(src)))add(JSON.parse('"'+m[1]+'"'));
  const re2=/\bT\(\s*'((?:[^'\\]|\\.)*)'/g;while((m=re2.exec(src)))add(m[1]);}
// 2) data values
const ctx={T:(s)=>s,console};vm.createContext(ctx);
const code=['db.js','kb.js'].map(f=>fs.readFileSync(S+f,'utf8')).join('\n')+';this.X={ZONES,FAMILIES,SYS_STATE,SYS_HINT,OS_STATE,UPCAUSE,DEVPM,BOARDS,CONSO,SYMPTOMS,ZONE_STEPS,FUSE_ROLE};';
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
// scenarios names
const app=fs.readFileSync(S+'app.js','utf8');let m;const rn=/\bn:"([^"]+)"/g;while((m=rn.exec(app)))add(m[1]);
// 3) static template
const tpl=fs.readFileSync(S+'index.tpl.html','utf8').replace(/<style>[\s\S]*?<\/style>/,'').replace(/<script>[\s\S]*?<\/script>/g,'');
tpl.replace(/<([a-z0-9]+)[^>]*\sdata-html[^>]*>([\s\S]*?)<\/\1>/g,(x,t,inner)=>{add(inner.trim());return '';});
const noHtml=tpl.replace(/<([a-z0-9]+)[^>]*\sdata-html[^>]*>[\s\S]*?<\/\1>/g,'');
noHtml.replace(/>([^<>]+)</g,(x,t)=>{t=t.trim();if(t&&!/^[\s·—?]*$/.test(t))add(t.replace(/\s+/g,' '));return x;});
noHtml.replace(/(placeholder|title)="([^"]+)"/g,(x,a,v)=>{add(v);return x;});
const arr=[...set].filter(s=>!/^(Galaxy UART Pro|PS5|SoC|EAP|USB|PCIe|UART|LF|CR\+LF|OK|errlog 0|errlog 1|Kiban|MAC LAN|MAC Wi-Fi|Slim|Wi-Fi|HDMI-CEC|HDMI|APU|SSD|VRM|TPM|NOR|USB-C)$/.test(s));
// Ajout en fin de liste seulement : les numéros existants (clés de t1…t5.json) ne bougent jamais.
const old=fs.existsSync(__dirname+'/strings.json')?JSON.parse(fs.readFileSync(__dirname+'/strings.json','utf8')):[];
const fresh=arr.filter(s=>!old.includes(s));
fs.writeFileSync(__dirname+'/strings.json',JSON.stringify(old.concat(fresh),null,0));
console.log(old.length+fresh.length,'textes,',fresh.length,'nouveaux à traduire');fresh.forEach((s,i)=>console.log(old.length+i,s));
