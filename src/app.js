"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}};
const VERSION="4.3.2";
const REPO="harounkhdaidi-alt/galaxy-uart";
// Case vide = dépôt officiel : avant la 4.2, fermer « À propos » enregistrait un dépôt vide, et les mises à jour s'arrêtaient.
const settings=()=>{const s=Object.assign({repo:REPO,autoUpdate:true},store.get("gu_settings",{}));if(!s.repo)s.repo=REPO;return s;};
translateStatic(document.body);
$("#dbv").textContent=DB_VERSION;$("#appv").textContent="v"+VERSION+" · ";

/* ===== Dossier ===== */
function fillDossier(){
  $("#board").innerHTML=`<option value="">${T("? (inconnue)")}</option>`+Object.keys(BOARDS).map(b=>`<option>${b}</option>`).join("");
  $("#mA").innerHTML=`<option value="">—</option>`+Object.entries(CONSO).map(([k,c])=>`<option value="${k}">${esc(T(c.lbl))}</option>`).join("");
  $("#sym").innerHTML=`<option value="">—</option>`+Object.entries(SYMPTOMS).map(([k,s])=>`<option value="${k}">${esc(T(s.lbl))}</option>`).join("");
}
fillDossier();
const dossier=()=>({board:$("#board").value,sym:$("#sym").value,mA:$("#mA").value,client:$("#client").value.trim(),symptom:$("#symptom").value.trim(),mes:mesActuelles()});
function setDossier(s){$("#board").value=s.board||"";$("#sym").value=s.sym||"";$("#mA").value=s.mA||"";$("#client").value=s.client||"";$("#symptom").value=s.symptom||"";}
function clearViews(){if(current)mesLibres=mesDe(current.mes); // une lecture ratée ne fait pas perdre les mesures
  current=null;lastTarget=null;["#results","#liveRes","#norRes"].forEach(id=>$(id).innerHTML="");}
function newConsole(keep={}){const g=mesGarde();clearViews();mesLibres={};mesNeuf=false;mesOublie();setDossier(keep);montreCourant();lmsg("","");renderAssist();if(g)toast(T("Mesures de la console précédente enregistrées dans l'Atelier."));}
$("#bNewC").onclick=()=>newConsole();
/* Changer une valeur déjà notée : une correction, ou la console suivante ? Rend false si la fenêtre est fermée sans choisir. */
let ficheVue={};
async function ficheChange(k,v,direct){const s=current,mesures=!s&&mesNeuf,vue=ficheVue,old=s?s[k]:mesures?vue[k]:"";
  if(s&&(old||"")===v)return true;
  if(!direct&&old&&v&&old!==v&&!(link&&link.kind==="sim")&&old!==T("Simulation")&&!(k==="symptom"&&v.includes(old))&&(mesures?/^(board|client)$/.test(k):atelier().h.some(x=>x.id===s.id))){
    const b=esc([(s||vue).client,(s||vue).board].filter(Boolean).join(" · ")||"?");
    const fix=await confirmBox(T("Même console ou nouvelle console ?"),`<p>${mesures?T("Cette fiche contient déjà des mesures ({b}). « Corriger la fiche » les garde. « Nouvelle console » les enregistre dans l'Atelier et repart d'une fiche vide.",{b}):T("Cette fiche est déjà liée à une lecture enregistrée ({b}). « Corriger la fiche » modifie cette lecture. « Nouvelle console » la garde telle quelle et repart d'une fiche vide.",{b})}</p>`,T("Corriger la fiche"),"pri",T("Nouvelle console"));
    if(fix===null){setDossier(s||vue);return false;}
    if(!fix){if(mesures)setDossier(vue);newConsole({[k]:v});return true;}}
  if(s){s[k]=v;updateSession(s);if(s===current)rerender();}
  if(k==="mA"&&!direct){const m=mesActuelles();if(m.cA!=null&&palierDe(m.cA,m.cB).k!==v){mesEcrire({cA:null,cB:null});montreCourant();}} // la liste a changé : les chiffres tapés ne vont plus avec
  renderAssist();return true;}
Object.entries({"#board":"board","#sym":"sym","#mA":"mA","#client":"client","#symptom":"symptom"}).forEach(([id,k])=>$(id).addEventListener("change",()=>ficheChange(k,$(id).value.trim())));

/* ===== Protocole ===== */
const checksum=s=>{let n=0;for(const c of s)n+=c.charCodeAt(0);return (n&0xFF).toString(16).toUpperCase().padStart(2,"0");};
const withCs=s=>s+":"+checksum(s);
function splitCs(line){const m=line.match(/^(.*):([0-9A-Fa-f]{2})$/);if(!m)return {text:line,ok:null};return {text:m[1],ok:checksum(m[1])===m[2].toUpperCase()};}
const EOLS={lf:"\n",crlf:"\r\n"};

/* ===== Liaison série (Web Serial) ===== */
class SerialLink{
  constructor(port){this.port=port;this.kind="serial";this.onLine=null;this.buf="";this.rxBytes=0;this.badBytes=0;}
  async open(){await this.port.open({baudRate:115200,dataBits:8,stopBits:1,parity:"none",flowControl:"none"});this.alive=true;this.loop();}
  async loop(){const dec=new TextDecoder("latin1");
    while(this.alive&&this.port.readable){this.reader=this.port.readable.getReader();
      try{for(;;){const {value,done}=await this.reader.read();if(done)break;this.rxBytes+=value.length;for(const b of value)if((b<32&&b!==10&&b!==13&&b!==0)||b>126)this.badBytes++;this.feed(dec.decode(value,{stream:true}));}}
      catch(e){if(this.alive)log("sys",T("Lecture interrompue : {e}",{e:e.message}));}
      finally{try{this.reader.releaseLock();}catch(e){}}
      if(!this.alive)break;await sleep(50);}}
  feed(s){this.buf+=s;let i;while((i=this.buf.search(/[\r\n]/))>=0){const l=this.buf.slice(0,i).replace(/\x00/g,"").trim();this.buf=this.buf.slice(i+1);if(l&&this.onLine)this.onLine(l);}}
  async write(s){const w=this.port.writable.getWriter();try{await w.write(new TextEncoder().encode(s));}finally{w.releaseLock();}}
  async sendBreak(){try{await this.port.setSignals({break:true});await sleep(150);await this.port.setSignals({break:false});return true;}catch(e){return false;}}
  async close(){this.alive=false;try{await this.reader?.cancel();}catch(e){}try{await this.port.close();}catch(e){}}
}

/* ===== Simulateur ===== */
const R=(code,rtc,pow,up,seq,dev,ts,te)=>[code,rtc,pow,up,seq,dev,ts,te].join(" ");
const EMPTY=R("FFFFFFFF","FFFFFFFF","FFFFFFFF","FFFFFFFF","FFFF","FFFF","FFFF","FFFF");
const SCENARIOS={
 saine:{n:"Carte saine (journal vide)",log:[],trial:[]},
 gddr6:{n:"BLOD 1 s : GDDR6 banc 6",board:"EDM-020",sym:"blod",mA:"321",log:[R("80000009","1A2B3000","FF400001","00000001","2179","0016","FFFF","FFFF"),R("80801120","1A2B3A10","15000005","00000100","2013","001E","185B","15E6"),R("80801120","1A2B3C40","15000005","00000100","2013","001E","1892","15F9")],trial:[R("80801120","1A2C0000","15000005","00000100","2013","001E","1840","14D9")]},
 wifi:{n:"Court 3,3 V Wi-Fi (F7002)",board:"EDM-010",sym:"1bip",mA:"270",log:[R("80C00136","19F0000A","FFFF0002","00000100","216D","0016","FFFF","1650"),R("80810001","19F0000A","FFFF0002","00000100","216D","0016","FFFF","1650")],trial:[R("80C00136","19F10000","FFFF0002","00000100","216D","0016","FFFF","1660"),R("80810001","19F10000","FFFF0002","00000100","216D","0016","FFFF","1660")]},
 ssd:{n:"PMIC du SSD : rail 0,8 V",board:"EDM-033",sym:"1bip",mA:"23",log:[R("80918000","1B0000F0","FFFF0023","00000100","204A","0016","FFFF","1700"),R("80870003","1B0000F0","FFFF0023","00000100","204A","0016","FFFF","1700")],trial:[R("80918000","1B1000F0","FFFF0023","00000100","204A","0016","FFFF","1710"),R("80870003","1B1000F0","FFFF0023","00000100","204A","0016","FFFF","1710")]},
 apu:{n:"APU ne répond pas (C0020303)",board:"EDM-031",sym:"blod",mA:"321",log:[R("80810001","1C000050","15000005","00000100","217F","001E","FFFF","1800"),R("C0020103","1C000050","150000E5","00000100","217F","001E","FFFF","1800"),R("C0020203","1C000050","150000E5","00000100","217F","001E","FFFF","1800"),R("C0020303","1C000050","150000E5","00000100","217F","001E","FFFF","1800")],trial:[R("C0020303","1C100300","150000E5","00000100","217F","001E","FFFF","1810")]},
 chaud:{n:"Surchauffe en jeu (métal liquide)",board:"EDM-020",sym:"jeu",mA:"321",log:[R("80C00140","1C000000","82000005","00000100","2157","001E","46E4","1A80"),R("80000007","1D0004F0","82000005","00000100","2157","001E","5E80","2200"),R("808D0000","1D0004F0","82000005","00000100","2157","001E","5F40","2210")],trial:[R("808D0000","1D100500","82000005","00000100","2157","001E","6020","2300")]},
 slimnor:{n:"Slim, trois bips : NOR",board:"EDM-050",sym:"3bips",mA:"7f",log:Array.from({length:8},(_,i)=>R("C0810002",(0x1E000000+i*600).toString(16).toUpperCase(),"FFFF0001","00000001","2002","FFFF","FFFF","1500")),trial:[R("C0810002","1E100000","FFFF0001","00000001","2002","FFFF","FFFF","1500")]},
 pro:{n:"PS5 Pro : bus I2C de l'USB-C",board:"VSM-010",sym:"blod",mA:"",log:[R("80000009","1D500000","FFFF0001","00000001","2179","0016","FFFF","FFFF"),R("808C4F90","1D500400","15000005","00000100","2141","0036","2A00","1C00"),R("808C3790","1D500400","15000005","00000100","2141","0036","2A00","1C00"),R("C0020303","1D500400","150000E5","00000100","2141","0036","2A00","1C00")],trial:[R("808C4F90","1D600400","15000005","00000100","2141","0036","2A10","1C10"),R("C0020303","1D600400","150000E5","00000100","2141","0036","2A10","1C10")]},
 muet:{n:"UART muet (TX/RX inversés, F7003…)",log:[],trial:[],mute:true},
 acin:{n:"« AC IN DETECT Low » en boucle (12 V non détecté)",board:"EDM-033",sym:"acin",mA:"",log:[],trial:[],mute:true,acin:true},
 boucle:{n:"Adaptateur en boucle (TX relié à RX)",log:[],trial:[],loop:true}
};
class SimLink{
  constructor(key){this.kind="sim";this.sc=SCENARIOS[key];this.log=[...this.sc.log];this.onLine=null;this.rxBytes=0;this.badBytes=0;}
  async open(){this.alive=true;setTimeout(()=>this.boot(),500);if(this.sc.acin)this.tick=setInterval(()=>this.emit("AC IN DETECT Low",false),900);}
  emit(l,cs=true){if(!this.alive)return;const s=cs?withCs(l):l;setTimeout(()=>{this.rxBytes+=s.length;if(this.onLine)this.onLine(s);},25);}
  boot(){if(this.sc.mute||this.sc.loop)return;this.emit("OK 00000000");this.emit("$$ [MANU] UART CMD READY");}
  async sendBreak(){this.boot();return true;}
  powerOn(){this.log=[...this.log,...this.sc.trial].slice(-64);}
  async write(s){const line=s.replace(/[\r\n]+/g,"");if(this.sc.loop){this.emit(line,false);return;}if(this.sc.mute)return;this.emit(line,false);
    const {text,ok}=splitCs(line);if(ok===false){this.emit("NG E0000004");return;}
    const m=text.trim().match(/^errlog\s+(\S+)$/i);
    if(m&&m[1].toLowerCase()==="clear"){this.log=[];this.emit("OK 00000000");return;}
    if(m){const i=parseInt(m[1],16);this.emit("OK 00000000 "+(this.log[i]||EMPTY));return;}
    this.emit("NG F0000006");}
  async close(){this.alive=false;clearInterval(this.tick);}
}
function fillSim(){$("#simSel").innerHTML=`<option value="">${T("— ou simulateur (formation) —")}</option>`+Object.entries(SCENARIOS).map(([k,s])=>`<option value="${k}">${T("Simulateur : {n}",{n:T(s.n)})}</option>`).join("");}
fillSim();

