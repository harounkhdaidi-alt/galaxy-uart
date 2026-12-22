/* ===== Éditeur de NOR sécurisé =====
   Structure vérifiée sur des dumps réels ; sources : PS5 NOR Modifier (TheCod3r et contributeurs),
   NOR Studio (gmorb), ps5-hdmi-tool (MeoWDev-MOD), PS5-HDMI-Converter (InfinityGames). Code réécrit pour Galaxy UART.
   Principe : on ne modifie jamais le fichier d'origine, on n'écrit que ce qu'on sait, et on montre chaque octet changé. */
const NORL={
  SIZE:0x200000, BACKUP:0x3000,
  F:{BOARD:[0x1C4000,8],LAN:[0x1C4020,6],FLAG:[0x1C7010,4],MB_SN:[0x1C7200,16],SN:[0x1C7210,17],SKU:[0x1C7230,32],KIBAN:[0x1C7250,16],WIFI:[0x1C73C0,18],FW:[0x1C8C30,8]},
  ID1:[0x1C4000,0x1C4200,0x1C41FE], ID2:[0x1C4200,0x1C49C0,0x1C49BE], HDMI_AT:0x1C4062,
  SLB2:[["EMC IPL A",0x4000],["EMC IPL B",0x82000],["USB PDC A",0x100000],["USB PDC B",0x110000]],
  FLAGS:{"22020101":["orig","disc"],"22030101":["orig","digital"],"22010101":["slim",""],"A2010101":["pro",""]}
};
const hx=(n,w=2)=>n.toString(16).toUpperCase().padStart(w,"0");
const hexb=(u,sep=" ")=>[...u].map(b=>hx(b)).join(sep);
function nstr(u,o,l){let s="";for(let i=0;i<l;i++){const c=u[o+i];if(c===0||c===0xFF)break;if(c<32||c>126)return s+"?";s+=String.fromCharCode(c);}return s;}
function pageSum(u,r){let s=0;for(let o=r[0];o<r[1];o+=2)s=(s+u[o]+(u[o+1]<<8))&0xFFFF;return s;}
function fixPage(u,r){const at=r[2],cur=u[at]|(u[at+1]<<8),rest=(pageSum(u,r)-cur)&0xFFFF,v=(0x10000-rest)&0xFFFF;u[at]=v&255;u[at+1]=v>>8;}
const hasBackup=u=>u.length>=0x1CA240&&!u.subarray(0x1C7200+NORL.BACKUP,0x1C7240+NORL.BACKUP).every(b=>b===0xFF);
function norInfo(u){
  const F=NORL.F,flag=hexb(u.subarray(F.FLAG[0],F.FLAG[0]+4),""),fam=NORL.FLAGS[flag]||["?",""];
  const board=u.subarray(F.BOARD[0],F.BOARD[0]+8);
  const wifi=[0,6,12].map(k=>hexb(u.subarray(F.WIFI[0]+k,F.WIFI[0]+k+6),":"));
  return {size:u.length,flag,family:fam[0],edition:fam[1],serial:nstr(u,F.SN[0],F.SN[1]),mobo:nstr(u,F.MB_SN[0],F.MB_SN[1]),sku:nstr(u,F.SKU[0],F.SKU[1]),
    kiban:nstr(u,F.KIBAN[0],13),lan:hexb(u.subarray(F.LAN[0],F.LAN[0]+6),":"),wifi,board:board.every(b=>b===0xFF)?"?":`EDM-0${board[2]}x`,boardRaw:hexb(board),
    hdmi:u[NORL.HDMI_AT]===1?"Realtek RTD2175P":u[NORL.HDMI_AT]===0xFF?"Panasonic MN864739":"? ("+hx(u[NORL.HDMI_AT])+")",hdmiByte:u[NORL.HDMI_AT],
    slot:u[0x1000]===0x80?"B":u[0x1000]===0?"A":"?",backup:hasBackup(u),sum1:pageSum(u,NORL.ID1),sum2:pageSum(u,NORL.ID2)};
}
const famName=f=>({orig:"PS5 (Fat)",slim:"PS5 Slim",pro:"PS5 Pro"})[f]||T("inconnue");
function norChecks(u,i){
  const c=[],ok=(t)=>c.push(["ok",t]),warn=(t)=>c.push(["warn",t]),bad=(t)=>c.push(["bad",t]);
  u.length===NORL.SIZE?ok(T("Taille 2 Mo")):bad(T("Taille inattendue : {n} octets (2 097 152 attendus)",{n:u.length}));
  let ff=0;for(let k=0;k<u.length;k+=97)if(u[k]===0xFF)ff++;if(ff>u.length/97*0.98)bad(T("Dump presque vide (que des FF) : la lecture a échoué"));
  nstr(u,0,32)==="SONY COMPUTER ENTERTAINMENT INC."?ok(T("En-tête Sony présent")):bad(T("En-tête Sony absent à l'adresse 0"));
  const slb=NORL.SLB2.filter(([,o])=>nstr(u,o,4)==="SLB2");slb.length===4?ok(T("Conteneurs firmware intacts (EMC A/B, USB PDC A/B)")):warn(T("{n}/4 conteneurs firmware valides",{n:slb.length}));
  i.family!=="?"?ok(T("Famille reconnue : {f}",{f:famName(i.family)})):bad(T("Drapeau de console inconnu ({f}) : dump abîmé ?",{f:i.flag}));
  i.serial?ok(T("Numéro de série présent")):warn(T("Numéro de série absent"));
  /^[A-Z]FI-/.test(i.sku)?ok(T("Modèle présent : {m}",{m:i.sku})):warn(T("Modèle non reconnu"));
  u[0x1C4000]===0x30?ok(T("Octet d'en-tête d'identité correct (0x30)")):bad(T("Octet 0x1C4000 = {v} au lieu de 0x30 : souvent une puce qui lâchait pendant la lecture (trois bips)",{v:"0x"+hx(u[0x1C4000])}));
  i.sum1===0?ok(T("Somme de contrôle du bloc d'identité correcte")):bad(T("Somme de contrôle du bloc d'identité fausse : la console fera trois bips"));
  i.sum2===0?ok(T("Somme de contrôle de la 2e page d'identité correcte")):bad(T("Somme de contrôle de la 2e page fausse"));
  const w=[0,6,12].map(k=>{let v=0;for(let j=0;j<6;j++)v=v*256+u[NORL.F.WIFI[0]+k+j];return v;});
  (w[1]===w[0]+1&&w[2]===w[0]+2)?ok(T("Bloc MAC Wi-Fi cohérent (X, X+1, X+2)")):warn(T("Bloc MAC Wi-Fi incohérent ou vide"));
  if(i.family==="orig"&&i.edition){const l=(i.sku.match(/^[A-Z]FI-\d{4}([A-Z])/)||[])[1];if(l&&((l==="A")!==(i.edition==="disc")))warn(T("Le drapeau dit {e} mais le modèle finit par {l}",{e:i.edition,l}));}
  return c;
}
/* Construit le nouveau fichier à partir des modifications choisies */
function norApply(src,ed){
  const u=new Uint8Array(src),notes=[],F=NORL.F,bk=hasBackup(src);
  const put=(o,bytes,both=true)=>{u.set(bytes,o);if(both&&bk&&o>=0x1C7000&&o<0x1C8000)u.set(bytes,o+NORL.BACKUP);};
  if(ed.restore){const o=ed.restore.u,picked=ed.restore.items;
    const copy=(k,r)=>{if(picked.has(k)){put(r[0],o.subarray(r[0],r[0]+r[1]));}};
    copy("serial",F.SN);copy("mobo",F.MB_SN);copy("sku",F.SKU);copy("kiban",F.KIBAN);copy("wifi",F.WIFI);
    if(picked.has("block")){const b=o.slice(0x1C4000,0x1C4040);if(b[0]!==0x30&&u[0x1C4000]===0x30){b[0]=0x30;notes.push(T("Octet d'en-tête corrompu dans l'original : 0x30 conservé"));}u.set(b,0x1C4000);}
    notes.push(T("Identité recopiée depuis {f} : {n} élément(s)",{f:ed.restore.name,n:picked.size}));}
  if(ed.edition){const flag=ed.edition==="disc"?[0x22,0x02,0x01,0x01]:[0x22,0x03,0x01,0x01];put(F.FLAG[0],flag);
    const sku=nstr(u,F.SKU[0],F.SKU[1]),m=sku.match(/^([A-Z]FI-\d{4})([A-Z])(.*)$/);
    if(m){const ns=m[1]+(ed.edition==="disc"?"A":"B")+m[3];put(F.SKU[0],new TextEncoder().encode(ns));notes.push(T("Modèle {a} → {b}",{a:sku,b:ns}));}
    notes.push(T("Édition → {e}",{e:ed.edition==="disc"?T("Disque"):T("Numérique")}));}
  if(ed.fixHdr){u[0x1C4000]=0x30;notes.push(T("Octet 0x1C4000 → 0x30"));}
  if(ed.fixSum){fixPage(u,NORL.ID1);fixPage(u,NORL.ID2);notes.push(T("Sommes de contrôle recalculées"));}
  const diffs=[];let cur=null;for(let k=0;k<u.length;k++){if(u[k]!==src[k]){if(cur&&k===cur.end)cur.end++;else{cur={start:k,end:k+1};diffs.push(cur);}}}
  return {out:u,diffs,notes,sumsOk:pageSum(u,NORL.ID1)===0&&pageSum(u,NORL.ID2)===0};
}

