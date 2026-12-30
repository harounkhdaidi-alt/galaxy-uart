#!/usr/bin/env node
/* Automatic checks of Galaxy UART Pro. No package to install: node tests/run.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process");
const root = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(root, f), "utf8");
let n = 0; const bad = [];
const ok = (c, name, more = "") => { n++; if (!c) bad.push(name + (more === "" ? "" : " : " + more)); };
const eq = (a, b, name) => { const x = JSON.stringify(a), y = JSON.stringify(b); ok(x === y, name, `${x} au lieu de ${y}`); };

/* Database, measurements and pure functions of the app, loaded without a browser */
const app = read("src/app.js"), part = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); if (i < 0 || j < 0) throw new Error("repère absent : " + a); return app.slice(i, j); };
function load(lang) {
  const ctx = { console, Intl, document: { documentElement: {} }, navigator: { language: lang }, localStorage: { getItem: k => k === "gu_lang" ? JSON.stringify(lang) : null } };
  vm.createContext(ctx);
  const i18n = read("index.html").match(/<script>(\/\* =+ Langues[\s\S]*?)<\/script>/)[1];
  vm.runInContext([i18n, ...["db.js", "db_en.js", "kb.js", "seq.js", "mes.js", "photos.js"].map(f => read("src/" + f)),
    "const store={get:(k,d)=>d,set:()=>true},atelierFor=()=>[],esc=s=>String(s);",
    part("/* ===== Protocole ===== */", "/* ===== Liaison série"), part("/* ===== Décodage ===== */", "/* ===== Lecture ===== */"),
    part("/* ===== Diagnostic croisé ===== */", "function assistHTML("),
    "this.X={T,I18N,LANG,CODES,DB_EN,DB_VERSION,FAMILIES,ZONES,BOARDS,CONSO,SYMPTOMS,ZONE_STEPS,SEQ,SEQ_EN,lookupCode,MES,MES_BY,MSRC,FUS_Z,PH_PTS,verdict,hdVerdict,lireVal,dire,palierDe,selonCarte,avecFus,mesDe,nomMes,mesPistes,mesOrdre,checksum,withCs,splitCs,decodeRecord,codeDe,isEmpty,incidents,diagnose};"].join("\n"), ctx);
  return ctx.X;
}
const X = load("fr");

/* 1. Database */
const hex = /^[0-9A-F]{8}$/;
for (const [c, v] of Object.entries(X.CODES)) {
  ok(hex.test(c), "code mal formé", c); ok(X.ZONES[v.z], "zone inconnue", c + " " + v.z); ok([0, 1, 2, 3].includes(v.g), "gravité", c); ok("cpi".includes(v.k), "fiabilité", c);
  ok(v.t && Array.isArray(v.v), "texte", c); ok(X.DB_EN[c] && X.DB_EN[c].t && (X.DB_EN[c].v || []).length === v.v.length, "anglais incomplet", c);
}
const pub = JSON.parse(read("db/codes.json"));
eq(pub.version, X.DB_VERSION, "version de db/codes.json"); eq(pub.codes, X.CODES, "db/codes.json = src/db.js"); eq(pub.en, X.DB_EN, "db/codes.json = src/db_en.js");
for (const [c, z] of Object.entries({ "80801120": "Mémoire", "80050003": "VRM", "80910400": "SSD", "C0020303": "APU", "80C00136": "Wi-Fi/BT", "C0810002": "HDMI", "808C4E90": "USB-C" })) eq(X.lookupCode(c).z, z, "zone de " + c);
ok(/6/.test(X.lookupCode("80801120").t), "banc GDDR6 lu dans le code"); ok(!X.lookupCode("12345678").famHit || /hors format/.test(X.lookupCode("12345678").t), "code inconnu signalé");