/* ===== Moteur de commandes ===== */
let link=null,pending=null,ps5Seen=false,busy=false,current=null,liveHook=null,rxLines=0,live=false,acinSeen=0;
function setStatus(cls,txt){const p=$("#status");p.className="pill "+cls;p.querySelector("span").textContent=txt;}
function setBtns(){const c=!!link;$("#bConnect").disabled=c;$("#simSel").disabled=c;$("#bDisc").disabled=!c;
  ["#bRead","#bTrial","#bClear","#bWake","#bWire"].forEach(b=>$(b).disabled=!c||busy);$("#bLive").disabled=!c||(busy&&!live);}
function lmsg(cls,html){$("#lmsg").innerHTML=html?`<div class="msg ${cls}">${html}</div>`:"";}
const term=$("#term");
function log(cls,txt,cs){const d=document.createElement("div");d.className=cls;
  d.textContent=($("#tTime").checked?`[${new Date().toLocaleTimeString()}] `:"")+(cls==="tx"?"→ ":cls==="rx"?"← ":"• ")+txt;
  if(cs!=null){const b=document.createElement("span");b.className="cs "+(cs?"y":"n");b.textContent=cs?"✓":"✗ checksum";d.appendChild(b);}
  term.appendChild(d);if(term.childNodes.length>4000)term.removeChild(term.firstChild);term.scrollTop=term.scrollHeight;}
const ACIN_MSG=()=>T("<b>« AC IN DETECT Low » en boucle : la console ne voit pas le 12 V secteur.</b> Ce n'est pas un UART muet. Suis le 12V_MAIN jusqu'au transistor de détection secteur. Cas vu sur EDM-033 : un pont depuis le 12 V du connecteur ventilateur a rendu le journal lisible. Regarder aussi autour de la pile : une fuite ronge les pistes 12 V.");
function onLine(l){
  rxLines++;const {text,ok}=splitCs(l);log("rx",l,ok);
  if(/UART CMD READY/i.test(text)){if(!ps5Seen){ps5Seen=true;setStatus(link.kind==="sim"?"sim ps5":"ps5",T("PS5 détectée"));$("#hint").textContent=T("PS5 prête : clique sur « Lire le journal ».");}if(liveHook)liveHook("ready");}
  if(/AC\s*IN\s*DETECT\s*Low/i.test(text)&&++acinSeen===3){
    lmsg("warn",ACIN_MSG());
    if(!$("#sym").value||$("#sym").value==="mort"||$("#sym").value==="uart"){$("#sym").value="acin";if(current){current.sym="acin";updateSession(current);}renderAssist();}}
  if(!pending){if(liveHook&&!/^(OK|NG)\b/i.test(text))liveHook("line",text);return;}
  if(text.trim().toLowerCase()===pending.command.toLowerCase()){pending.echo=true;return;}
  pending.lines.push(l);
  if(/^(OK|NG)\b/i.test(text)){clearTimeout(pending.grace);pending.grace=setTimeout(()=>finish(false),100);}
}
function finish(timedOut){if(!pending)return;const p=pending;pending=null;clearTimeout(p.timer);clearTimeout(p.grace);p.resolve({lines:p.lines,timedOut,echo:!!p.echo});}
async function cmd(command,timeout=1500){
  if(!link)throw new Error("offline");while(pending)await sleep(15);
  const c=String(command),sent=withCs(c);
  return new Promise(async resolve=>{pending={command:c,sent,lines:[],resolve};pending.timer=setTimeout(()=>finish(true),timeout);
    log("tx",sent);try{await link.write(sent+EOLS[$("#eol").value]);}catch(e){log("er",T("Écriture impossible : {e}",{e:e.message}));finish(true);}});
}
const statusLine=r=>r.lines.map(l=>splitCs(l)).find(x=>/^(OK|NG)\b/i.test(x.text));

/* ===== Connexion ===== */
$("#bConnect").onclick=async()=>{
  const sim=$("#simSel").value;
  try{
    if(sim||$("#client").value===T("Simulation"))newConsole();
    if(sim){link=new SimLink(sim);const sc=SCENARIOS[sim];if(sc.board!==undefined)setDossier({board:sc.board,sym:sc.sym,mA:sc.mA,client:T("Simulation"),symptom:T(sc.n)});}
    else{if(!("serial" in navigator)){lmsg("bad",T("Ce navigateur ne sait pas parler au port série. Ouvre Galaxy UART dans <b>Edge</b> ou <b>Chrome</b> (le lanceur <kbd>GalaxyUART.exe</kbd> le fait tout seul)."));return;}
      link=new SerialLink(await navigator.serial.requestPort());}
    clearViews();renderAssist();
    link.onLine=onLine;ps5Seen=false;rxLines=0;acinSeen=0;await link.open();
    setStatus(sim?"sim":"on",sim?T("Simulateur connecté"):T("Adaptateur connecté"));
    $("#hint").textContent=T("Mets la carte sous 12 V sans appuyer sur le bouton et attends l'invite. Rien après 10 s ? « Réveiller » puis « Tester le branchement ».");
    lmsg("","");log("sys",sim?T("Simulateur : {n}",{n:T(SCENARIOS[sim].n)}):T("Port ouvert à 115200 bauds"));
  }catch(e){link=null;if(e.name!=="NotFoundError")lmsg("bad",T("Connexion impossible : {e}",{e:esc(e.message)})+"<br>"+T("Le port est peut-être ouvert dans un autre logiciel (PuTTY, Console Service Tool…). Ferme-le et réessaie."));}
  setBtns();
};
async function disconnect(){if(live)await stopLive();const l=link;link=null;finish(true);busy=false;if(l)await l.close();ps5Seen=false;setStatus("",T("Déconnecté"));$("#hint").textContent=T("Déconnecté.");setBtns();}
$("#bDisc").onclick=disconnect;
if("serial" in navigator)navigator.serial.addEventListener("disconnect",e=>{if(link&&link.port&&e.target===link.port){log("er",T("Adaptateur débranché"));disconnect();}});
$("#bWake").onclick=async()=>{log("sys",T("Break série envoyé (réveil de l'UART)"));const ok=await link.sendBreak();if(!ok)log("er",T("L'adaptateur ne gère pas le break ; débranche puis rebranche le 12 V."));};

/* ===== Test de branchement ===== */
$("#bWire").onclick=async()=>{
  busy=true;setBtns();lmsg("info",T("Test du branchement en cours…"));
  const lk=link,b0=link.rxBytes,bad0=link.badBytes,l0=rxLines;
  await link.sendBreak();await sleep(1200);
  let res=null;const tried=[];
  for(const e of ["lf","crlf"]){if(link!==lk)break;$("#eol").value=e;const r=await cmd("errlog 0",1500);tried.push(e);const st=statusLine(r);res={r,st,eol:e};if(st)break;}
  if(link!==lk){lmsg("bad",T("Déconnecté."));return;}
  busy=false;setBtns();
  const bytes=link.rxBytes-b0,bad=link.badBytes-bad0,lines=rxLines-l0;
  const L=[];let cls="bad";
  if(acinSeen>=3&&!(res.st&&/^OK/i.test(res.st.text))){cls="warn";L.push(ACIN_MSG());}
  else if(res.st&&/^OK/i.test(res.st.text)){cls="ok";L.push(T("<b>Branchement correct.</b> La console répond (fin de ligne {e} retenue).",{e:res.eol==="lf"?"LF":"CR+LF"}));}
  else if(res.st&&/^NG/i.test(res.st.text)){cls="warn";L.push(T("<b>La console répond mais refuse la commande</b> ({t}). Le câblage est bon ; relis après quelques secondes, ou rebranche le 12 V.",{t:esc(res.st.text)}));}
  else if(res.r.echo&&!res.st){L.push(T("<b>Tu reçois seulement ce que tu envoies.</b> TX et RX de l'adaptateur sont reliés entre eux (cavalier de test, fils sur le même point, pastille pontée), ou la console n'est pas alimentée. Vérifie les deux fils un par un."));}
  else if(bytes>0&&bad/bytes>0.3){L.push(T("<b>Des données arrivent mais illisibles</b> ({b}/{n} octets invalides). Masse mal reliée, fils trop longs, ou adaptateur en 5 V. Reprends la masse au plus près des points UART.",{b:bad,n:bytes}));}
  else if(bytes===0){L.push(T("<b>Rien ne revient de la console.</b> Dans l'ordre :<ol><li>Inverser TX et RX.</li><li>Vérifier la masse.</li><li>Débrancher et rebrancher le 12 V (sans bouton), attendre 10 s.</li><li>Mesurer 3,3 V sur le TX de la PS5 : absent → F7003, NOR ou southbridge.</li></ol>"));}
  else L.push(T("Réponse incomplète. Rebranche le 12 V, attends l'invite et relance le test."));
  L.push(`<div class="small mut">${T("Octets reçus : {b} · lignes : {l} · essais : {t}",{b:bytes,l:lines,t:tried.join(", ").toUpperCase()})}</div>`);
  lmsg(cls,L.join(""));
};