let NE={u:null,name:"",info:null,ed:{}};
function norEditorOpen(u,name){NE={u,name,info:norInfo(u),ed:{}};renderNorEditor();}
function renderNorEditor(){
  const el=$("#norEdit");if(!NE.u){el.innerHTML="";return;}
  const i=NE.info,chk=norChecks(NE.u,i),r=norApply(NE.u,NE.ed);
  const row=(k,v)=>`<b>${k}</b><span class="code">${esc(v||"—")}</span>`;
  const ico={ok:"✅",warn:"⚠️",bad:"❌"};
  el.innerHTML=`<div class="grid2"><div class="card"><h3 style="margin-top:0">${T("Identité de la console")}</h3><div class="kv">
   ${row(T("Famille"),famName(i.family)+(i.edition?" · "+(i.edition==="disc"?T("Disque"):T("Numérique")):""))}${row(T("Modèle"),i.sku)}${row(T("Série console"),i.serial)}${row(T("Série carte"),i.mobo)}
   ${row("Kiban",i.kiban)}${row(T("Carte"),i.board)}${row("MAC LAN",i.lan)}${row("MAC Wi-Fi",i.wifi[0])}${row(T("Encodeur HDMI attendu"),i.hdmi)}${row(T("Emplacement firmware actif"),i.slot)}</div></div>
   <div class="card"><h3 style="margin-top:0">${T("Contrôle de santé")}</h3>${chk.map(([l,t])=>`<div class="small" style="margin:3px 0">${ico[l]} ${esc(t)}</div>`).join("")}</div></div>
   <div class="card"><h3 style="margin-top:0">${T("Réparer une NOR")}</h3>
   <p class="small mut">${T("Le fichier d'origine n'est jamais modifié : Galaxy UART crée une copie. Pour l'écrire sur la puce, passe par « Programmer une NOR » en haut de l'onglet : double lecture, sauvegarde datée, contrôle de l'identité, puis vérification de la relecture.")}</p>
   <div class="row"><label class="btn">${T("Restaurer l'identité depuis le dump d'origine…")}<input type="file" id="neOrig" accept=".bin,.BIN" hidden></label>
   ${i.family==="orig"?`<label class="f">${T("Édition")}<select id="neEd"><option value="">${T("inchangée")}</option><option value="disc">${T("Disque")}</option><option value="digital">${T("Numérique")}</option></select></label>`:`<span class="small mut">${T("Slim / Pro : l'édition ne se change pas dans la NOR.")}</span>`}
   ${NE.u[0x1C4000]!==0x30?`<button class="btn" id="neHdr">${T("Remettre 0x30 en 0x1C4000")}</button>`:""}
   ${(!r.sumsOk&&!NE.ed.fixSum)?`<button class="btn danger" id="neSum">${T("Recalculer les sommes de contrôle")}</button>`:""}</div>
   <div id="neRestore"></div>
   ${r.diffs.length?`<div class="msg ${r.sumsOk?"info":"bad"}" style="margin-top:12px"><b>${T("Modifications prêtes")}</b> : ${r.notes.map(esc).join(" · ")}<br>
     ${T("{n} zone(s) d'octets modifiée(s)",{n:r.diffs.length})}${COLON}${r.diffs.slice(0,12).map(d=>`<span class="code">0x${hx(d.start,6)}</span> (+${d.end-d.start})`).join(", ")}${r.diffs.length>12?" …":""}
     ${r.sumsOk?"":`<br><b>${T("Attention : les sommes de contrôle du bloc d'identité ne tombent pas juste, ce fichier donnerait trois bips.")}</b>`}
     <div class="row" style="margin-top:10px"><button class="btn" id="neReset">${T("Annuler les modifications")}</button><button class="btn pri" id="neSave">${T("Enregistrer la copie modifiée")}</button></div></div>`:""}</div>`;
  $("#neOrig").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;const o=new Uint8Array(await f.arrayBuffer());norRestoreChoose(o,f.name);};
  const ed=$("#neEd");if(ed){ed.value=NE.ed.edition||"";ed.onchange=()=>{NE.ed.edition=ed.value||null;renderNorEditor();};}
  const h=$("#neHdr");if(h)h.onclick=()=>{NE.ed.fixHdr=true;renderNorEditor();};
  const s=$("#neSum");if(s)s.onclick=async()=>{if(await confirmBox(T("Recalculer les sommes de contrôle ?"),`<p>${T("La console acceptera le bloc d'identité tel qu'il est. Si les données sont abîmées, elle acceptera des données abîmées : à faire seulement si tu sais que le contenu est bon (par exemple après une restauration depuis l'original).")}</p>`,T("Recalculer"))){NE.ed.fixSum=true;renderNorEditor();}};
  const rs=$("#neReset");if(rs)rs.onclick=()=>{NE.ed={};renderNorEditor();};
  const sv=$("#neSave");if(sv)sv.onclick=async()=>{const r2=norApply(NE.u,NE.ed);
    if(!r2.sumsOk&&!await confirmBox(T("Enregistrer quand même ?"),`<p>${T("Les sommes de contrôle ne tombent pas juste : programmée telle quelle, cette NOR donnera trois bips.")}</p>`,T("Enregistrer quand même")))return;
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([r2.out],{type:"application/octet-stream"}));a.download=NE.name.replace(/\.bin$/i,"")+"-galaxy.bin";a.click();
    $("#neSave").textContent=T("Enregistré ✓");};
  renderNorProg();
}
/* ===== Programmer une NOR : préparation et vérification (v4.1) =====
   Galaxy UART n'écrit pas lui-même la puce : il prépare le fichier et contrôle chaque étape ; l'écriture se fait
   avec le programmateur (CH341A + NeoProgrammer, XGecu…). Ordre imposé, aucune étape ne peut être sautée :
   1) deux lectures identiques octet par octet  2) sauvegarde datée de l'original  3) fichier à écrire, qui doit porter
   l'identité de la console elle-même (contrôle de l'étiquette)  4) confirmation puis écriture  5) relecture comparée. */