/* 2. UART lines */
eq(X.checksum("errlog 0"), "DB", "somme de contrôle"); eq(X.splitCs("OK 00000000:3A").ok, true, "somme juste"); eq(X.splitCs("OK 00000000:3B").ok, false, "somme fausse");
const line = "OK 00000000 80801120 1A2B3A10 15000005 00000100 2013 001E 185B 15E6", e = X.decodeRecord(X.withCs(line));
eq([e.code, e.csOk, e.seq, e.tsoc, e.tenv], ["80801120", true, "2013", 24.4, 21.9], "enregistrement décodé");
for (const r of [line, X.withCs(line), "80801120", "OK 00000000 80801120:AB", "  ok 00000000 80801120 1A2B3A10"]) eq(X.codeDe(r), X.decodeRecord(r).code, "code seul : " + r);
ok(X.isEmpty(X.decodeRecord("OK 00000000 FFFFFFFF FFFFFFFF FFFFFFFF FFFFFFFF FFFF FFFF FFFF FFFF")), "enregistrement vide");
const log = ["80000009 1A2B3000 FF400001 00000001 2179 0016 FFFF FFFF", "80C00136 1A2B3A10 FFFF0002 00000100 216D 0016 FFFF 1650", "80810001 1A2B3A10 FFFF0002 00000100 216D 0016 FFFF 1650"].map(l => X.decodeRecord("OK 00000000 " + l));
eq(X.incidents(log).map(g => g.root.code), ["80000009", "80C00136"], "cause de chaque incident");
eq(X.diagnose(log, { board: "EDM-010", sym: "", mA: "", mes: {} }).rank[0].z, "Wi-Fi/BT", "zone en tête");
eq(X.diagnose([], { board: "EDM-010", sym: "", mA: "", mes: { v33: 0, r33: 3 } }).rank[0].z, "Wi-Fi/BT", "zone en tête sans aucun code");