/* ===== Décodage ===== */
const RTC0=Date.UTC(2012,0,1);
const FD={year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric"},FD_UTC=new Intl.DateTimeFormat(LOCALE,{...FD,timeZone:"UTC"}),FD_ICI=new Intl.DateTimeFormat(LOCALE,FD);
/* Le code seul, sans décoder tout l'enregistrement */
const codeDe=raw=>{const m=String(raw).trim().match(/^(?:OK\s+\S+\s+)?([^\s:]+)/i);return m?m[1].toUpperCase():"";};
function temp(h){if(!h||/^F{4}$/i.test(h))return null;const v=parseInt(h,16);if(isNaN(v))return null;const t=(v>>8)+(v&0xFF)/256;return t>0&&t<150?Math.round(t*10)/10:null;}
function decodeRecord(raw){
  const {text,ok}=splitCs(String(raw).trim());const p=text.trim().split(/\s+/);let f=/^OK$/i.test(p[0])?p.slice(2):p;
  const [code,rtc,pow,up,seq,dev,ts,te]=f.map(x=>x.toUpperCase());
  const e={raw:String(raw),csOk:ok,code,rtc,pow,up,seq,dev,ts,te};
  if(rtc&&/^[0-9A-F]{8}$/.test(rtc)&&rtc!=="FFFFFFFF"){const s=parseInt(rtc,16);e.secs=s;const d=new Date(RTC0+s*1000);
    e.date=d.getUTCFullYear()>=2019?FD_UTC.format(d):T("horloge non réglée (+{d} j {h} h)",{d:Math.floor(s/86400),h:Math.floor(s%86400/3600)});}
  if(pow&&/^[0-9A-F]{8}$/.test(pow)&&pow!=="FFFFFFFF"){const v=parseInt(pow,16);let s=v&0xFFFF;if(s>10)s=s&0x0F;e.sys=s;e.sysTxt=SYS_STATE[s]?T(SYS_STATE[s]):("state "+s);const o=(v>>>24)&0xFF;e.osTxt=T(o===0xFF?"OS éteint":OS_STATE(o));}
  if(up&&/^[0-9A-F]{8}$/.test(up)&&up!=="FFFFFFFF"){const v=parseInt(up,16);e.upTxt=Object.entries(UPCAUSE).filter(([b])=>v&(1<<b)).map(x=>T(x[1])).join(", ")||"—";}
  if(dev&&/^[0-9A-F]{4}$/.test(dev)&&dev!=="FFFF"){const v=parseInt(dev,16);e.devTxt=Object.entries(DEVPM).filter(([b])=>v&(1<<b)).map(x=>T(x[1])).join(", ")||T("aucun");}
  if(seq&&SEQ[seq])e.seqTxt=seqText(seq);
  e.tsoc=temp(ts);e.tenv=temp(te);e.info=lookupCode(code);return e;
}
const isEmpty=e=>!e.code||!/^[0-9A-F]{8}$/.test(e.code)||/^F{8}$/.test(e.code)||/^0{8}$/.test(e.code);

/* ===== Incidents ===== */
function incidents(entries){
  const withT=entries.filter(e=>e.secs!=null).sort((a,b)=>a.secs-b.secs),noT=entries.filter(e=>e.secs==null);
  const groups=[];withT.forEach(e=>{const g=groups[groups.length-1];if(g&&e.secs-g.end<=3){g.es.push(e);g.end=e.secs;}else groups.push({start:e.secs,end:e.secs,es:[e]});});
  noT.forEach(e=>groups.push({start:null,es:[e]}));
  groups.forEach((g,i)=>{
    const h808C=g.es.some(e=>/^808C/.test(e.code));
    const rs=e=>e.info.g*10-(e.code==="80810001"?6:0)-(/^C002/.test(e.code)&&h808C?12:0)-(/^C0020[12]03$/.test(e.code)?2:0)+(e.code==="80C00136"&&g.es.some(x=>x.code==="80810001")?12:0);
    const cand=g.es.filter(e=>e.info.g>0&&e.code!=="80000009");
    g.root=(cand.length?[...cand].sort((a,b)=>rs(b)-rs(a)||g.es.indexOf(a)-g.es.indexOf(b))[0]:g.es[0]);
    g.ac=g.es.some(e=>e.code==="80000009");g.onlyAc=g.es.every(e=>e.code==="80000009"||e.info.g===0);
    g.tmax=Math.max(...g.es.map(e=>e.tsoc??-1));g.prev=i&&groups[i-1].start!=null&&g.start!=null?g.start-groups[i-1].end:null;
  });return groups;
}
const dur=s=>s<120?s+" s":s<7200?Math.round(s/60)+" min":s<172800?Math.round(s/3600)+" h":Math.round(s/86400)+" "+T("j");

/* ===== Lecture ===== */
function prog(v){const p=$("#prog");p.style.display=v==null?"none":"block";p.firstChild.style.width=(v||0)+"%";}
/* Rend {entries}, ou {err} si rien ne répond. partial = arrêt en route, bad = lignes au checksum faux : dans ces deux cas on n'efface jamais le journal. */
async function readLog(quiet){
  const entries=[],tries=quiet?1:3;let bad=0;
  const end=x=>{if(!quiet){prog(100);setTimeout(()=>prog(null),400);}return x;};
  for(let i=0;i<64;i++){if(!quiet)prog(Math.min(95,i*5+5));else if(!live)return {err:"stop"};
    let r,st;
    for(let k=0;k<tries;k++){if(k)await sleep(250);
      try{r=await cmd("errlog "+i.toString(16).toUpperCase());}catch(e){return end(i?{entries,bad,partial:true}:{err:"mute"});}
      st=statusLine(r);if(st?st.ok!==false&&!/^NG\s+E0000004/i.test(st.text):!i)break;}
    if(!st)return end(i?{entries,bad,partial:true}:{err:r.echo?"echo":"mute"});
    if(/^NG/i.test(st.text)){if(i===0)return end({err:"ng",line:st.text});break;}
    const e=decodeRecord(st.text);
    if(st.ok===false){if(!quiet&&!isEmpty(e))entries.push(e);if(++bad>=4)return end({entries,bad,partial:true});continue;}
    if(isEmpty(e))break;entries.push(e);}
  return end({entries,bad});
}
function readWarn(r){
  if(r.bad)return T("<b>Lecture brouillée :</b> {n} ligne(s) reçue(s) avec un checksum faux, des codes peuvent manquer. Reprends la masse et raccourcis les fils, puis relis avant d'effacer.",{n:r.bad});
  if(r.partial)return T("<b>Lecture incomplète :</b> la console a cessé de répondre après {n} enregistrement(s). Relis le journal avant de l'effacer.",{n:r.entries.length});
  return "";
}
function errMsg(r){
  if(r.err==="echo")return T("<b>La console ne répond pas, tu reçois seulement ton propre texte.</b> Lance « Tester le branchement ».");
  if(r.err==="mute")return T("<b>Pas de réponse.</b> Lance « Tester le branchement » : il te dit quoi vérifier.");
  return T("La console répond <kbd>{l}</kbd> : commande non comprise. Change la fin de ligne puis relis.",{l:esc(r.line)});
}
async function doRead(save=true){
  const lk=link;busy=true;setBtns();lmsg("","");const r=await readLog();busy=false;setBtns();
  if(r.err){clearViews();renderAssist();lmsg("bad",link===lk?errMsg(r):T("Déconnecté."));return false;}
  current=newSession(r.entries.map(e=>e.raw),"lecture",lk.kind);const saved=save?saveSession(current):true;showResults();
  const w=readWarn(r);if(w)lmsg("warn",w);
  return saved&&!w; // vrai seulement si tout le journal est lu et sauvegardé
}
$("#bRead").onclick=()=>doRead();

/* ===== Effacement, essai guidé ===== */
let modalFin=null,modalAvant=null;
function modal(html){const f=modalFin;modalFin=null;if(f)f();if(!$("#modal").classList.contains("on"))modalAvant=document.activeElement;$("#mbox").innerHTML=html;$("#modal").classList.add("on");const p=$("#mbox").querySelector("input,select,textarea,button,a");if(p)p.focus({preventScroll:true});$("#mbox").scrollTop=0;}
function closeModal(){$("#modal").classList.remove("on");const f=modalFin;modalFin=null;if(modalAvant&&modalAvant.isConnected)modalAvant.focus({preventScroll:true});modalAvant=null;if(f)f();}
window.closeModal=closeModal;
addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#modal").classList.contains("on"))closeModal();});
/* true, false, ou null si la fenêtre est fermée sans choisir */
function confirmBox(title,body,okTxt,cls="danger",noTxt){return new Promise(res=>{modal(`<h2>${title}</h2>${body}<div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn" id="mNo">${noTxt||T("Annuler")}</button><button class="btn ${cls}" id="mYes">${okTxt}</button></div>`);const fin=v=>{modalFin=null;closeModal();res(v);};modalFin=()=>res(null);$("#mNo").onclick=()=>fin(false);$("#mYes").onclick=()=>fin(true);});}
let toastT=0;function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove("on"),5000);}
async function doClear(){
  if(!await confirmBox(T("Effacer le journal de la console ?"),`<p>${T("Les codes enregistrés dans le southbridge seront supprimés pour de bon. Galaxy UART les lit et les <b>sauvegarde dans l'atelier</b> juste avant.")}</p>`,T("Sauvegarder puis effacer")))return false;
  if(!await doRead(true)||!link)return false;
  busy=true;setBtns();const r=await cmd("errlog clear",2500);busy=false;setBtns();const st=statusLine(r);
  if(st&&/^OK/i.test(st.text)){lmsg("ok",T("Journal effacé. L'ancien journal est sauvegardé dans l'atelier."));return true;}
  lmsg("bad",T("L'effacement n'a pas été confirmé")+(st?" ("+esc(st.text)+")":"")+".");return false;
}
$("#bClear").onclick=doClear;
$("#bTrial").onclick=async()=>{
  const step=(n,html,btns)=>modal(`<h2>${T("Essai guidé")}</h2><div class="steps">${[1,2,3].map(i=>`<div class="${i<=n?"d":""}"></div>`).join("")}</div>${html}<div class="row" style="margin-top:16px;justify-content:flex-end">${btns}</div>`);
  step(1,T("<p>Pour obtenir les codes de la panne <i>actuelle</i>, sans les anciens :</p><ol><li>le journal est lu, sauvegardé puis effacé ;</li><li>tu reproduis la panne ;</li><li>on relit : il ne reste que les codes de l'essai.</li></ol><p class='small mut'>Astuce : l'onglet « En direct » montre en plus à quelle seconde chaque code apparaît.</p>"),`<button class="btn" id="m0">${T("Annuler")}</button><button class="btn pri" id="m1">${T("Commencer")}</button>`);
  $("#m0").onclick=closeModal;
  $("#m1").onclick=async()=>{closeModal();if(!await doClear())return;const prev=current;
    step(2,T("<p><b>Reproduis la panne :</b> appuie sur le bouton, attends le bip, la lumière ou la coupure. Laisse la carte sous 12 V et ne touche pas aux fils UART.</p>"),`<button class="btn" id="m0">${T("Annuler")}</button><button class="btn pri" id="m2">${T("C'est fait, relire")}</button>`);
    $("#m0").onclick=closeModal;
    $("#m2").onclick=async()=>{closeModal();const lk=link;if(!lk){lmsg("bad",T("Déconnecté."));return;}if(lk.kind==="sim")lk.powerOn();await sleep(300);
      busy=true;setBtns();const r=await readLog();busy=false;setBtns();if(r.err){clearViews();renderAssist();lmsg("bad",link===lk?errMsg(r):T("Déconnecté."));return;}
      current=newSession(r.entries.map(e=>e.raw),"essai",lk.kind);current.prevCodes=prev?prev.raw.map(x=>decodeRecord(x).code):[];saveSession(current);showResults();
      const w=readWarn(r);if(w){lmsg("warn",w);return;}
      lmsg(r.entries.length?"info":"ok",r.entries.length?T("<b>Essai terminé :</b> {n} code(s) produits par la panne actuelle.",{n:r.entries.length}):T("<b>Essai terminé : aucun code.</b> Panne avant le southbridge (veille, NOR), ou panne intermittente."));};};
};