const CRC_T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC_T[(c^u[i])&255]^(c>>>8);return hx((c^0xFFFFFFFF)>>>0,8);}
function stamp(d=new Date()){const p=n=>String(n).padStart(2,"0");return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}_${p(d.getHours())}h${p(d.getMinutes())}`;}
function byteDiff(a,b){const r=[];let n=0,cur=null;const L=Math.max(a.length,b.length);for(let k=0;k<L;k++){if(a[k]!==b[k]){n++;if(cur&&k===cur.end)cur.end++;else{cur={start:k,end:k+1};r.push(cur);}}}return {n,ranges:r};}
const sameId=(a,b)=>a.serial===b.serial&&a.mobo===b.mobo&&a.lan===b.lan&&a.wifi[0]===b.wifi[0];
const idValid=i=>!!(i.serial&&i.mobo)&&i.family!=="?";
const blankDump=u=>{let ff=0,z=0;for(let k=0;k<u.length;k+=97){if(u[k]===0xFF)ff++;else if(u[k]===0)z++;}const n=Math.ceil(u.length/97);return ff>n*0.98||z>n*0.98;};
const rangesTxt=rs=>rs.slice(0,8).map(d=>`<span class="code">0x${hx(d.start,6)}</span> (+${d.end-d.start})`).join(", ")+(rs.length>8?" …":"");
function saveBin(u,name){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([u],{type:"application/octet-stream"}));a.download=name;a.click();}
let NP={r1:null,r2:null,backup:null,w:null,sticker:"",written:null,verify:null,log:[]};
function npLog(t){NP.log.push(`[${new Date().toLocaleString(LOCALE)}] ${t}`);}
async function npRead(f){const u=new Uint8Array(await f.arrayBuffer());return {u,name:f.name,file:f,info:norInfo(u),crc:crc32(u)};}
function npState(){
  const s={};const {r1,r2}=NP;
  s.cmp=r1&&r2?byteDiff(r1.u,r2.u):null;
  s.ok1=!!(s.cmp&&s.cmp.n===0&&r1.u.length===NORL.SIZE&&!blankDump(r1.u));
  s.ok2=s.ok1&&!!NP.backup;
  if(s.ok2&&NP.w){const w=NP.w,c=[],blk=(t)=>c.push(["bad",t]),ok=(t)=>c.push(["ok",t]),warn=(t)=>c.push(["warn",t]);
    w.u.length===NORL.SIZE?ok(T("Taille 2 Mo")):blk(T("Taille inattendue : {n} octets (2 097 152 attendus)",{n:w.u.length}));
    norChecks(w.u,w.info).filter(x=>x[0]==="bad").forEach(x=>blk(x[1]));
    idValid(w.info)?ok(T("Identité présente dans le fichier ({f})",{f:famName(w.info.family)})):blk(T("Identité absente ou illisible dans le fichier : on n'écrit pas une NOR sans identité."));
    if(r1.info.family!=="?"&&w.info.family!=="?"&&r1.info.family!==w.info.family)blk(T("Familles différentes ({a} / {b}) : refusé. Une Slim demande une NOR de Slim, une Pro une NOR de Pro.",{a:famName(r1.info.family),b:famName(w.info.family)}));
    if(idValid(r1.info))sameId(r1.info,w.info)?ok(T("Même identité que la puce lue")):warn(T("Identité différente de la puce lue (NOR donneuse ou puce abîmée ?) : seule l'étiquette de la console fait foi."));
    const st=NP.sticker.trim().toUpperCase().replace(/[^A-Z0-9]/g,"");
    const tails=[w.info.serial,w.info.mobo].filter(Boolean).map(x=>x.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(-4));
    if(st.length<4)blk(T("Contrôle de l'étiquette à faire (4 derniers caractères)."));
    else tails.includes(st.slice(-4))?ok(T("Étiquette de la console : correspond au fichier")):blk(T("L'étiquette ne correspond pas au fichier : ce fichier porte l'identité d'une autre console. Galaxy UART ne prépare que l'identité de la console elle-même."));
    const d=byteDiff(r1.u,w.u);if(d.n===0)blk(T("Le fichier est identique à la puce : rien à écrire."));else ok(T("{n} octet(s) à changer par rapport à la puce, en {z} zone(s)",{n:d.n,z:d.ranges.length}));
    s.wChecks=c;s.ok3=!c.some(x=>x[0]==="bad");s.wDiff=d;}
  s.ok4=s.ok3&&!!NP.written&&NP.written.crc===(NP.w&&NP.w.crc);
  return s;
}
function renderNorProg(){
  const el=$("#norProg");if(!el)return;const s=npState(),ico=b=>b?"✅":"⬜";
  const fileBtn=(id,txt)=>`<label class="btn">${txt}<input type="file" id="${id}" accept=".bin,.BIN" hidden></label>`;
  const rd=r=>r?`<span class="code small">${esc(r.name)}</span> <span class="mut small">· ${r.u.length} ${T("octets")} · CRC32 ${r.crc}</span>`:`<span class="mut small">${T("aucune")}</span>`;
  let h=`<p class="small mut">${T("Galaxy UART n'écrit pas lui-même la puce : il prépare le fichier et vérifie chaque étape. L'écriture se fait avec ton programmateur (CH341A + NeoProgrammer, XGecu…). Chaque étape ne s'ouvre que si la précédente est bonne.")}</p>`;
  /* 1 */
  h+=`<h3>${ico(s.ok1)} 1. ${T("Lire la puce deux fois")}</h3><p class="small mut">${T("12 V débranché, pince en 3,3 V. Dans NeoProgrammer : Detect, Read, Save ; puis une seconde fois Read, Save sous un autre nom.")}</p>
   <div class="row">${fileBtn("npR1",T("Lecture 1…"))} ${rd(NP.r1)}</div><div class="row" style="margin-top:6px">${fileBtn("npR2",T("Lecture 2…"))} ${rd(NP.r2)}</div>`;
  if(s.cmp){if(s.ok1)h+=`<div class="msg ok small">${T("<b>Les deux lectures sont identiques</b> octet par octet : la lecture est fiable.")}</div>`;
    else if(s.cmp.n)h+=`<div class="msg bad small">${T("<b>Les deux lectures diffèrent</b> ({n} octet(s), {z} zone(s)) : la lecture n'est pas fiable. Reprends la pince, vérifie le 3,3 V et que le 12 V est débranché, puis relis.",{n:s.cmp.n,z:s.cmp.ranges.length})}<br>${rangesTxt(s.cmp.ranges)}</div>`;
    else h+=`<div class="msg bad small">${T("Lectures identiques mais inutilisables : taille différente de 2 Mo ou dump vide (que des FF ou des 00).")}</div>`;}
  if(s.ok1)h+=`<div class="row"><button class="btn" id="npOpen">${T("Analyser la lecture 1 (journal, santé, éditeur)")}</button></div>`;
  /* 2 */
  h+=`<h3>${ico(s.ok2)} 2. ${T("Sauvegarder l'original, daté")}</h3>`;
  if(s.ok1)h+=NP.backup?`<div class="msg ok small">${T("Sauvegarde enregistrée : {f} (CRC32 {c}). Garde-la avec la fiche de la console.",{f:`<span class="code">${esc(NP.backup.name)}</span>`,c:NP.backup.crc})}</div>`:`<div class="row"><button class="btn pri" id="npBk">${T("Enregistrer la sauvegarde datée")}</button></div>`;
  else h+=`<p class="small mut">${T("D'abord deux lectures identiques.")}</p>`;
  /* 3 */
  h+=`<h3>${ico(s.ok3)} 3. ${T("Préparer le fichier à écrire")}</h3>`;
  if(s.ok2){h+=`<p class="small mut">${T("Seulement l'identité de la console elle-même : son propre dump d'origine, ou cette identité restaurée sur une NOR donneuse avec l'éditeur ci-dessous.")}</p>
    <div class="row">${NE.u?`<button class="btn" id="npUseEd">${T("Prendre la copie préparée dans l'éditeur")} (${esc(NE.name)})</button>`:""}${fileBtn("npWf",T("Choisir un fichier .bin…"))}</div>`;
    if(NP.w){h+=`<div style="margin-top:8px">${rd(NP.w)}</div>
      <label class="f" style="margin-top:8px">${T("4 derniers caractères du numéro de série lu sur l'étiquette de la console (ou de la carte mère)")}<input type="text" id="npSt" maxlength="24" style="width:140px" value="${esc(NP.sticker)}" autocomplete="off"></label>
      <div style="margin-top:6px">${s.wChecks.map(([l,t])=>`<div class="small" style="margin:3px 0">${{ok:"✅",warn:"⚠️",bad:"❌"}[l]} ${esc(t)}</div>`).join("")}</div>`;
      if(s.wDiff&&s.wDiff.n)h+=`<div class="small mut">${T("Zones changées")}${COLON}${rangesTxt(s.wDiff.ranges)}</div>`;}}
  else h+=`<p class="small mut">${T("D'abord la sauvegarde datée.")}</p>`;
  /* 4 */
  h+=`<h3>${ico(s.ok4)} 4. ${T("Confirmer et écrire avec le programmateur")}</h3>`;
  if(s.ok3){h+=`<div class="row"><button class="btn pri" id="npGo">${T("Confirmer et enregistrer le fichier à écrire")}</button></div>`;
    if(s.ok4)h+=`<div class="msg info small">${T("Fichier à écrire : {f} · CRC32 {c}.",{f:`<span class="code">${esc(NP.written.name)}</span>`,c:NP.written.crc})}<ol><li>${T("NeoProgrammer : Detect, puis ouvre ce fichier (Open).")}</li><li>${T("Erase, puis Write.")}</li><li>${T("Verify dans NeoProgrammer, puis Read et Save : la relecture se contrôle à l'étape 5.")}</li></ol></div>`;}
  else h+=`<p class="small mut">${T("D'abord un fichier à écrire sans aucun ❌.")}</p>`;
  /* 5 */
  h+=`<h3>${ico(NP.verify&&NP.verify.n===0)} 5. ${T("Vérifier la relecture")}</h3>`;
  if(s.ok4){h+=`<div class="row">${fileBtn("npRb",T("Relecture après écriture…"))}</div>`;
    if(NP.verify)h+=NP.verify.n===0?`<div class="msg ok small">${T("<b>Vérification réussie</b> : la puce contient exactement le fichier écrit, octet par octet (CRC32 {c}). Rebranche le 12 V et relis le journal UART.",{c:NP.verify.crc})}</div>`
      :`<div class="msg bad small">${T("<b>Vérification échouée</b> : {n} octet(s) différent(s) dans {z} zone(s). Ne remonte pas la console : efface et réécris, ou remets la sauvegarde d'origine.",{n:NP.verify.n,z:NP.verify.ranges.length})}<br>${rangesTxt(NP.verify.ranges)}</div>`;}
  else h+=`<p class="small mut">${T("D'abord le fichier à écrire.")}</p>`;
  if(NP.log.length)h+=`<div class="row" style="margin-top:10px"><button class="btn" id="npRep">${T("Enregistrer le rapport")}</button><button class="btn" id="npReset">${T("Recommencer")}</button></div>`;
  el.innerHTML=h;
  const on=(id,ev,fn)=>{const x=$("#"+id);if(x)x[ev]=fn;};
  const pick=fn=>async e=>{const f=e.target.files[0];e.target.value="";if(f)fn(await npRead(f));};
  on("npR1","onchange",pick(r=>{NP.r1=r;NP.backup=null;NP.w=null;NP.written=null;NP.verify=null;npLog(T("Lecture 1 : {f}, CRC32 {c}",{f:r.name,c:r.crc}));renderNorProg();}));
  on("npR2","onchange",pick(r=>{NP.r2=r;NP.backup=null;NP.w=null;NP.written=null;NP.verify=null;npLog(T("Lecture 2 : {f}, CRC32 {c}",{f:r.name,c:r.crc}));const c=NP.r1?byteDiff(NP.r1.u,r.u):null;if(c)npLog(c.n?T("Lectures différentes : {n} octet(s)",{n:c.n}):T("Lectures identiques"));renderNorProg();}));
  on("npOpen","onclick",()=>openNor(NP.r1.file));
  on("npBk","onclick",()=>{const name=`NOR-origine-${NP.r1.info.family}-${stamp()}.bin`;saveBin(NP.r1.u,name);NP.backup={name,crc:NP.r1.crc};npLog(T("Sauvegarde datée : {f}",{f:name}));renderNorProg();});
  const setW=(u,name)=>{NP.w={u,name,info:norInfo(u),crc:crc32(u)};NP.written=null;NP.verify=null;npLog(T("Fichier à écrire proposé : {f}, CRC32 {c}",{f:name,c:NP.w.crc}));renderNorProg();};
  on("npUseEd","onclick",()=>{const r=norApply(NE.u,NE.ed);setW(r.out,NE.name.replace(/\.bin$/i,"")+(r.diffs.length?"-galaxy.bin":".bin"));});
  on("npWf","onchange",pick(r=>setW(r.u,r.name)));
  on("npSt","onchange",e=>{NP.sticker=e.target.value;renderNorProg();});
  on("npGo","onclick",async()=>{const ok=await confirmBox(T("Écrire cette NOR ?"),`<p>${T("Avant d'écrire, vérifie :")}</p><ul><li>${T("le 12 V de la console est débranché ;")}</li><li>${T("le programmateur est en 3,3 V ;")}</li><li>${T("la sauvegarde datée de l'original est rangée en lieu sûr ;")}</li><li>${T("le fichier porte l'identité de cette console (étiquette contrôlée).")}</li></ul><p class="small mut">CRC32 ${NP.w.crc}</p>`,T("Confirmer"),"pri");
    if(!ok)return;const name=`NOR-a-ecrire-${stamp()}.bin`;saveBin(NP.w.u,name);NP.written={name,crc:NP.w.crc,u:NP.w.u};NP.verify=null;npLog(T("Écriture confirmée, fichier : {f}, CRC32 {c}",{f:name,c:NP.w.crc}));renderNorProg();});
  on("npRb","onchange",pick(r=>{const d=byteDiff(NP.written.u,r.u);NP.verify=Object.assign(d,{crc:r.crc});npLog(d.n?T("Relecture : {n} octet(s) différent(s)",{n:d.n}):T("Relecture identique au fichier écrit"));renderNorProg();}));
  on("npRep","onclick",()=>download(`NOR-rapport-${stamp()}.txt`,[`GALAXY UART PRO ${VERSION} — ${T("Programmation NOR")}`,"",...NP.log].join("\n")));
  on("npReset","onclick",()=>{NP={r1:null,r2:null,backup:null,w:null,sticker:"",written:null,verify:null,log:[]};renderNorProg();});
}
function norRestoreChoose(o,name){
  if(o.length!==NE.u.length){modal(`<h2>${T("Taille différente")}</h2><p>${T("Les deux dumps doivent faire la même taille.")}</p><div class="row" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">OK</button></div>`);return;}
  const oi=norInfo(o),ci=NE.info,F=NORL.F;
  const warns=[];
  if(oi.family!==ci.family&&oi.family!=="?"&&ci.family!=="?")warns.push(T("Familles différentes ({a} / {b}) : une Slim demande une NOR de Slim, une Pro une NOR de Pro.",{a:famName(oi.family),b:famName(ci.family)}));
  if(oi.hdmiByte!==ci.hdmiByte)warns.push(T("Encodeur HDMI différent : l'original attend {a}, la donneuse {b}. La restauration garde le réglage de la donneuse ; prends une donneuse avec le même encodeur que la carte, sauf si tu as posé un adaptateur HDMI.",{a:oi.hdmi,b:ci.hdmi}));
  if(oi.sum1!==0)warns.push(T("Le bloc d'identité de l'original a une somme fausse : il est peut-être abîmé."));
  const items=[["serial",T("Série console"),oi.serial,ci.serial],["mobo",T("Série carte"),oi.mobo,ci.mobo],["sku",T("Modèle"),oi.sku,ci.sku],["block",T("ID carte + MAC LAN + octets de contrôle"),oi.boardRaw+" · "+oi.lan,ci.boardRaw+" · "+ci.lan],["kiban","Kiban",oi.kiban,ci.kiban],["wifi",T("Bloc MAC Wi-Fi"),oi.wifi.join(" "),ci.wifi.join(" ")]];
  $("#neRestore").innerHTML=`<div class="card" style="margin-top:12px;background:var(--panel2)"><b>${T("Depuis")} ${esc(name)}</b>${warns.map(w=>`<div class="msg warn small">${esc(w)}</div>`).join("")}
   ${items.map(([k,l,a,b])=>`<label class="row small" style="margin:4px 0"><input type="checkbox" data-ri="${k}" ${a===b?"":"checked"}> <b style="width:220px">${esc(l)}</b> ${a===b?`<span class="mut">${esc(a)} (${T("identique")})</span>`:`<span class="code"><s class="mut">${esc(b)}</s> → ${esc(a)}</span>`}</label>`).join("")}
   <div class="row" style="justify-content:flex-end"><button class="btn" id="neRc">${T("Annuler")}</button><button class="btn pri" id="neRa">${T("Appliquer")}</button></div></div>`;
  $("#neRc").onclick=()=>$("#neRestore").innerHTML="";
  $("#neRa").onclick=()=>{const picked=new Set($$("#neRestore input[data-ri]:checked").map(c=>c.dataset.ri));NE.ed.restore={u:o,name,items:picked};renderNorEditor();};
}