/* 3. Measurements */
[["5,02", "V", 5.02], ["5.02 V", "V", 5.02], ["450mV", "V", .45], ["3310", "V", 3.31], ["84k", "Ω", 84000], ["1,2M", "Ω", 1200000], ["0", "Ω", 0], ["595", "diode", .595], ["0,452", "diode", .452], ["OL", "diode", "OL"], ["ol", "Ω", "OL"], ["OL", "V", null], ["abc", "V", null], ["", "V", null], ["-0,3", "V", .3]].forEach(([t, u, v]) => eq(X.lireVal(t, u), v, `valeur tapée ${t} ${u}`));
[[0, 0, "0"], [.015, .015, "15u"], [5, 5, "5"], [7, 7, "7f"], [7, 27, "7-27"], [7, 12, "7-12"], [24, 7, "24-7"], [23, 23, "23"], [35, 35, "35"], [58, 7, "58-7"], [175, 10, "175"], [225, 7, "175"], [315, 315, "315"], [321, 8, "321"], [300, 9, "321"], [340, 10, "321"], [1500, 1500, "fort"], [270, 270, "270"]].forEach(([a, b, k]) => { eq(X.palierDe(a, b).k, k, `palier ${a}/${b}`); ok(X.CONSO[k], "palier inconnu", k); });
eq(X.palierDe(120, 60).net, false, "courant hors tableau");
for (const m of X.MES) {
  for (const id of [...(m.apres || []), ...(m.si || []), ...(m.ex || []), ...(m.sauf || [])]) ok(X.MES_BY[id], m.id + " renvoie à une mesure absente", id);
  for (const z of Object.keys({ ...m.pour, ...(m.bas ? m.bas[1] : {}), ...(m.haut ? m.haut[1] : {}), ...(m.bon || {}) })) ok(X.ZONES[z], m.id + " zone inconnue", z);
  for (const p of m.pt || []) ok(X.PH_PTS.includes(p) || /^F\d/.test(p), m.id + " repère inconnu", p);
  for (const b of ["", ...Object.keys(X.BOARDS)]) { ok(X.selonCarte(m.ou, b), m.id + " sans lieu", b); ok((X.selonCarte(m.s, b) || ["?"]).every(k => X.MSRC[k]), m.id + " sans source", b); ok(!/undefined|\{F/.test(X.avecFus(m.n, b) + X.avecFus(m.ou, b) + X.avecFus(m.bas ? m.bas[0] : "", b)), m.id + " texte", b); }
  if (m.g || m.neutre) continue; const [lo, hi] = m.r;
  eq(X.verdict(m, hi == null ? lo * 2 : (lo + hi) / 2).s, "bon", m.id + " sain"); if (m.id !== "hsel") eq(X.verdict(m, 0).s, "mal", m.id + " à zéro"); if (hi != null) ok(X.verdict(m, hi * 1.4).s !== "bon", m.id + " trop haut accepté");
}
eq(X.verdict(X.MES_BY.v33, 2.6).mot, "Trop bas", "tension tirée vers le bas"); eq(X.verdict(X.MES_BY.v33, 3.05).s, "doute", "tension un peu basse");
eq([1, 2, 14, 18, 19].map(p => X.hdVerdict(p, { 1: .81, 2: 0, 14: "OL", 18: .53, 19: .66 }[p], {}).s), Array(5).fill("bon"), "port HDMI sain"); eq([[1, .3], [2, "OL"], [19, "OL"], [4, 0]].map(([p, v]) => X.hdVerdict(p, v, {}).s), Array(4).fill("mal"), "port HDMI en défaut");
eq(X.mesDe({ v5: 5, F7001: "ouvert", H4: .8, H20: 1, cA: 35, x: "<b>", v33: "<img>", F1: "bon", v18: -1 }), { v5: 5, F7001: "ouvert", H4: .8, cA: 35 }, "mesures nettoyées");

/* GDDR6 chip brand: the healthy value of the 1.35 V rail to ground depends on it */
const r135 = X.MES_BY.r135, G = [3, 12, 38, 99, 185, "OL"], vg = gd => G.map(v => X.verdict(r135, v, { r135: v, gd }).s);
eq(vg(), ["mal", "doute", "doute", "doute", "bon", "doute"], "1,35 V sans marque"); ok(/choisis la marque/.test(X.verdict(r135, 38, {}).t), "la marque est demandée");
eq(vg("Samsung"), ["mal", "doute", "bon", "bon", "doute", "doute"], "1,35 V avec Samsung"); for (const b of ["Micron", "SK Hynix"]) eq(vg(b), ["mal", "doute", "doute", "doute", "bon", "doute"], "1,35 V avec " + b);
eq(vg("<b>"), vg(), "marque inconnue ignorée"); eq(vg("constructor"), vg(), "marque inconnue ignorée");
eq([X.mesDe({ r135: 40, gd: "Micron" }), X.mesDe({ r135: 40, gd: "<img>" })], [{ r135: 40, gd: "Micron" }, { r135: 40 }], "marque nettoyée"); ok(/\(SK Hynix\)/.test(X.mesPistes({ r135: 3, gd: "SK Hynix" }, "EDM-010")[0][0]), "marque dans la piste"); ok(!/\(/.test(X.nomMes(X.MES_BY.v135, { gd: "Micron" }, "EDM-010")), "marque réservée au 1,35 V à la masse");

/* 4. Translations: every text, in the three other languages */
const before = read("tr/strings.json"), out = execFileSync(process.execPath, [path.join(root, "tr/extract.js")], { encoding: "utf8" });
if (read("tr/strings.json") !== before) { fs.writeFileSync(path.join(root, "tr/strings.json"), before); ok(false, "textes sans traduction (lance node tr/extract.js)", out.split("\n").slice(1, 4).join(" | ")); } else ok(true, "");
const strings = JSON.parse(before), ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
for (const l of ["en", "pt", "es"]) { const D = load(l).I18N[l]; for (const s of strings) { ok(D[s], l + " manquant", s); ok(!D[s] || ph(D[s]) === ph(s), l + " accolades", s); } }

/* 5. The page: up to date, valid, and unable to send anything */
const page = read("index.html"); [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new vm.Script(m[1]); ok(true, ""); } catch (x) { ok(false, "script " + i, x.message); } });
for (const f of ["app.js", "nor.js", "mes.js", "photos.js", "db.js", "db_en.js", "kb.js", "seq.js"]) ok(page.includes(read("src/" + f).trimEnd()), "index.html pas à jour (lance python3 build.py)", f);
ok(/Content-Security-Policy[^>]*default-src 'none'[^>]*connect-src 'self' https:\/\/raw\.githubusercontent\.com;/.test(page), "règle de sécurité de la page");
for (const i of JSON.parse(read("manifest.webmanifest")).icons) ok(fs.existsSync(path.join(root, i.src)), "icône absente", i.src);

console.log(bad.length ? "✗ " + bad.slice(0, 25).join("\n✗ ") : "✓"); console.log(`${n - bad.length} / ${n} checks passed`); process.exit(bad.length ? 1 : 0);