/* ===== En direct (boîte noire) ===== */
let liveT0=0,liveMark=null,liveSeen=null,liveNew=[];
function feed(html){const f=$("#feed");if(f.dataset.init!=="1"){f.innerHTML="";f.dataset.init="1";}f.insertAdjacentHTML("beforeend",`<div>${html}</div>`);f.scrollTop=f.scrollHeight;}
const tnow=()=>((performance.now()-liveT0)/1000).toFixed(1);
$("#bLive").onclick=async()=>{if(live){await stopLive();return;}
  live=true;busy=true;setBtns();$("#bLive").textContent=T("Arrêter");$("#bLiveMark").disabled=false;$("#feed").dataset.init="0";liveNew=[];liveMark=null;$("#liveRes").innerHTML="";
  liveT0=performance.now();feed(`<span class="t">t+0.0</span><span class="rec"></span>${T("Enregistrement démarré. Lecture de l'état initial…")}`);
  liveSeen=new Map();
  /* Les anciens codes ne sont connus qu'après une première lecture complète : sans elle, ils passeraient pour nouveaux. */
  const baseline=r=>{if(r.err||r.partial||r.bad)return false;r.entries.forEach(e=>liveSeen.set(e.raw,(liveSeen.get(e.raw)||0)+1));
    feed(`<span class="t">t+${tnow()}</span>${T("{n} code(s) déjà présents (ignorés). <b>Appuie maintenant sur le bouton de la console.</b>",{n:r.entries.length})}`);return true;};
  let ready=baseline(await readLog(true));if(!live)return;
  if(!ready)feed(`<span class="t">t+${tnow()}</span>${T("La console ne répond pas encore : attends « Appuie maintenant » avant d'appuyer sur le bouton.")}`);
  liveHook=(type,txt)=>{if(type==="ready")feed(`<span class="t">t+${tnow()}</span>${T("Invite reçue : le southbridge a redémarré.")}`);else if(type==="line")feed(`<span class="t">t+${tnow()}</span><span class="mut">${esc(txt)}</span>`);};
  let silent=0;
  while(live){
    const r=await readLog(true);if(!live)break;
    if(r.err){silent++;if(silent===3)feed(`<span class="t">t+${tnow()}</span><span class="mut">${T("La console ne répond plus (normal pendant un démarrage ou une coupure)…")}</span>`);}
    else{if(silent>=3)feed(`<span class="t">t+${tnow()}</span>${T("La console répond de nouveau.")}`);silent=0;
      if(!ready){ready=baseline(r);await sleep(700);continue;}
      const cnt=new Map();r.entries.forEach(e=>{const n=(cnt.get(e.raw)||0)+1;cnt.set(e.raw,n);if(n>(liveSeen.get(e.raw)||0)){liveSeen.set(e.raw,n);const at=liveMark!=null?` <span class="mut">(${T("{s} s après l'appui",{s:((performance.now()-liveMark)/1000).toFixed(1)})})</span>`:"";
        liveNew.push(e.raw);feed(`<span class="t">t+${tnow()}</span><span class="sev" style="background:${sevCol(e.info.g)}"></span><span class="code">${e.code}</span> ${esc(e.info.t)} ${tag(e.info.z)}${at}${e.sysTxt?` <span class="mut small">· ${esc(e.sysTxt)}</span>`:""}`);}});}
    await sleep(700);}
};
$("#bLiveMark").onclick=()=>{liveMark=performance.now();if(link&&link.kind==="sim"){const lk=link;setTimeout(()=>lk.powerOn(),900);}feed(`<span class="t">t+${tnow()}</span><b>⏵ ${T("Appui sur le bouton")}</b>`);};
async function stopLive(){live=false;liveHook=null;while(pending)await sleep(20);busy=false;setBtns();$("#bLive").textContent=T("Démarrer l'enregistrement");$("#bLiveMark").disabled=true;
  feed(`<span class="t">t+${tnow()}</span>${T("Enregistrement arrêté : {n} nouveau(x) code(s).",{n:liveNew.length})}`);
  if(liveNew.length){const s=newSession(liveNew,"direct",link?link.kind:"serial");saveSession(s);current=s;render($("#liveRes"),s);}
}

/* ===== Dump NOR ===== */
function parseNorLog(buf){
  const b=new Uint8Array(buf),dv=new DataView(buf),areas=[];
  for(const off of [0x1C5100,0x1CE100]){const recs=[];if(off+32>b.length)continue;
    for(let i=0;i+32<=0xB70&&off+i+32<=b.length;i+=32){const w=[];for(let k=0;k<8;k++)w.push(dv.getUint32(off+i+k*4,true));
      if(w[0]===0xFFFFFFFF||w[0]===0)continue;const h=x=>x.toString(16).toUpperCase().padStart(8,"0"),h4=x=>x.toString(16).toUpperCase().padStart(4,"0");
      if(!/^[89BCE]/.test(h(w[0])))continue;
      recs.push(["OK","00000000",h(w[0]),h(w[1]),h(w[2]),h(w[3]),h4(w[4]&0xFFFF),h4(w[4]>>>16),h4(w[5]&0xFFFF),h4(w[5]>>>16)].join(" "));}
    areas.push({off,recs});}
  areas.sort((a,b)=>b.recs.length-a.recs.length);return areas[0]||{off:null,recs:[]};
}
let norSerial="";
async function openNor(file){
  if(!file)return;const buf=await file.arrayBuffer(),u=new Uint8Array(buf);const {recs,off}=parseNorLog(buf);const info=norInfo(u);
  if($("#client").value===T("Simulation")||(norSerial&&info.serial!==norSerial&&current&&current.type==="NOR"))newConsole(); // autre console : fiche vide
  norSerial=info.serial||"";
  if(info.serial&&(!$("#client").value||$("#client").value===T("Simulation")))$("#client").value=info.serial;
  if(info.board&&BOARDS[info.board.replace("x","0")]&&!$("#board").value)$("#board").value=info.board.replace("x","0");
  $("#norInfo").innerHTML=`<div class="msg info small">${T("Journal trouvé : {n} enregistrement(s)",{n:recs.length})}${off?` ${T("à")} 0x${off.toString(16).toUpperCase()}`:""} · ${esc(file.name)}</div>`;
  current=newSession(recs,"NOR","nor");current.file=file.name;saveSession(current);render($("#norRes"),current);
  norEditorOpen(u,file.name);
}
$("#norFile").onchange=e=>openNor(e.target.files[0]);
const drop=$("#drop");["dragover","dragenter"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add("over");}));
["dragleave","drop"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove("over");}));
drop.addEventListener("drop",e=>openNor(e.dataTransfer.files[0]));

/* ===== Sessions ===== */
function newSession(raw,type,source){return Object.assign({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),date:new Date().toISOString(),type,source,raw},dossier());}
const memPleine=()=>modal(`<h2>${T("Lecture non enregistrée")}</h2><p>${T("La mémoire du navigateur est pleine ou bloquée. Exporte l'Atelier, supprime d'anciennes lectures, puis relis le journal. N'efface pas le journal de la console avant.")}</p><div class="row" style="justify-content:flex-end"><button class="btn pri" onclick="closeModal()">OK</button></div>`);
/* Demande au navigateur de ne pas effacer nos données quand le disque se remplit. */
const garderIci=()=>{try{navigator.storage.persist().catch(()=>{});}catch(e){}};
const MAX_LECTURES=800;
function saveSession(s){const h=store.get("gu_sessions",[]);h.unshift(s);garderIci();
  for(let i=h.length-1;i>0&&h.length>MAX_LECTURES;i--)if(!h[i].closure)h.splice(i,1); // les réparations clôturées partent en dernier
  const ok=store.set("gu_sessions",h.slice(0,MAX_LECTURES));if(!ok)memPleine();return ok;}
const typeName=s=>({lecture:T("lecture"),essai:T("essai"),direct:T("en direct"),"collé":T("collé"),mesures:T("mesures")})[s.type]||s.type;
function updateSession(s){const h=store.get("gu_sessions",[]);const i=h.findIndex(x=>x.id===s.id);if(i>=0){h[i]=s;if(!store.set("gu_sessions",h))memPleine();}}
/* L'Atelier en mémoire, relu seulement quand il a changé, avec un index code → réparations clôturées. À lire, jamais à modifier. */
let atelierVu={s:null,h:[],idx:new Map()};
function atelier(){let s=null;try{s=localStorage.getItem("gu_sessions");}catch(e){}
  if(s!==atelierVu.s){const h=store.get("gu_sessions",[]),idx=new Map();h.forEach(x=>{if(x.closure)new Set(x.raw.map(codeDe)).forEach(c=>{const l=idx.get(c);if(l)l.push(x);else idx.set(c,[x]);});});atelierVu={s,h,idx};}
  return atelierVu;}
const atelierFor=code=>atelier().idx.get(code)||[];

