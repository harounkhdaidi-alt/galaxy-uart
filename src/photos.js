/* ===== Photos de cartes : une photo par face, des repères posés dessus, tout reste sur ce PC ===== */
const PH_PTS = ["Connecteur 12 V","Self 5 V (1R0)","TPS53219A","Self 3,3 V","TLV62090","RT5126 / DA9065","Southbridge","NOR","Quartz 25 MHz","Quartz 32 kHz","Module Wi-Fi","Port HDMI","Encodeur HDMI","TPS2553","APU","GDDR6 banc 1","GDDR6 banc 2","GDDR6 banc 3","GDDR6 banc 4","GDDR6 banc 5","GDDR6 banc 6","GDDR6 banc 7","GDDR6 banc 8","Selfs 1,35 V","XDPE14286A","Selfs VCORE","Self 1,1 V","Contrôleur SSD","DA9081","RT5127","NAND","TPM","UART TX","UART RX","UART GND","Ventilateur","Pile"];
const PH_FACES = {A:"Face A, côté APU",B:"Face B, dos"};
let phDb=null,phData=new Map(),phFace="A",phSel=null,phPose=null,phVue={s:1,x:0,y:0},phUrls=new Map();
const phCle=(b,f)=>b+"|"+f;
function phOuvrir(){return new Promise((ok,no)=>{const r=indexedDB.open("gu-photos",1);r.onupgradeneeded=()=>r.result.createObjectStore("faces",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});}
const phTx=rw=>phDb.transaction("faces",rw?"readwrite":"readonly").objectStore("faces");
const phReq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
async function phEcrire(o){garderIci();if(phDb)await phReq(phTx(true).put(o));phData.set(o.id,o);}
const phUrl=o=>{if(!phUrls.has(o.id))phUrls.set(o.id,URL.createObjectURL(o.img));return phUrls.get(o.id);};
const phOublie=id=>{if(phUrls.has(id)){URL.revokeObjectURL(phUrls.get(id));phUrls.delete(id);}};
/* photo réduite à 3200 px : nette au zoom, et légère à partager. La position GPS et les autres données de la photo ne sont pas gardées. */
async function phReduire(file){const b=await createImageBitmap(file,{imageOrientation:"from-image"});const k=Math.min(1,3200/Math.max(b.width,b.height)),w=Math.round(b.width*k),h=Math.round(b.height*k);
  const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(b,0,0,w,h);b.close();return {w,h,img:await new Promise(ok=>c.toBlob(ok,"image/jpeg",.87))};}
async function phAjouter(file,board,face){const id=phCle(board,face),old=phData.get(id);const r=await phReduire(file);phOublie(id);
  await phEcrire({id,board,face,...r,pts:old&&Math.abs(old.w/old.h-r.w/r.h)<.02?old.pts:[],date:new Date().toISOString(),par:old?old.par:""});}
const phNoms=board=>[...fusiblesDe(board),...PH_PTS];

/* petite vue zoomée sur le point de la mesure en cours */
function photoVue(board,pts){if(!board)return "";
  for(const f of ["A","B"]){const o=phData.get(phCle(board,f));if(!o)continue;const p=pts.map(n=>o.pts.find(q=>q.n===n)).find(Boolean);if(!p)continue;
    const z=Math.max(3.2,o.w/900);return `<div class="card phmini"><div class="mut small">${esc(board)} · ${esc(T(PH_FACES[f]))} · ${esc(T(p.n))}</div><button class="phcrop" data-phgo="${f}|${esc(p.n)}" title="${T("Ouvrir la photo entière")}" style="background-image:url('${phUrl(o)}');background-size:${z*100}% auto;--ar:${o.w/o.h};--px:${p.x};--py:${p.y};--z:${z}"><i></i></button></div>`;}
  return "";}
function phCadrer(root){root.querySelectorAll(".phcrop").forEach(b=>{const w=b.clientWidth,h=b.clientHeight,cs=getComputedStyle(b),ar=+cs.getPropertyValue("--ar"),z=+cs.getPropertyValue("--z"),px=+cs.getPropertyValue("--px"),py=+cs.getPropertyValue("--py"),W=w*z,H=W/ar;
  const x=Math.min(0,Math.max(w-W,w/2-px*W)),y=H<h?(h-H)/2:Math.min(0,Math.max(h-H,h/2-py*H));b.style.backgroundPosition=`${x}px ${y}px`;const i=b.querySelector("i");i.style.left=x+px*W+"px";i.style.top=y+py*H+"px";
  b.onclick=()=>{const [f,n]=b.dataset.phgo.split("|");phFace=f;phSel=n;show("photos");phVers(n);};});}

function renderPhotos(){
  const el=$("#phOut");if(!el)return;const board=$("#phB").value||"";const o=phData.get(phCle(board,phFace));
  $$("[data-phf]").forEach(b=>b.classList.toggle("act",b.dataset.phf===phFace));$("#phAdd").textContent=o?T("Remplacer la photo"):T("Ajouter une photo");$("#phDel").disabled=!o;
  if(!$("#t-photos").classList.contains("act"))return;
  if(!board){el.innerHTML=`<div class="msg info">${T("Choisis d'abord la carte.")}</div>`;return;}
  if(!o){el.innerHTML=`<label class="drop" id="phDrop">${T("Glisse ici la photo de cette face, ou utilise « Ajouter une photo ». Photo bien droite, nette jusqu'aux bords, sans reflet.")}</label>`;
    const dr=$("#phDrop");dr.onclick=()=>$("#phFile").click();["dragover","dragenter"].forEach(ev=>dr.addEventListener(ev,e=>{e.preventDefault();dr.classList.add("over");}));dr.ondragleave=()=>dr.classList.remove("over");dr.ondrop=e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)phPrendre(f);};return;}
  const noms=phNoms(board),poses=new Set(o.pts.map(p=>p.n));
  el.innerHTML=`<div class="phg"><div class="phbox" id="phBox"><div class="phin" id="phIn"><img id="phImg" src="${phUrl(o)}" width="${o.w}" height="${o.h}" alt="${esc(board)} ${esc(T(PH_FACES[phFace]))}" draggable="false">${o.pts.map((p,i)=>`<button class="pm ${p.n===phSel?"sel":""}" data-pm="${i}" style="left:${p.x*100}%;top:${p.y*100}%"><i></i><span>${esc(T(p.n))}</span></button>`).join("")}</div>
    <div class="phz"><button class="btn sm" id="phPlus" aria-label="${T("Zoomer")}">+</button><button class="btn sm" id="phMoins" aria-label="${T("Dézoomer")}">−</button><button class="btn sm" id="phTout">${T("Carte entière")}</button></div>${phPose?`<div class="phaide">${T("Clique sur la photo à l'endroit de : {n}",{n:"<b>"+esc(T(phPose))+"</b>"})} <button class="lien" id="phAnn">${T("Annuler")}</button></div>`:""}</div>
   <div><div class="card"><div class="row" style="gap:8px"><select id="phN" style="flex:1"><option value="">${T("Poser un repère…")}</option>${noms.map(n=>`<option value="${esc(n)}">${poses.has(n)?"✓ ":""}${esc(T(n))}</option>`).join("")}<option value="*">${T("Autre nom…")}</option></select></div>
    <div class="phl">${o.pts.length?[...o.pts].sort((a,b)=>noms.indexOf(a.n)-noms.indexOf(b.n)).map(p=>`<div class="ml ${p.n===phSel?"act":""}"><button data-ps="${esc(p.n)}"><span>${esc(T(p.n))}</span></button><span class="mr"><button class="lien small" data-px="${esc(p.n)}" title="${T("Retirer ce repère")}" aria-label="${T("Retirer ce repère")}">✕</button></span></div>`).join(""):`<p class="mut small">${T("Aucun repère. Commence par les fusibles et les points UART : ils servent à chaque console.")}</p>`}</div></div>
    <label class="f">${T("Photo de")}<input type="text" id="phPar" value="${esc(o.par||"")}" placeholder="${T("ton nom, affiché avec la photo")}"></label></div></div>`;
  const box=$("#phBox"),inn=$("#phIn"),img=$("#phImg");
  const pose=()=>{const w=box.clientWidth,h=box.clientHeight,W=o.w*phVue.s,H=o.h*phVue.s;phVue.x=W<w?(w-W)/2:Math.min(0,Math.max(w-W,phVue.x));phVue.y=H<h?(h-H)/2:Math.min(0,Math.max(h-H,phVue.y));inn.style.transform=`translate(${phVue.x}px,${phVue.y}px)`;inn.style.width=W+"px";inn.style.height=H+"px";};
  const mini=()=>Math.min(box.clientWidth/o.w,box.clientHeight/o.h);
  const zoom=(k,cx,cy)=>{const s=Math.min(2.5,Math.max(mini(),phVue.s*k)),r=s/phVue.s;phVue.x=cx-(cx-phVue.x)*r;phVue.y=cy-(cy-phVue.y)*r;phVue.s=s;pose();};
  const tout=()=>{phVue.s=mini();phVue.x=phVue.y=0;pose();};
  if(phVue.cle!==o.id){phVue.cle=o.id;tout();}else{phVue.s=Math.max(mini(),phVue.s);pose();}
  if(phVue.vers){const p=o.pts.find(q=>q.n===phVue.vers);phVue.vers=null;if(p){phVue.s=Math.min(2.5,Math.max(mini()*3.2,.5));phVue.x=box.clientWidth/2-p.x*o.w*phVue.s;phVue.y=box.clientHeight/2-p.y*o.h*phVue.s;pose();}}
  const mid=()=>[box.clientWidth/2,box.clientHeight/2];$("#phPlus").onclick=()=>zoom(1.5,...mid());$("#phMoins").onclick=()=>zoom(1/1.5,...mid());$("#phTout").onclick=tout;
  box.addEventListener("wheel",e=>{e.preventDefault();const r=box.getBoundingClientRect();zoom(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top);},{passive:false});
  const P=new Map();let bouge=0,dist=0;
  box.onpointerdown=e=>{if(e.target.closest(".phz,.phaide"))return;P.set(e.pointerId,[e.clientX,e.clientY]);bouge=0;dist=0;};
  box.onpointermove=e=>{const a=P.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];
    if(P.size===1){bouge+=Math.abs(dx)+Math.abs(dy);if(bouge>6){if(!box.hasPointerCapture(e.pointerId))box.setPointerCapture(e.pointerId);phVue.x+=dx;phVue.y+=dy;pose();}}
    P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size===2){bouge=99;const [u,v]=[...P.values()],d=Math.hypot(u[0]-v[0],u[1]-v[1]),r=box.getBoundingClientRect();if(dist)zoom(d/dist,(u[0]+v[0])/2-r.left,(u[1]+v[1])/2-r.top);dist=d;}};
  const fin=e=>{const seul=P.size===1;P.delete(e.pointerId);dist=0;if(!seul||bouge>6||e.type==="pointercancel"||e.target.closest(".phz,.phaide"))return;
    const pm=e.target.closest(".pm");if(pm&&!phPose){phSel=o.pts[+pm.dataset.pm].n;renderPhotos();return;}
    if(phPose){const r=img.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(x<0||y<0||x>1||y>1)return;o.pts=o.pts.filter(p=>p.n!==phPose);o.pts.push({n:phPose,x:+x.toFixed(5),y:+y.toFixed(5)});phSel=phPose;phPose=null;phEcrire(o).catch(phErreur);renderPhotos();majMes();}};
  box.onpointerup=fin;box.onpointercancel=fin;
  $("#phN").onchange=e=>{const v=e.target.value;if(v==="*"){modal(`<h2>${T("Nom du repère")}</h2><input type="text" id="phAutre" maxlength="40" style="width:100%" placeholder="${T("ex. C7012")}"><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" onclick="closeModal()">${T("Annuler")}</button><button class="btn pri" id="phAok">${T("Continuer")}</button></div>`);const ok=()=>{const n=$("#phAutre").value.trim().slice(0,40);closeModal();if(n){phPose=n;renderPhotos();}};$("#phAok").onclick=ok;$("#phAutre").onkeydown=k=>{if(k.key==="Enter")ok();};$("#phAutre").focus();return;}phPose=v||null;renderPhotos();};
  if($("#phAnn"))$("#phAnn").onclick=()=>{phPose=null;renderPhotos();};
  el.querySelectorAll("[data-ps]").forEach(b=>b.onclick=()=>{phSel=b.dataset.ps;phVers(phSel);});
  el.querySelectorAll("[data-px]").forEach(b=>b.onclick=()=>{o.pts=o.pts.filter(p=>p.n!==b.dataset.px);phEcrire(o).catch(phErreur);renderPhotos();majMes();});
  $("#phPar").onchange=e=>{o.par=e.target.value.trim().slice(0,60);phEcrire(o).catch(phErreur);};
}
function phVers(n){phVue.vers=n;renderPhotos();}
const phErreur=e=>modal(`<h2>${T("Photo non enregistrée")}</h2><p>${esc(e&&e.message||"")}</p><div class="row" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">${T("Fermer")}</button></div>`);
async function phPrendre(f){const b=$("#phB").value;if(!b)return;try{await phAjouter(f,b,phFace);phVue.cle=null;phPose=null;renderPhotos();majMes();}catch(e){modal(`<h2>${T("Photo illisible")}</h2><p>${T("Utilise un fichier JPG ou PNG. Les photos HEIC d'iPhone sont à convertir avant.")}</p><div class="row" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">${T("Fermer")}</button></div>`);}}
const phB64=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b);});
async function phExporter(){const L=[...phData.values()];if(!L.length)return;const faces=[];for(const o of L)faces.push({board:o.board,face:o.face,w:o.w,h:o.h,par:o.par||"",pts:o.pts,img:await phB64(o.img)});download("galaxy-uart-photos-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify({app:"Galaxy UART Pro",type:"photos",version:VERSION,faces}));}
/* Fichier reçu d'un collègue : rien d'autre que des images JPEG et des repères bien formés */
async function phImporter(f){let n=0;try{const d=JSON.parse(await f.text());for(const o of (d.faces||[]).slice(0,60)){
    if(!o||!Object.hasOwn(BOARDS,o.board)||!Object.hasOwn(PH_FACES,o.face)||typeof o.img!=="string"||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.img))continue;
    const bin=atob(o.img.slice(23)),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const img=new Blob([u],{type:"image/jpeg"});const bm=await createImageBitmap(img);const w=bm.width,h=bm.height;bm.close();
    const pts=(Array.isArray(o.pts)?o.pts:[]).filter(p=>p&&typeof p.n==="string"&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1).slice(0,200).map(p=>({n:p.n.slice(0,40),x:+p.x,y:+p.y}));const id=phCle(o.board,o.face);
    if(phData.has(id)&&!await confirmBox(T("Remplacer ta photo ?"),`<p>${T("Tu as déjà une photo pour {b}, {f}.",{b:esc(o.board),f:esc(T(PH_FACES[o.face]).toLowerCase())})}</p>`,T("Remplacer")))continue;
    phOublie(id);await phEcrire({id,board:o.board,face:o.face,w,h,img,pts,par:String(o.par||"").slice(0,60),date:new Date().toISOString()});n++;$("#phB").value=o.board;phFace=o.face;}}catch(e){phErreur(e);return;}
  phVue.cle=null;renderPhotos();majMes();modal(`<h2>${T("Import terminé")}</h2><p>${T("{n} photo(s) ajoutée(s).",{n})}</p><div class="row" style="justify-content:flex-end"><button class="btn pri" onclick="closeModal()">OK</button></div>`);}
async function initPhotos(){
  $("#phB").innerHTML=`<option value="">${T("Carte…")}</option>`+Object.keys(BOARDS).map(b=>`<option>${b}</option>`).join("");$("#phB").value=$("#board").value||"";
  $("#phB").onchange=()=>{phSel=phPose=null;renderPhotos();};$$("[data-phf]").forEach(b=>b.onclick=()=>{phFace=b.dataset.phf;phSel=phPose=null;renderPhotos();});
  $("#phAdd").onclick=()=>{if($("#phB").value)$("#phFile").click();else renderPhotos();};$("#phFile").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)phPrendre(f);};
  $("#phDel").onclick=async()=>{const id=phCle($("#phB").value,phFace);if(await confirmBox(T("Supprimer cette photo ?"),`<p>${T("La photo et ses repères disparaîtront de ce PC.")}</p>`,T("Supprimer"))){if(phDb)await phReq(phTx(true).delete(id));phData.delete(id);phOublie(id);phVue.cle=null;renderPhotos();majMes();}};
  $("#phExp").onclick=phExporter;$("#phImp").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)phImporter(f);};
  let large=innerWidth;addEventListener("resize",()=>{if(innerWidth===large)return;large=innerWidth;if($("#t-photos").classList.contains("act")){phVue.cle=null;renderPhotos();}});
  try{phDb=await phOuvrir();(await phReq(phTx().getAll())).forEach(o=>phData.set(o.id,o));}catch(e){phDb=null;}
  renderPhotos();majMes();}
