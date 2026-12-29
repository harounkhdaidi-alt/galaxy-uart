/* ===== Langues : français (référence), English, Português (Brasil), Español ===== */
const LANGS={fr:"Français",en:"English",pt:"Português (BR)",es:"Español"};
const LANG=(()=>{try{const s=JSON.parse(localStorage.getItem("gu_lang")||"null");if(s&&LANGS[s])return s;}catch(e){}const n=(navigator.language||"fr").slice(0,2).toLowerCase();return LANGS[n]?n:"en";})();
const COLON=LANG==="fr"?" : ":": ";
const LOCALE={fr:"fr-FR",en:"en-GB",pt:"pt-BR",es:"es-ES"}[LANG];
document.documentElement.lang=LANG;
function T(s,v){if(s==null)return s;let r=(LANG!=="fr"&&I18N[LANG]&&I18N[LANG][s])||(LANG!=="fr"&&LANG!=="en"&&I18N.en[s])||s;
  if(v)r=r.replace(/\{(\w+)\}/g,(m,k)=>v[k]===undefined?m:LANG==="en"?String(v[k]).replace(/(\d),(\d+ ?V\b)/g,"$1.$2"):v[k]);return r;}
function seqText(q){const m=(LANG==="fr"?SEQ:SEQ_EN)[q];return m?m.slice(0,3).join(" / "):"";}
function translateStatic(root){if(LANG==="fr")return;
  root.querySelectorAll("[data-html]").forEach(e=>{const k=e.innerHTML.trim();const tr=T(k);if(tr!==k)e.innerHTML=tr;}); // d'abord les phrases entières, ensuite les textes seuls
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);
  ns.forEach(n=>{if(n.parentNode&&(/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)||n.parentNode.closest("[data-html]")))return;const t=n.nodeValue.trim();if(!t)return;const tr=T(t);if(tr!==t)n.nodeValue=n.nodeValue.replace(t,tr);});
  root.querySelectorAll("[placeholder],[title]").forEach(e=>{["placeholder","title"].forEach(a=>{const v=e.getAttribute(a);if(v){const tr=T(v);if(tr!==v)e.setAttribute(a,tr);}});});}
const I18N={en:{},pt:{},es:{}};