/* ===== Diagnostic croisé ===== */
function diagnose(entries,d){
  const sc={},why={};const add=(z,v,txt)=>{if(!z||v<=0)return;sc[z]=(sc[z]||0)+v;(why[z]=why[z]||[]).push(txt);};
  const real=entries.filter(e=>!isEmpty(e));const inc=incidents(real);
  const seen={};inc.forEach(g=>g.es.forEach(e=>{const w=e.info.g*(e===g.root?2:0.6)*(e.code==="80000009"?0.2:1);seen[e.code]=seen[e.code]||{w:0,e};seen[e.code].w+=w;}));
  Object.values(seen).forEach(({w,e})=>add(e.info.z,Math.min(w,14),T("code {c}",{c:e.code})));
  const has=re=>real.some(e=>re.test(e.code));
  if(has(/^80810001$/)&&has(/^80C00136$/))add("Wi-Fi/BT",10,T("80810001 + 80C00136 : 3,3 V du Wi-Fi en court, ligne coupée entre le module et le southbridge, ou module Wi-Fi mort"));
  if(has(/^80810001$/)&&has(/^C002/)){add("APU",6,"80810001 + C002xxxx");add("Alim",5,T("80810001 + C002xxxx : court sur 1.8V_SOC_VDDA ou régulateur 0,75 V (cas réparés)"));}
  if(has(/^80810001$/)&&has(/^C016/))add("SSD",6,T("80810001 + C016xxxx : PMIC du SSD et son fusible"));
  if(has(/^B0088108$/)||(has(/^808B00FF$/)&&has(/^C002/)))add("VRM",8,T("B0088108 / 808B00FF : contrôleur XDPE (cas réparé, mais un cas sans effet)"));
  if(has(/^8006/)&&has(/^C002/))add("VRM",4,T("VRM du GPU + APU muet : MOSFET de phase (cas réparés)"));
  if(has(/^808015/)||has(/^80801F12$/))add("APU",4,T("GDDR6 sans effet dans des cas réparés : rebillage de l'APU"));
  if(has(/^80(87|89)/)&&has(/^8091/))add("SSD",8,T("contrôleur + PMIC du SSD"));
  if(has(/^808C/)&&has(/^C002/)){add("USB-C",8,T("808Cxxxx avant C0020303 : bus I2C USB-C"));if(sc.APU)sc.APU*=0.6;}
  const c81=real.filter(e=>e.code==="C0810002").length;if(c81>=3)add("NOR",10+c81,`C0810002 ×${c81}`);
  const tmax=Math.max(-1,...real.map(e=>e.tsoc??-1));if(tmax>=85)add("Thermique",8,T("SoC à {t} °C",{t:tmax}));
  const S=SYMPTOMS[d.sym];if(S)Object.entries(S.z).forEach(([z,v])=>add(z,v*1.6,T("symptôme")));
  const conso=CONSO[d.mA]||null;if(conso)Object.entries(conso.z).forEach(([z,v])=>add(z,v*1.5,T("banc : {l}",{l:T(conso.lbl)})));
  if(conso&&conso.ok)["Alim","Southbridge","NOR"].forEach(z=>{if(sc[z])sc[z]*=0.5;});
  const B=BOARDS[d.board];if(B&&B.type==="Slim"&&has(/^C0810002$/))add("NOR",3,"Slim");
  if(B&&B.type==="Pro"&&has(/^808C/))add("USB-C",3,"PS5 Pro");
  const learn={},vues=new Set();
  Object.keys(seen).filter(c=>c!=="80000009"&&lookupCode(c).g>0).forEach(c=>atelierFor(c).forEach(s=>{if(s.closure.ok&&!vues.has(s.id)){vues.add(s.id);learn[s.closure.zone]=(learn[s.closure.zone]||0)+1;}}));
  Object.entries(learn).forEach(([z,n])=>add(z,3*n,T("{n} réparation(s) de ton atelier",{n})));
  mesEffets(d.mes,add,(z,f)=>{if(sc[z])sc[z]*=f;});
  const tot=Object.values(sc).reduce((a,b)=>a+b,0);
  const rank=Object.entries(sc).sort((a,b)=>b[1]-a[1]).map(([z,v])=>({z,v,p:tot?Math.round(v/tot*100):0,why:[...new Set(why[z])]}));
  return {rank,conso,inc,real,tmax,learn};
}
function assistHTML(s){
  const entries=(s?s.raw:[]).map(decodeRecord);const d=s?{board:s.board,sym:s.sym,mA:s.mA,mes:s.mes}:dossier();
  const a=diagnose(entries,d);
  if(!a.rank.length)return `<div class="msg info">${T("Renseigne au moins un symptôme ou une consommation sur banc dans la barre du haut, ou fais une lecture.")}</div>`;
  const top=a.rank[0],B=BOARDS[d.board];
  return `<div class="card"><div class="mut small">${T("Zones suspectes")} — ${T("{n} code(s)",{n:entries.filter(e=>!isEmpty(e)).length})}${d.sym?" · "+esc(T(SYMPTOMS[d.sym].lbl)):""}${CONSO[d.mA]?" · "+T("banc")+" "+esc(T(CONSO[d.mA].lbl)):""}${d.board?" · "+esc(d.board):""}</div>
   ${a.conso?`<div class="piste ${a.conso.ok?"":"mid"}">${T("Banc")}${COLON}${esc(T(a.conso.lbl))}${a.conso.ok?" → "+T("veille saine : la panne survient après l'appui (APU, VRM, mémoire, SSD)."):""}</div>`:""}
   ${a.rank.slice(0,6).map(r=>`<div class="rank"><span class="nm">${tag(r.z)}</span><div class="bar"><div style="width:${r.p}%;background:${ZONES[r.z]||"#94a3b8"}"></div></div><span class="pct">${r.p}%</span></div><div class="why">${esc(r.why.slice(0,5).join(" · "))}</div>`).join("")}
   <h3>${T("Par où commencer : {z}",{z:T(top.z)})}</h3><ol>${stepsFor(top.z,d.board).map(x=>`<li>${esc(x)}</li>`).join("")}</ol>
   <button class="btn" onclick="show('mesures')">🎯 ${T("Mesurer pas à pas")}</button>
   ${a.rank[1]&&a.rank[1].p>=20?`<h3>${T("Ensuite : {z}",{z:T(a.rank[1].z)})}</h3><ol>${stepsFor(a.rank[1].z,d.board).slice(0,3).map(x=>`<li>${esc(x)}</li>`).join("")}</ol>`:""}
   ${B?`<div class="small mut">${esc(d.board)}${COLON}${esc(T(B.n))}</div>`:""}
   ${Object.keys(a.learn).length?`<div class="piste small">🧠 ${T("Ton atelier a déjà réparé des cartes avec ces codes : {l}. Plus tu clôtures de réparations, plus ce classement colle à ta réalité.",{l:Object.entries(a.learn).map(([z,n])=>`${esc(T(z))} (${n})`).join(", ")})}</div>`:""}</div>`;
}
function renderAssist(){$("#assistOut").innerHTML=assistHTML(current&&current.raw.length?current:Object.assign({raw:current?current.raw:[]},dossier()));if($("#t-mesures").classList.contains("act"))renderMes();ficheVue=dossier();garderFiche();}

/* ===== Rendu ===== */
const sevCol=g=>["#64748b","#22c55e","#f59e0b","#ef4444"][g]||"#64748b";
const relTxt=k=>T(({c:"confirmé",p:"probable",i:"à confirmer"})[k]||"");
const tag=z=>`<span class="tag" style="background:${ZONES[z]||"#94a3b8"}">${esc(T(z))}</span>`;
function infoBlock(info,e){
  const notes=store.get("gu_notes",{}),at=atelierFor(info.code);
  let h=`<div><span class="code">${info.code}</span> ${tag(info.z)} <span class="mut small">· ${relTxt(info.k)}${info.exact?"":" · "+T("décodé par famille")}</span></div><div style="margin:4px 0 6px;font-weight:600">${esc(info.t)}</div>`;
  if(info.fam&&info.fam!==info.t)h+=`<div class="mut small">${T("Famille")}${COLON}${esc(info.fam)}</div>`;
  h+=`<b class="small mut">${T("À contrôler")}</b><ul>${(info.v||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;
  if(info.n)h+=`<div class="small">ℹ ${esc(info.n)}</div>`;
  if(info.cas)h+=`<div class="piste small"><b>${T("Cas réel")}${COLON.trimEnd()}</b> ${esc(info.cas)}</div>`;
  if(at.length)h+=`<div class="piste small"><b>${T("Dans ton atelier")}${COLON.trimEnd()}</b> ${at.slice(0,5).map(s=>`${esc(s.board||"?")} — ${esc(s.closure.fix||T(s.closure.zone))} ${s.closure.ok?"✅":"❌"}`).join(" · ")}</div>`;
  if(e)h+=`<div class="kv" style="margin-top:8px"><b>${T("Date")}</b><span>${esc(e.date||"—")}</span><b>${T("Étape atteinte")}</b><span>${esc(e.sysTxt||"—")}</span><b>${T("Dernière séquence")}</b><span><span class="code">${esc(e.seq||"—")}</span> ${esc(e.seqTxt||"")}</span><b>${T("État du système")}</b><span>${esc(e.osTxt||"—")}</span><b>${T("Démarrée par")}</b><span>${esc(e.upTxt||"—")}</span><b>${T("Périphériques actifs")}</b><span>${esc(e.devTxt||"—")}</span><b>${T("Températures")}</b><span>${e.tsoc!=null?e.tsoc+" °C SoC":"— SoC"} · ${e.tenv!=null?e.tenv+" °C "+T("ambiante"):"— "+T("ambiante")}</span><b>${T("Ligne brute")}</b><span class="code small">${esc(e.raw)}${e.csOk===false?' <span class="cs n">✗ checksum</span>':""}</span></div>`;
  h+=`<div style="margin-top:8px"><b class="small mut">${T("Mes notes sur ce code")}</b><textarea data-note="${info.code}" style="width:100%;height:52px" placeholder="${T("Révision de carte, ce qui a marché…")}">${esc(notes[info.code]||"")}</textarea></div>`;
  return h;
}
document.addEventListener("change",ev=>{const c=ev.target.dataset&&ev.target.dataset.note;if(c){const n=store.get("gu_notes",{});if(ev.target.value.trim())n[c]=ev.target.value;else delete n[c];store.set("gu_notes",n);}});
let lastTarget=null;
function showResults(){render($("#results"),current);}
function rerender(){if(lastTarget&&current)render(lastTarget,current);}
function render(el,s){
  const autre=current!==s,vue=!autre&&el.dataset.vue||"syn";if(autre)mesOublie();lastTarget=el;current=s;mesNeuf=false;setDossier(s);if(autre)montreCourant();renderAssist();
  const entries=s.raw.map(decodeRecord).filter(e=>!isEmpty(e));const inc=incidents(entries);
  const title=T({lecture:"Journal",essai:"Résultat de l'essai",direct:"Codes capturés en direct",NOR:"Journal lu dans la NOR","collé":"Journal collé",mesures:"Mesures sans lecture UART"}[s.type]||"Journal");
  const head=`<div class="row" style="margin-bottom:10px"><h2 style="margin:0">${title}${s.board?" · "+esc(s.board):""}${s.client?" · "+esc(s.client):""}</h2><div class="spacer"></div>
   <button class="btn" data-act="close">${s.closure?"✔ "+T("Réparation clôturée"):T("Clôturer la réparation")}</button><button class="btn" data-act="share">${T("Partager avec la communauté")}</button><button class="btn" data-act="img">${T("Image à partager")}</button><button class="btn" data-act="txt">${T("Copier le compte rendu")}</button><button class="btn" data-act="print">${T("Imprimer")}</button></div>`;
  if(!entries.length&&s.type==="mesures"){const L=mesTexte(s);el.innerHTML=head+`<div class="synth"><div class="card"><div class="mut small">${T("Mesures relevées")}</div>${L.map(x=>`<div style="margin:4px 0">${esc(x.slice(2))}</div>`).join("")||"—"}</div><div>${assistHTML(s)}</div></div>`;bindRes(el,s);return;}
  if(!entries.length){el.innerHTML=head+`<div class="msg ok">${T("<b>Journal vide</b> : aucune erreur enregistrée. Si la console est en panne, fais un <b>essai guidé</b> ou passe en <b>direct</b> : la panne n'a peut-être pas été journalisée, ou elle survient avant le southbridge (veille, NOR).")}</div>`+assistHTML(s);bindRes(el,s);return;}
  el.innerHTML=head+`<div class="tabs2"><button data-v="syn" class="act">${T("Synthèse")}</button><button data-v="inc">${T("Incidents")} (${inc.length})</button><button data-v="ent">${T("Toutes les entrées")} (${entries.length})</button></div>
  <div data-p="syn">${synthHTML(s,entries,inc)}</div>
  <div data-p="inc" style="display:none">${incHTML(inc)}</div>
  <div data-p="ent" style="display:none"><div class="card" style="padding:0"><table><thead><tr><th>#</th><th>${T("Code")}</th><th>${T("Signification")}</th><th>${T("Étape")}</th><th>${T("Séquence")}</th><th>SoC</th><th>${T("Date")}</th></tr></thead><tbody>
  ${entries.map((e,i)=>`<tr class="ent"><td class="mut">${i}</td><td><span class="sev" style="background:${sevCol(e.info.g)}"></span><span class="code">${e.code}</span>${s.prevCodes&&!s.prevCodes.includes(e.code)?`<span class="new">${T("NOUVEAU")}</span>`:""}</td><td>${esc(e.info.t)} ${tag(e.info.z)}</td><td class="small">${esc(e.sysTxt||"—")}</td><td class="small"><span class="code">${esc(e.seq||"")}</span> ${esc((e.seqTxt||"").split(" / ")[0])}</td><td class="small">${e.tsoc!=null?e.tsoc+" °C":"—"}</td><td class="small mut">${esc(e.date||"—")}</td></tr><tr style="display:none"><td colspan="7" class="det">${infoBlock(e.info,e)}</td></tr>`).join("")}
  </tbody></table></div></div>`;
  el.querySelectorAll("tr.ent").forEach(tr=>tr.onclick=()=>{const d=tr.nextElementSibling;d.style.display=d.style.display==="none"?"":"none";});
  el.querySelectorAll(".tabs2 button").forEach(b=>b.onclick=()=>{el.querySelectorAll(".tabs2 button").forEach(x=>x.classList.toggle("act",x===b));el.querySelectorAll("[data-p]").forEach(p=>p.style.display=p.dataset.p===b.dataset.v?"":"none");el.dataset.vue=b.dataset.v;});
  el.dataset.vue="syn";if(vue!=="syn")el.querySelector(`.tabs2 [data-v="${vue}"]`).click();
  bindRes(el,s);
}
function synthHTML(s,entries,inc){
  const roots={};inc.forEach(g=>{if(!g.onlyAc){const c=g.root.code;roots[c]=(roots[c]||0)+1;}});
  const uniq={};entries.forEach(e=>{uniq[e.code]=uniq[e.code]||{e,n:0};uniq[e.code].n++;});
  const lastInc=[...inc].reverse().find(g=>!g.onlyAc)||inc[inc.length-1];const m=lastInc.root;
  const pist=[];
  const banks=new Set();entries.filter(e=>/^8080(11|15|16)/.test(e.code)).forEach(e=>BANKS(e.code).forEach(b=>banks.add(b)));
  if(banks.size)pist.push(["hi",banks.size>=6?T("<b>GDDR6 : {n} puces sur 8</b> — peu probable qu'elles soient toutes mortes : APU et alimentation mémoire d'abord.",{n:banks.size}):T("<b>GDDR6 visées : {b}</b>. Contrôler soudure, coins et rail, puis remplacer par la même référence.",{b:[...banks].sort().join(", ")})]);
  if(uniq["80C00140"])pist.push(["mid",T("<b>80C00140</b> = arrêt forcé au bouton. Demander au client s'il a dû maintenir le bouton : si oui, la console était figée.")]);
  const acOnly=inc.filter(g=>g.onlyAc).length;if(acOnly)pist.push(["lo",T("{n} incident(s) ne contiennent qu'une coupure secteur (80000009) : débranchements, rien d'anormal.",{n:acOnly})]);
  const acOpen=inc.filter(g=>g.ac&&!g.onlyAc).length;if(acOpen)pist.push(["mid",T("{n} incident(s) commencent par une coupure secteur : les codes qui suivent peuvent venir du débranchement lui-même. Confirme avec un essai guidé.",{n:acOpen})]);
  const ts=entries.map(e=>e.tsoc).filter(x=>x!=null);if(ts.length&&Math.max(...ts)>=85)pist.push(["hi",T("<b>SoC jusqu'à {t} °C</b> au moment des erreurs : refroidissement.",{t:Math.max(...ts)})]);
  const stages={};entries.filter(e=>e.info.g>=2&&e.sys!=null).forEach(e=>stages[e.sys]=(stages[e.sys]||0)+1);const st=Object.entries(stages).sort((a,b)=>b[1]-a[1])[0];
  if(st&&SYS_HINT[st[0]])pist.push(["mid",`<b>${T("Étape atteinte")}${COLON}${esc(T(SYS_STATE[st[0]]))}</b>. ${T(SYS_HINT[st[0]])}`]);
  if(m.seqTxt)pist.push(["lo",T("Dernière étape de séquence enregistrée : {s}.",{s:`<span class="code">${esc(m.seq)}</span> ${esc(m.seqTxt)}`})]);
  const unk=Object.keys(uniq).filter(c=>!uniq[c].e.info.exact&&!uniq[c].e.info.famHit);if(unk.length)pist.push(["mid",T("Code(s) inconnu(s) : {c}. Partage-le avec la communauté pour qu'on le documente.",{c:unk.map(c=>"<span class=code>"+c+"</span>").join(", ")})]);
  return `<div class="synth"><div class="card"><div class="mut small">${T("Cause probable du dernier incident")}</div>
   <div class="main-suspect" style="border-color:${sevCol(m.info.g)}"><div class="code">${m.code} ${tag(m.info.z)}</div><div style="font-weight:600;margin:4px 0">${esc(m.info.t)}</div>
   <div class="mut small">${relTxt(m.info.k)} · ${T("cause racine de {a} incident(s) sur {b}",{a:roots[m.code]||1,b:inc.length})}${m.date?" · "+esc(m.date):""}</div><ul>${(m.info.v||[]).slice(0,4).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
   ${m.info.cas?`<div class="piste small"><b>${T("Cas réel")}${COLON.trimEnd()}</b> ${esc(m.info.cas)}</div>`:""}</div>
   ${pist.length?`<h3>${T("Analyse")}</h3>`+pist.map(([l,t])=>`<div class="piste ${l==="hi"?"hi":l==="mid"?"mid":""}">${t}</div>`).join(""):""}</div>
   <div>${assistHTML(s)}<div class="card"><div class="mut small">${T("Codes distincts")}</div>${Object.values(uniq).sort((a,b)=>b.e.info.g-a.e.info.g||b.n-a.n).map(({e,n})=>`<div class="small" style="margin:3px 0"><span class="sev" style="background:${sevCol(e.info.g)}"></span><span class="code">${e.code}</span> ×${n} — ${esc(e.info.t)}${s.prevCodes&&!s.prevCodes.includes(e.code)?`<span class="new">${T("NOUVEAU")}</span>`:""}</div>`).join("")}</div></div></div>`;
}
function incHTML(inc){
  return `<div class="card"><p class="mut small">${T("Un incident = toutes les entrées écrites au même instant par le southbridge. La cause racine est le code le plus grave de l'incident, hors coupure secteur.")}</p>`+
  [...inc].reverse().map(g=>`<div class="inc ${g.onlyAc?"lo":g.root.info.g>=3?"hi":""}"><div><b>${g.root.date?esc(g.root.date):T("Sans horodatage")}</b>${g.prev!=null?` <span class="mut small">· ${T("{d} après l'incident précédent",{d:dur(g.prev)})}</span>`:""}${g.onlyAc?` <span class="mut small">· ${T("simple coupure secteur")}</span>`:""}</div>
   <div>${g.es.map(e=>`<span class="code ${e===g.root?"":"mut"}" title="${esc(e.info.t)}">${e===g.root?"★ ":""}${e.code}</span>`).join(" → ")}</div>
   <div class="small">${esc(g.root.info.t)} ${tag(g.root.info.z)}${g.root.sysTxt?" · "+esc(g.root.sysTxt):""}${g.tmax>0?" · SoC "+g.tmax+" °C":""}${g.root.seqTxt?` · ${T("séq.")} <span class="code">${esc(g.root.seq)}</span> ${esc(g.root.seqTxt.split(" / ")[0])}`:""}</div></div>`).join("")+`</div>`;
}
/* Le nom de l'atelier du réparateur, puis l'outil et son auteur */
const signature=()=>[settings().atelier,T("Fait avec Galaxy UART Pro, outil gratuit de Galaxyphone (La Ferté-Saint-Aubin)")].filter(Boolean);
function report(s,anon){
  const entries=s.raw.map(decodeRecord).filter(e=>!isEmpty(e)),inc=incidents(entries),a=diagnose(entries,s);
  const L=[`GALAXY UART PRO ${VERSION} — ${T("compte rendu du {d}",{d:new Date(s.date).toLocaleString(LOCALE)})}`,`${T("Carte")}${COLON}${s.board||"?"}${anon?"":` · ${T("Client")}${COLON}${s.client||"-"}`} · ${T("Symptôme")}${COLON}${s.sym?T(SYMPTOMS[s.sym].lbl):"-"}${anon?"":" "+(s.symptom||"")} · ${T("Banc")}${COLON}${CONSO[s.mA]?T(CONSO[s.mA].lbl):"-"}`,`${T("Source")}${COLON}${typeName(s)}`,""];
  const LM=mesTexte(s);if(LM.length)L.push(T("Mesures")+COLON.trimEnd(),...LM,"");
  if(!entries.length){if(s.type!=="mesures")L.push(T("Journal vide : aucune erreur enregistrée."));if(a.rank.length)L.push(T("Zones suspectes")+COLON+a.rank.slice(0,4).map(r=>`${T(r.z)} ${r.p}%`).join(", "));}
  else{const last=[...inc].reverse().find(g=>!g.onlyAc)||inc[inc.length-1];L.push(T("Cause probable")+COLON+last.root.code+" — "+last.root.info.t+" ["+T(last.root.info.z)+"]","");
    L.push(T("Zones suspectes")+COLON+a.rank.slice(0,4).map(r=>`${T(r.z)} ${r.p}%`).join(", "),"");
    L.push(T("Incidents")+COLON.trimEnd());[...inc].reverse().forEach(g=>L.push(`- ${g.root.date||"?"}${COLON}${g.es.map(e=>e.code).join(" > ")}`));
    L.push("",T("Codes")+COLON.trimEnd());const u={};entries.forEach(e=>u[e.code]=(u[e.code]||0)+1);Object.entries(u).forEach(([c,n])=>L.push(`- ${c} x${n}${COLON}${lookupCode(c).t}`));}
  if(s.closure)L.push("",`${T("Réparation")}${COLON}${s.closure.fix||T(s.closure.zone)} — ${s.closure.ok?T("réparée"):T("non réparée")}`);
  if(anon){L.push("",T("Lignes brutes")+COLON.trimEnd());entries.forEach(e=>L.push("    "+e.raw.replace(/:[0-9A-F]{2}$/i,"")));}
  else L.push("",...signature());
  return L.join("\n");
}
function bindRes(el,s){
  const q=a=>el.querySelector(`[data-act="${a}"]`);
  q("txt").onclick=async()=>{try{await navigator.clipboard.writeText(report(s));q("txt").textContent=T("Copié ✓");}catch(e){modal(`<h2>${T("Compte rendu")}</h2><textarea style="width:100%;height:300px">${esc(report(s))}</textarea><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" onclick="closeModal()">${T("Fermer")}</button></div>`);}};
  q("print").onclick=()=>{$("#print").innerHTML=`<h1>${T("Fiche de diagnostic PS5")}</h1><pre style="white-space:pre-wrap;font:13px Consolas,monospace">${esc(report(s))}</pre>`;window.print();};
  q("img").onclick=()=>shareImage(s);
  q("close").onclick=()=>closeRepair(s,el);
  q("share").onclick=()=>shareCommunity(s);
}

/* ===== Clôture ===== */
function closeRepair(s,el){
  const c=s.closure||{};const zs=Object.keys(ZONES).filter(z=>z!=="Info");
  modal(`<h2>${T("Clôturer la réparation")}</h2><p class="mut small">${T("Ce que tu notes ici nourrit l'Assistant : la prochaine carte avec ces codes profitera de ton expérience (et de celle de tes collègues si vous partagez l'export).")}</p>
  <label class="f">${T("Zone réellement en cause")}<select id="cz">${zs.map(z=>`<option value="${z}" ${c.zone===z?"selected":""}>${esc(T(z))}</option>`).join("")}</select></label>
  <label class="f" style="margin-top:8px">${T("Ce qui a été fait")}<input type="text" id="cf" value="${esc(c.fix||"")}" placeholder="${T("ex. GDDR6 banc 6 remplacée (Samsung)")}"></label>
  <label class="f" style="margin-top:8px">${T("Résultat")}<select id="co"><option value="1" ${c.ok!==false?"selected":""}>${T("Réparée")}</option><option value="0" ${c.ok===false?"selected":""}>${T("Non réparée")}</option></select></label>
  <div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn" onclick="closeModal()">${T("Annuler")}</button><button class="btn pri" id="cSave">${T("Enregistrer")}</button></div>`);
  $("#cSave").onclick=()=>{s.closure={zone:$("#cz").value,fix:$("#cf").value.trim(),ok:$("#co").value==="1",date:new Date().toISOString()};
    const h=store.get("gu_sessions",[]);if(!h.some(x=>x.id===s.id))saveSession(s);else updateSession(s);closeModal();render(el,s);};
}

/* ===== Partage communautaire (anonyme) ===== */
function shareCommunity(s){
  partager(`[${T("Cas")}] ${s.board||"PS5"} — ${[...new Set(s.raw.map(codeDe))].filter(c=>!/^F{8}$/.test(c)).slice(0,3).join(", ")}`,report(s,true),"cas");
}
function partager(title,txt,label){
  const body=txt+`\n\n_${T("Envoyé depuis Galaxy UART Pro {v}",{v:VERSION})}_`,repo=settings().repo;
  const url=repo?`https://github.com/${repo}/issues/new?labels=${label}&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body.slice(0,2500))}`:"";
  modal(`<h2>${T("Partager avec la communauté")}</h2><p class="small mut">${T("Texte anonyme : ni nom de client, ni numéro de série, ni notes privées. Seulement la carte, le symptôme, le banc, les mesures, les codes et la réparation. Relis-le avant d'envoyer.")}</p>
   <textarea id="shTxt" style="width:100%;height:240px">${esc(body)}</textarea>
   <div class="row" style="margin-top:10px;justify-content:flex-end"><button class="btn" onclick="closeModal()">${T("Fermer")}</button><button class="btn" id="shCopy">${T("Copier")}</button>${url?`<a class="btn pri" href="${esc(url)}" target="_blank" rel="noopener">${T("Ouvrir sur GitHub")}</a>`:`<span class="small mut">${T("Dépôt GitHub non configuré (À propos → Réglages).")}</span>`}</div>`);
  $("#shCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("#shTxt").value);$("#shCopy").textContent=T("Copié ✓");}catch(e){$("#shTxt").select();}};
}

/* ===== Image à partager ===== */
function shareImage(s){
  const entries=s.raw.map(decodeRecord).filter(e=>!isEmpty(e)),inc=incidents(entries),a=diagnose(entries,s);
  const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,"#0b1020");gr.addColorStop(1,"#1d1446");g.fillStyle=gr;g.fillRect(0,0,W,H);
  const t=(txt,x,y,sz,col="#e6ebf5",w="600",font="Segoe UI")=>{g.font=`${w} ${sz}px ${font}, sans-serif`;g.fillStyle=col;g.fillText(txt,x,y);};
  const wrap=(txt,x,y,maxW,sz,col,lh)=>{g.font=`500 ${sz}px Segoe UI, sans-serif`;g.fillStyle=col;let line="";for(const w of String(txt).split(" ")){if(g.measureText(line+w).width>maxW){g.fillText(line,x,y);y+=lh;line="";}line+=w+" ";}g.fillText(line,x,y);return y+lh;};
  const lg=g.createLinearGradient(70,0,600,0);lg.addColorStop(0,"#6d8cff");lg.addColorStop(1,"#a78bfa");g.font="800 64px Segoe UI, sans-serif";g.fillStyle=lg;g.fillText("Galaxy UART Pro",70,130);
  t(settings().atelier||T("Diagnostic PS5 · Galaxyphone"),72,180,30,"#8b97b5","500");
  t(`${s.board||"PS5"}  ·  ${new Date(s.date).toLocaleDateString(LOCALE)}`,72,250,34,"#e6ebf5","600");
  let y=330;
  if(!entries.length){t(T("Journal vide"),72,y+40,56,"#22c55e","800");y+=110;}
  else{const last=[...inc].reverse().find(x=>!x.onlyAc)||inc[inc.length-1];
    g.fillStyle="rgba(255,255,255,.05)";g.fillRect(60,y,W-120,330);g.fillStyle=sevCol(last.root.info.g);g.fillRect(60,y,10,330);
    t(T("CAUSE PROBABLE"),100,y+55,26,"#8b97b5","700");t(last.root.code,100,y+140,84,"#ffffff","800","Consolas");
    y=wrap(last.root.info.t,100,y+205,W-200,36,"#e6ebf5",46);y=Math.max(y,660)+50;
    t(T("ZONES SUSPECTES"),72,y,26,"#8b97b5","700");y+=30;
    a.rank.slice(0,4).forEach(r=>{y+=58;t(T(r.z),72,y,32,"#e6ebf5","600");g.fillStyle="#1a2340";g.fillRect(330,y-26,600,26);g.fillStyle=ZONES[r.z]||"#94a3b8";g.fillRect(330,y-26,6*r.p,26);t(r.p+" %",950,y,30,"#e6ebf5","700");});
    y+=80;t(T("{e} entrée(s) · {i} incident(s) analysés",{e:entries.length,i:inc.length}),72,y,28,"#8b97b5","500");}
  if(s.closure&&s.closure.ok){y+=70;t("✔ "+T("Réparée")+COLON+(s.closure.fix||T(s.closure.zone)).slice(0,40),72,y,34,"#22c55e","700");}
  t("Galaxyphone · La Ferté-Saint-Aubin",72,H-90,30,"#e6ebf5","600");t(T("Outil gratuit pour la communauté des réparateurs"),72,H-50,26,"#8b97b5","500");
  c.toBlob(b=>{const u=URL.createObjectURL(b);modal(`<h2>${T("Image à partager")}</h2><img src="${u}" style="width:100%;border-radius:10px"><div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" onclick="closeModal()">${T("Fermer")}</button><a class="btn pri" href="${u}" download="diagnostic-ps5-${(s.board||"galaxy").replace(/[^\w-]+/g,"_")}.png">${T("Télécharger")}</a></div>`);},"image/png");
}

/* ===== Terminal ===== */
$("#tSend").onclick=async()=>{const v=$("#tIn").value.trim();if(!v||!link)return;
  if(/^errlog\s+clear$/i.test(v)&&!await confirmBox(T("Effacer le journal ?"),`<p>${T("Le bouton « Effacer le journal » sauvegarde les codes avant. Envoyer quand même ?")}</p>`,T("Envoyer")))return;
  if($("#tCs").checked)await cmd(v);else{log("tx",v);await link.write(v+EOLS[$("#eol").value]);}$("#tIn").value="";};
$("#tIn").addEventListener("keydown",e=>{if(e.key==="Enter")$("#tSend").click();});
$$("[data-q]").forEach(b=>b.onclick=()=>{if(link)cmd(b.dataset.q);});
$("#tClr").onclick=()=>term.innerHTML="";
$("#tSave").onclick=()=>download("uart-"+new Date().toISOString().slice(0,19).replace(/:/g,"-")+".txt",term.innerText);
function download(name,text){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/plain"}));a.download=name;a.click();}

/* ===== Base ===== */
function fillZones(){$("#bz").innerHTML=`<option value="">${T("Toutes les zones")}</option>`+Object.keys(ZONES).map(z=>`<option value="${z}">${esc(T(z))}</option>`).join("");}
fillZones();
function renderBase(){
  const q=$("#bq").value.trim().toUpperCase(),z=$("#bz").value,notes=store.get("gu_notes",{});
  if(/^[0-9A-F]{8}$/.test(q))$("#bdet").innerHTML=`<div class="card">${infoBlock(lookupCode(q))}</div>`;
  const items=Object.keys(CODES).filter(c=>c!=="FFFFFFFF").map(c=>[c,lookupCode(c)]).filter(([c,v])=>(!z||v.z===z)&&(!q||c.includes(q)||(v.t+" "+(v.v||[]).join(" ")+" "+(v.cas||"")+" "+(notes[c]||"")).toUpperCase().includes(q)));
  const comp=z?[]:compTrouve(q);
  $("#blist").innerHTML=comp.map(([k,id,t])=>`<div class="it" data-k="${k}" data-id="${id}"><span>${k==="f"?"⚡":"🎯"}</span><span class="code">${k==="f"?id:T("Mesure")}</span><span>${esc(t)}</span></div>`).join("")+`<div class="it mut small">${T("{n} codes exacts · + familles décodées automatiquement (GDDR6 808011/15/16xx, PMIC 8091xxxx, accès C0xxxxxx, VRM 8005/8006xxxx…)",{n:items.length})}</div>`+items.map(([c,v])=>`<div class="it" data-c="${c}"><span class="sev" style="background:${sevCol(v.g)}"></span><span class="code">${c}</span><span>${esc(v.t)}</span>${notes[c]?"✎":""}${atelierFor(c).length?"🧠":""}</div>`).join("");
  $$("#blist .it[data-k]").forEach(d=>d.onclick=()=>{if(d.dataset.k==="f")$("#bdet").innerHTML=ficheFusible(d.dataset.id);else{mesChoix=d.dataset.id;show("mesures");}});
  $$("#blist .it[data-c]").forEach(d=>d.onclick=()=>$("#bdet").innerHTML=`<div class="card">${infoBlock(lookupCode(d.dataset.c))}</div>`);
}
$("#bq").oninput=renderBase;$("#bz").onchange=renderBase;

/* ===== Coller ===== */
function parsePasted(txt){const out=[];
  txt.split(/\r?\n/).forEach(l=>{l=l.trim();if(!l)return;
    const rec=l.match(/(?:OK\s+0{8}\s+)?([0-9A-F]{8}\s+[0-9A-F]{8}\s+[0-9A-F]{8}\s+[0-9A-F]{8}(?:\s+[0-9A-F]{4}){0,4})/i);
    if(rec){out.push("OK 00000000 "+rec[1].toUpperCase());return;}
    if(/^(NG|errlog|\$\$)/i.test(l))return;
    (l.match(/\b[0-9A-F]{8}\b/gi)||[]).forEach(c=>{if(!/^0{8}$/.test(c))out.push("OK 00000000 "+c.toUpperCase());});});return out;}
let pasted=null;
$("#bPaste").onclick=()=>{pasted=newSession(parsePasted($("#paste").value),"collé","collé");render($("#presults"),pasted);};
$("#bPasteSave").onclick=()=>{if(!pasted)$("#bPaste").click();saveSession(pasted);$("#bPasteSave").textContent=T("Enregistré ✓");};

/* ===== Atelier ===== */
function renderAtelier(){
  const h=atelier().h,cl=h.filter(s=>s.closure),ok=cl.filter(s=>s.closure.ok);
  const byZone={};ok.forEach(s=>byZone[s.closure.zone]=(byZone[s.closure.zone]||0)+1);
  const codeCount={};h.filter(s=>s.source!=="sim").forEach(s=>new Set(s.raw.map(codeDe)).forEach(c=>{if(!/^F{8}$/.test(c))codeCount[c]=(codeCount[c]||0)+1;}));
  $("#astats").innerHTML=`<div><span class="stat"><b>${h.length}</b>${T("lectures")}</span><span class="stat"><b>${cl.length}</b>${T("réparations clôturées")}</span><span class="stat"><b class="ok-t">${cl.length?Math.round(ok.length/cl.length*100):0} %</b>${T("réussite")}</span></div>
   ${Object.keys(byZone).length?`<div class="card"><div class="mut small">${T("Pannes réparées par zone")}</div>${Object.entries(byZone).sort((a,b)=>b[1]-a[1]).map(([z,n])=>`<div class="zbar"><span>${esc(T(z))}</span><div style="width:${n/Math.max(...Object.values(byZone))*200}px;background:${ZONES[z]}"></div> ${n}</div>`).join("")}</div>`:""}
   ${Object.keys(codeCount).length?`<div class="card"><div class="mut small">${T("Codes les plus vus dans ton atelier")}</div>${Object.entries(codeCount).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([c,n])=>`<div class="small"><span class="code">${c}</span> ×${n} — ${esc(lookupCode(c).t)}</div>`).join("")}</div>`:""}`;
  const q=$("#hq").value.trim().toLowerCase();const mots=s=>[s.client,s.board,s.symptom,SYMPTOMS[s.sym]&&T(SYMPTOMS[s.sym].lbl),s.closure&&s.closure.fix,s.closure&&T(s.closure.zone),typeName(s),FD_ICI.format(new Date(s.date)),...s.raw].join(" ").toLowerCase();const f=h.filter(s=>!q||mots(s).includes(q));
  $("#hlist").innerHTML=f.length?`<div class="card" style="padding:0"><table><thead><tr><th>${T("Date")}</th><th>${T("Source")}</th><th>${T("Carte")}</th><th>${T("Client")}</th><th>${T("Codes")}</th><th>${T("Réparation")}</th><th></th></tr></thead><tbody>${f.map(s=>{const cs=[...new Set(s.raw.map(codeDe))].filter(c=>!/^F{8}$/.test(c));return `<tr><td class="small">${FD_ICI.format(new Date(s.date))}</td><td class="small">${esc(typeName(s))}${s.source==="sim"?" (simu)":""}</td><td>${esc(s.board||"?")}</td><td>${esc(s.client||"")}</td><td class="code small">${cs.slice(0,4).join(" ")}${cs.length>4?" …":""}${cs.length?"":T("vide")}</td><td class="small">${s.closure?(s.closure.ok?"✅ ":"❌ ")+esc(s.closure.fix||T(s.closure.zone)):"—"}</td><td><button class="btn" data-o="${esc(s.id)}">${T("Ouvrir")}</button> <button class="btn danger" data-d="${esc(s.id)}">✕</button></td></tr>`;}).join("")}</tbody></table></div>`:`<p class="mut">${T("Aucune lecture pour l'instant.")}</p>`;
  $$("[data-o]").forEach(b=>b.onclick=()=>{const s=store.get("gu_sessions",[]).find(x=>x.id===b.dataset.o);if(!s){renderAtelier();return;}show("lecture");render($("#results"),s);});
  $$("[data-d]").forEach(b=>b.onclick=async()=>{if(await confirmBox(T("Supprimer cette lecture ?"),`<p>${T("Elle disparaîtra de l'atelier sur ce PC.")}</p>`,T("Supprimer"))){store.set("gu_sessions",store.get("gu_sessions",[]).filter(x=>x.id!==b.dataset.d));renderAtelier();}});
}
$("#hq").oninput=renderAtelier;
$("#hExp").onclick=()=>download("galaxy-uart-atelier-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify({app:"Galaxy UART Pro",version:VERSION,sessions:store.get("gu_sessions",[]),notes:store.get("gu_notes",{}),saines:sainesDe()},null,1));
/* Fichier reçu d'un collègue : on n'importe que des lectures bien formées. */
const okSession=s=>s&&/^[a-z0-9]{6,24}$/i.test(s.id)&&typeof s.date==="string"&&!isNaN(Date.parse(s.date))&&Array.isArray(s.raw)&&s.raw.every(x=>/^[\w\s:]*$/.test(x));
const court=(v,n)=>typeof v==="string"?v.slice(0,n):"",connu=(o,k)=>typeof k==="string"&&Object.hasOwn(o,k)?k:"";
function propreSession(s){const o={id:s.id,date:s.date,type:["lecture","essai","direct","NOR","mesures"].includes(s.type)?s.type:"collé",source:court(s.source,40),raw:s.raw.slice(0,600),board:connu(BOARDS,s.board),sym:connu(SYMPTOMS,s.sym),mA:connu(CONSO,s.mA),client:court(s.client,120),symptom:court(s.symptom,400),mes:mesDe(s.mes)};
  if(Array.isArray(s.prevCodes))o.prevCodes=s.prevCodes.filter(x=>typeof x==="string"&&/^[0-9A-F]{8}$/.test(x)).slice(0,600);
  const c=s.closure;if(c&&connu(ZONES,c.zone))o.closure={zone:c.zone,fix:court(c.fix,300),ok:!!c.ok,date:court(c.date,40)};return o;}
$("#hImp").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());const h=store.get("gu_sessions",[]),ids=new Set(h.map(x=>x.id));let n=0;(Array.isArray(d.sessions)?d.sessions:[]).filter(okSession).map(propreSession).forEach(s=>{if(!ids.has(s.id)){ids.add(s.id);h.push(s);n++;}});h.sort((a,b)=>b.date.localeCompare(a.date));store.set("gu_sessions",h);
  const notes=store.get("gu_notes",{});let k=0;Object.entries(d.notes||{}).filter(([c,t])=>/^[0-9A-F]{8}$/.test(c)&&typeof t==="string").forEach(([c,t])=>{if(!notes[c]){notes[c]=t;k++;}else if(!notes[c].includes(t)){notes[c]+="\n— "+T("importé")+COLON+t;k++;}});store.set("gu_notes",notes);
  const sa=sainesDe();for(const b in d.saines||{})if(connu(BOARDS,b)){const i=mesDe(d.saines[b]);if(sa[b]&&sa[b].r135!==undefined)delete i.gd;sa[b]={...i,...sa[b]};}store.set("gu_saines",sa);
  modal(`<h2>${T("Import terminé")}</h2><p>${T("{n} lecture(s) et {k} note(s) ajoutées. Les réparations clôturées importées enrichissent l'Assistant.",{n,k})}</p><div class="row" style="justify-content:flex-end"><button class="btn pri" onclick="closeModal()">OK</button></div>`);renderAtelier();}catch(err){modal(`<h2>${T("Fichier illisible")}</h2><p>${esc(err.message)}</p><div class="row" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">${T("Fermer")}</button></div>`);}e.target.value="";};

/* ===== Mise à jour de la base depuis GitHub ===== */
async function checkDbUpdate(manual){
  const repo=settings().repo;if(!repo){if(manual)modal(`<h2>${T("Mise à jour de la base")}</h2><p>${T("Renseigne d'abord le dépôt GitHub dans les réglages.")}</p><div class="row" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">OK</button></div>`);return;}
  try{const r=await fetch(`https://raw.githubusercontent.com/${repo}/main/db/codes.json`,{cache:"no-store"});if(!r.ok)throw new Error("HTTP "+r.status);const d=await r.json();
    const before=Object.keys(CODES).length;applyRemoteDb(d);store.set("gu_remote_db",d);
    if(manual)modal(`<h2>${T("Base à jour")}</h2><p>${T("Version {v} · {n} code(s) ajoutés",{v:esc(d.version||"?"),n:Object.keys(CODES).length-before})}</p><div class="row" style="justify-content:flex-end"><button class="btn pri" onclick="closeModal()">OK</button></div>`);
  }catch(e){if(manual)modal(`<h2>${T("Mise à jour impossible")}</h2><p>${esc(e.message)}. ${T("La base intégrée reste utilisée.")}</p><div class="row" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">OK</button></div>`);}
}
/* Une base téléchargée plus ancienne que la base intégrée est ignorée. */
const dbDay=v=>(String(v||"").match(/\d{4}-\d\d-\d\d/)||[""])[0];
function applyRemoteDb(d){if(!d||!d.codes)return;if(dbDay(d.version)&&dbDay(d.version)<dbDay(DB_VERSION))return;const bon=([c,v])=>/^[0-9A-F]{8}$/.test(c)&&v&&typeof v==="object"&&(!v.z||Object.hasOwn(ZONES,v.z));
  Object.entries(d.codes).filter(bon).forEach(([c,v])=>{CODES[c]=Object.assign({},CODES[c]||{},v);});if(d.en)Object.entries(d.en).filter(bon).forEach(([c,v])=>{DB_EN[c]=Object.assign({},DB_EN[c]||{},v);});if(d.version)$("#dbv").textContent=d.version;}
applyRemoteDb(store.get("gu_remote_db",null));

/* ===== À propos, réglages, langue ===== */
$("#bAbout").onclick=()=>{const st=settings();modal(`<h2>Galaxy UART Pro ${VERSION}</h2><p>${T("Lecteur et assistant de diagnostic PS5 (Fat, Slim, Pro), <b>gratuit et ouvert</b>, créé par <b>Galaxyphone</b> et <b>Galaxy Academy</b> pour la communauté des réparateurs.")}</p>
 <ul><li>${T("Lecture UART directe, en direct (boîte noire), depuis un dump NOR ou un journal collé.")}</li><li>${T("Décodage complet : étape, séquence, températures, cause du démarrage, incidents.")}</li><li>${T("Assistant croisé : codes + symptôme + banc + carte + mémoire de l'atelier.")}</li><li>${T("Éditeur de NOR sécurisé : contrôle de santé, restauration de l'identité, édition Disque / Numérique.")}</li><li>${T("Programmation de la NOR préparée pas à pas : double lecture comparée, sauvegarde datée, identité de la console contrôlée, vérification de la relecture.")}</li></ul>
 <p class="small mut">${T("Merci à la communauté dont le travail public a rendu ce décodage possible : psdevwiki, repair.wiki, gbatemp, Badcaps, TronicsFix, TheCod3r (uartcodes, PS5 NOR Modifier), amoamare (Console Service Tool), andy-man (ps5-wee-tools), apewalkers / dony, gmorb (NOR Studio), MeoWDev-MOD, InfinityGames.")}</p>
 <p class="small mut">${T("Base {v} · {n} codes exacts + familles · {s} étapes de séquence.",{v:esc($("#dbv").textContent),n:Object.keys(CODES).length,s:Object.keys(SEQ).length})}</p>
 <h3>${T("Réglages")}</h3><label class="f" style="margin-bottom:8px">${T("Nom de ton atelier, affiché sur tes comptes rendus et tes images")}<input type="text" id="stNom" maxlength="60" value="${esc(st.atelier||"")}" placeholder="${T("ex. Atelier Dupont, Orléans")}"></label><label class="f">${T("Dépôt GitHub de la communauté (propriétaire/nom)")}<input type="text" id="stRepo" value="${esc(st.repo)}" placeholder="harounkhdaidi-alt/galaxy-uart"></label>
 <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" id="stUpd">${T("Mettre à jour la base")}</button><button class="btn pri" id="stOk">${T("Fermer")}</button></div>`);
 $("#stOk").onclick=()=>{store.set("gu_settings",Object.assign(settings(),{repo:$("#stRepo").value.trim(),atelier:$("#stNom").value.trim()}));closeModal();};
 $("#stUpd").onclick=()=>{store.set("gu_settings",Object.assign(settings(),{repo:$("#stRepo").value.trim(),atelier:$("#stNom").value.trim()}));checkDbUpdate(true);};};
$("#lang").value=LANG;$("#lang").onchange=()=>{store.set("gu_lang",$("#lang").value);location.reload();};

/* ===== Navigation ===== */
function show(t){$$("nav button[data-t]").forEach(b=>b.classList.toggle("act",b.dataset.t===t));$$("section.tab").forEach(s=>s.classList.toggle("act",s.id==="t-"+t));
  if(t==="base")renderBase();if(t==="atelier")renderAtelier();if(t==="assist")renderAssist();if(t==="mesures")renderMes();
  if(t==="photos"){if(!$("#phB").value)$("#phB").value=$("#board").value;phVue.cle=null;renderPhotos();}
  garderFiche();}
$$("nav button[data-t]").forEach(b=>b.onclick=()=>show(b.dataset.t));
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal();});
if(!("serial" in navigator))lmsg("warn",T("Ce navigateur ne permet pas la connexion série. Simulateur, dump NOR, collage, base et assistant fonctionnent ; pour brancher une console, ouvre Galaxy UART dans <b>Edge</b> ou <b>Chrome</b>."));
if(/^(127\.0\.0\.1|localhost)$/.test(location.hostname)){const ping=()=>fetch("/ping").catch(()=>{});ping();setInterval(ping,15000);}
if(settings().repo&&settings().autoUpdate)checkDbUpdate(false);
/* Fiche en cours : retrouvée si la page se recharge (F5, téléphone qui décharge l'onglet). Fermer la fenêtre l'oublie. */
let fichePrete=false;
function garderFiche(){if(!fichePrete)return;try{const d=dossier();if(d.client===T("Simulation"))sessionStorage.removeItem("gu_fiche");else sessionStorage.setItem("gu_fiche",JSON.stringify({...d,id:current?current.id:"",neuf:mesNeuf,t:document.querySelector("section.tab.act").id.slice(2)}));}catch(e){}}
function rendreFiche(){let f=null;try{f=JSON.parse(sessionStorage.getItem("gu_fiche"));}catch(e){}fichePrete=true;if(!f||typeof f!=="object")return;
  const s=f.id&&store.get("gu_sessions",[]).find(x=>x.id===f.id);if(s){render($("#results"),s);}
  else{setDossier({board:connu(BOARDS,f.board),sym:connu(SYMPTOMS,f.sym),mA:connu(CONSO,f.mA),client:court(f.client,120),symptom:court(f.symptom,400)});mesLibres=mesDe(f.mes);mesNeuf=!!f.neuf;montreCourant();}
  if(typeof f.t==="string"&&document.getElementById("t-"+f.t))show(f.t);}
setBtns();renderAssist();renderNorProg();initMes();initPhotos();rendreFiche();
if(location.protocol==="https:"&&"serviceWorker" in navigator){
  const l=document.createElement("link");l.rel="manifest";l.href="manifest.webmanifest";document.head.append(l);navigator.serviceWorker.register("sw.js").catch(()=>{});
  let inst=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();inst=e;$("#bInst").hidden=false;});addEventListener("appinstalled",()=>{$("#bInst").hidden=true;});
  $("#bInst").onclick=async()=>{if(!inst)return;inst.prompt();await inst.userChoice;inst=null;$("#bInst").hidden=true;};}
$("#bPlus").onclick=()=>{const t=$(".dossier").classList.toggle("tout");$("#bPlus").setAttribute("aria-expanded",t);};
