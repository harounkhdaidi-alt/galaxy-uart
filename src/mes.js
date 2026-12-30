/* ===== Mesures guidées : où poser les pointes, valeur attendue, verdict, mesure suivante =====
   Les valeurs viennent de mesures publiées par la communauté. La source est affichée à côté de chacune.
   k : c = confirmé, p = probable, i = à confirmer. */
const MSRC = {
 rw:["repair.wiki, consommations en veille","https://repair.wiki/w/PS5_Standby_Boot_Sequence_%26_Consumption_Analysis"],
 cal:["Calvin, jkyoho et mrdobby, TronicsFix","https://www.tronicsfixforum.com/t/ps5-no-power-and-missing-3-3v-and-5v-rails/9702"],
 jk1:["jkyoho, TronicsFix","https://www.tronicsfixforum.com/t/3-3v-and-1-8v-standby-missing-doesnt-start-no-beep-edm-010-digital-edition/13649"],
 s41:["jkyoho, TronicsFix (EDM-041)","https://www.tronicsfixforum.com/t/ps5-slim-edm-041-no-power/15137"],
 g33:["eluarna, spejoz91 et stetofix, GBAtemp","https://gbatemp.net/threads/ps5-edm-033-no-power-issue-after-southbridge-and-pmic-replacement.670424/"],
 h10:["flip01002003 et Calvin, TronicsFix (EDM-010)","https://www.tronicsfixforum.com/t/ps5-edm-010-fully-boots-no-image/17090"],
 h20:["jacekelgda, TronicsFix (EDM-020)","https://www.tronicsfixforum.com/t/ps5-hdmi-no-signal/17231"],
 kas:["KasynParts","https://kasynparts.com/ps5-standby-voltages-diode-readings-component-level-troubleshooting-guide/"],
 tt:["TechTunnel","https://www.techtunnel.co.nz/blogs/news/ps5-hdmi-diode-mode-measurements-repair-reference-guide"],
 nor:["gmorb, NOR Studio (EDM-032)","https://github.com/gmorb/nor-studio"],
 g13:["jjloki222, GBAtemp","https://gbatemp.net/threads/ps5-blue-light-for-2-seconds-low-resistance-on-1-3v-rails-need-help-with-diagnosis.660367/"],
 c135:["Calvin, TronicsFix","https://www.tronicsfixforum.com/t/edm-010-healthy-boot-fear/17593"],
 b10:["Badcaps, EDM-010 sans 1 V ni 1,35 V","https://www.badcaps.net/forum/troubleshooting-hardware-devices-and-electronics-theory/troubleshooting-game-consoles-other-weird-devices/3746190-ps5-edm-010-beeps-once-won-t-start-missing-1v-core-1-35v-gddr6-voltage"],
 b71:["Badcaps, diode 71 du port HDMI","https://www.badcaps.net/forum/troubleshooting-hardware-devices-and-electronics-theory/troubleshooting-game-consoles-other-weird-devices/3210076-ps5-hdmi-port-diode-reading"],
 ga:["Base Galaxy UART",""]
};
const ETATS = {
 veille:{l:"12 V branché, sans appuyer",c:"#6d8cff"},
 on:{l:"Juste après l'appui sur le bouton",c:"#f59e0b"},
 off:{l:"Carte débranchée et déchargée",c:"#94a3b8"}
};
const E3 = ["EDM-030","EDM-031","EDM-032","EDM-033"], E4 = ["EDM-040","EDM-041","EDM-044"], M_FAT = ["EDM-010","EDM-020",...E3];
/* ou : texte, ou { carte ou groupe : texte } avec "*" pour le reste. r : [min, max] sain. court : en dessous, court franc.
   si : ne la proposer que si une autre mesure est mauvaise. apres : passe après ces mesures. pour : zones que la mesure départage.
   ex : inutile tant que ces tensions manquent. sauf : inutile si ce court est trouvé. fin : mauvaise, elle désigne la panne.
   sig : un signal, pas une alimentation. autre : [min, max, texte] une valeur qui trahit le point d'à côté.
   puces : ce qui change avec la marque des GDDR6 (gardée dans les mesures sous « gd »). entre : [à partir de, texte] d'une valeur douteuse. trop : texte d'une valeur trop haute. */
/* 1,35 V des GDDR6 à la masse : la résistance saine dépend de la marque des puces. */
const PUCES = ["Samsung","Micron","SK Hynix"];
const P_HAUT = {att:"180 à 190 Ω",r:[100,null],entre:[5,"Trop bas pour des puces Micron ou SK Hynix : un court partiel est possible. Vérifie la marque, puis compare avec une carte saine du même modèle."],s:["c135"],k:"p"};
const MES = [
 {id:"v12",fin:1,st:"veille",u:"V",n:"12 V à l'entrée",ou:"Condensateurs de filtrage, à côté du connecteur d'alimentation.",att:"12 V",r:[11.4,12.6],pour:{Alim:9,NOR:3,Southbridge:2},bon:{Alim:.9},
  bas:["Le 12 V n'entre pas. Contrôler le bloc d'alimentation, le connecteur, puis un court sur l'entrée 12 V.",{Alim:9}],s:["kas","rw"],k:"p",pt:["Connecteur 12 V"]},
 {id:"v5",ex:["v12"],st:"veille",u:"V",n:"5 V de veille",ou:{"*":"Grosse self marquée 1R0, à côté de l'encodeur HDMI.",Slim:"Des deux côtés de {F7001} et {F7002}, puis sur la grosse self marquée 1R0."},att:"5,0 à 5,1 V",r:[4.8,5.3],apres:["v12"],pour:{Alim:9,Southbridge:3,SSD:2,"Wi-Fi/BT":2,HDMI:2},bon:{Alim:.75},
  bas:["Pas de 5 V de veille : soit il est en court, soit son régulateur TPS53219A ne démarre pas. Mesure d'abord le 5 V à la masse, carte débranchée.",{Alim:9}],s:{"*":["cal","kas"],Slim:["s41"]},k:"p",pt:["Self 5 V (1R0)"]},
 {id:"r5",fin:1,st:"off",u:"Ω",n:"5 V de veille à la masse",ou:"Même self que le 5 V de veille, l'autre pointe à la masse.",att:"plusieurs kΩ",r:[1000,null],court:50,si:["v5"],pour:{Alim:10},
  bas:[{"EDM-033":"Court sur le 5 V. Regarder d'abord le condensateur collé au TPS2553D (marqué 15JL), sous l'encodeur HDMI. Sinon injecter 1 V, courant limité, et chercher ce qui chauffe à la caméra thermique.","*":"Court sur le 5 V. Injecter 1 V, courant limité, et chercher ce qui chauffe à la caméra thermique."},{Alim:8,HDMI:3}],ok:"Pas de court sur le 5 V : c'est le régulateur TPS53219A ou ce qui l'autorise à démarrer.",s:["cal"],k:"i",pt:["Self 5 V (1R0)"]},
 {id:"en5",sig:1,sauf:["r5"],fin:1,st:"veille",u:"V",n:"Broche EN du TPS53219A",ou:"Circuit marqué 3219A, à côté de la self 1R0.",att:"environ 2,8 V",r:[2.2,3.4],si:["v5"],apres:["r5"],pour:{Alim:9},
  bas:["Le régulateur n'a pas l'autorisation de démarrer. Contrôler le pont de résistances qui vient du 12 V. EN presque à la masse : retirer le TPS53219A et remesurer avant d'accuser les voisins.",{Alim:7}],ok:"EN bon et 12 V présent, mais pas de 5 V : TPS53219A ou son MOSFET.",s:["cal","ga"],k:"p",pt:["TPS53219A"]},
 {id:"v5f",ex:["v5"],fin:1,st:"veille",u:"V",b:M_FAT,n:"5 V après {F7001} et {F7002}",ou:"Des deux côtés de chaque fusible. Note la plus basse des valeurs.",att:"5,0 à 5,1 V partout",r:[4.8,5.3],apres:["v5"],pour:{Alim:5,"Wi-Fi/BT":4,SSD:3},
  bas:["5 V d'un seul côté : le fusible est ouvert. Chercher le court en aval avant de le changer.",{Alim:5,"Wi-Fi/BT":3,SSD:2}],s:["cal"],k:"p",pt:["F7001","F7002"]},
 {id:"v33",autre:[1.7,2.05,"Environ 1,8 V : tu es peut-être sur la ligne d'à côté, celle du 1,8 V."],ex:["v5"],st:"veille",u:"V",n:"3,3 V de veille",ou:{"EDM-010":"Self du TLV62090, au-dessus de {F7002}.","EDM-020":"Pas au même endroit que sur EDM-010 : ici, près de {F7002}, ce serait le 1,8 V. Repérer la self du 3,3 V sur le boardview.",E3:"RT5126 / DA9065, près du southbridge : broches 25 et 26.",E4:"Zone de {F7003} : c'est là que le 3,3 V est fabriqué.","*":"Self du 3,3 V de veille : elle change de place selon la carte, la repérer sur le boardview."},att:"3,3 V",r:[3.15,3.45],apres:["v5"],pour:{"Wi-Fi/BT":7,Alim:6,Southbridge:5,NOR:4,SSD:1},bon:{Alim:.75,"Wi-Fi/BT":.8},
  bas:["Pas de 3,3 V de veille. Cause la plus citée : un condensateur en court au dos du module Wi-Fi, ou le module lui-même.",{"Wi-Fi/BT":7,Alim:4,Southbridge:2}],s:{"EDM-010":["jk1","cal"],"EDM-020":["jk1"],E3:["g33"],E4:["s41"],"*":["kas"]},k:{"EDM-020":"i",E3:"i","*":"p"},pt:["Self 3,3 V","TLV62090","RT5126 / DA9065"]},
 {id:"r33",fin:1,st:"off",u:"Ω",n:"3,3 V de veille à la masse",ou:"Même point que le 3,3 V de veille, l'autre pointe à la masse.",att:"pas de court",r:[100,null],court:10,si:["v33"],pour:{"Wi-Fi/BT":10,Alim:4},
  bas:["Court sur le 3,3 V. Retirer le module Wi-Fi et remesurer : si le court disparaît, c'est lui ou un condensateur à son dos.",{"Wi-Fi/BT":8,Southbridge:3}],ok:"Pas de court : c'est le régulateur du 3,3 V ou ce qui l'autorise à démarrer.",s:["cal"],k:"i",pt:["Module Wi-Fi","Self 3,3 V"]},
 {id:"pg16",sig:1,sauf:["r33"],fin:1,st:"veille",u:"V",b:["EDM-010","EDM-020"],n:"Broche 16 (PG) du TPS53219A",ou:"Circuit marqué 3219A. Ce signal autorise le TLV62090 par sa broche 13.",att:"au-dessus de 1 V",r:[1,5.5],si:["v33"],apres:["r33"],pour:{Alim:9},
  bas:["Sans ce signal, le TLV62090 ne démarre pas. Mesurer la broche 16 à la masse : environ 20 Ω trahit un court (un cas). Sur EDM-010, le coupable est souvent le TLV62090.",{Alim:7}],ok:"Le signal arrive : contrôler la broche 13 du TLV62090, puis le changer.",s:["cal","ga"],k:"p",pt:["TPS53219A","TLV62090"]},
 {id:"en29",sig:1,sauf:["r33"],fin:1,st:"veille",u:"V",b:E3,n:"Broche 29 (EN1) du RT5126 / DA9065",ou:"PMIC près du southbridge.",att:"1,95 V",r:[1.75,2.15],si:["v33","v18"],apres:["r33"],pour:{Alim:9,Southbridge:4},
  bas:["Le régulateur du 1,95 V (TPS62823) ne donne pas son feu vert : sans lui, le RT5126 ne démarre pas.",{Alim:7}],ok:"EN1 présent : RT5126 / DA9065 à soupçonner, ou une de ses sorties en court.",s:["g33"],k:"i",pt:["RT5126 / DA9065"]},
 {id:"v18",autre:[3.1,3.5,"Environ 3,3 V : tu es peut-être sur la ligne d'à côté, celle du 3,3 V."],ex:["v5"],st:"veille",u:"V",n:"1,8 V de veille",ou:{"EDM-020":"Self près de {F7002}, d'après le forum.",E3:"RT5126 / DA9065, broche 6.","*":"Condensateurs du 1,8 V, autour du southbridge."},att:"1,8 V, jusqu'à 2,0 V selon le point",r:[1.7,2.05],apres:["v33"],pour:{Southbridge:8,Alim:4,NOR:3,TPM:3,HDMI:2},bon:{Southbridge:.85},
  bas:["Pas de 1,8 V : le southbridge ne peut pas démarrer. Contrôler son PMIC, puis un court sur cette ligne.",{Southbridge:6,Alim:3}],s:{"EDM-020":["jk1"],E3:["g33"],"*":["kas"]},k:"i",pt:["Southbridge","RT5126 / DA9065"]},
 {id:"nor8",ex:["v33"],fin:1,st:"veille",u:"V",n:"3,3 V sur la broche 8 de la NOR",ou:"Puce 25Q16JV, près du southbridge.",att:"3,3 V",r:[3.1,3.45],apres:["v33"],pour:{NOR:10,Southbridge:3},
  bas:["La NOR n'est pas alimentée. Contrôler {F7003} et la ligne 3,3 V.",{NOR:7,Alim:4}],ok:"La NOR est alimentée : la relire deux fois et la contrôler dans l'onglet NOR.",s:["nor"],k:"p",pt:["NOR"]},
 {id:"sbd",fin:1,st:"off",u:"diode",n:"Résistances autour du southbridge",ou:"Bords du southbridge, une résistance après l'autre. Note la plus basse.",att:"0,45 à 0,50",r:[.4,.6],court:.3,apres:["v18"],pour:{Southbridge:9},
  bas:["Valeur basse : southbridge ou son PMIC en fuite. Comparer avec une carte saine avant de déposer.",{Southbridge:7}],s:["kas"],k:"i",pt:["Southbridge"]},
 {id:"fus",g:"fus",st:"off",n:"Fusibles de la carte",ou:"Au bip, des deux côtés. Un fusible peut sonner bon et lâcher en charge.",att:"ça bipe",pour:{Alim:8,SSD:8,"Wi-Fi/BT":7,APU:5,NOR:4},s:["ga"],k:"p"},
 {id:"hdmi",g:"hdmi",st:"off",n:"Port HDMI, broche par broche",ou:"Mode diode, pointe rouge à la masse et pointe noire sur la broche. Rien de branché sur le port.",att:"0,80 sur les données",pour:{HDMI:12},s:["h10","h20","kas","tt","b71"],k:"p",pt:["Port HDMI"]},
 {id:"hsel",fin:1,st:"off",u:"Ω",b:["EDM-020"],n:"Selfs L3001 à L3004",ou:"Entre l'encodeur HDMI et le port. Note la plus haute.",att:"environ 2 Ω, toutes pareilles",r:[.5,5],apres:["hdmi"],pour:{HDMI:7},
  haut:["Self coupée ou mal soudée : la reprendre ou la changer.",{HDMI:8}],bas:["Valeur trop basse : refaire le zéro des pointes et comparer les quatre.",{}],s:["h20"],k:"i",pt:["Encodeur HDMI"]},
 {id:"h18",ex:["v5","v33"],fin:1,st:"on",u:"V",n:"1,8 V de l'encodeur HDMI",ou:{"EDM-020":"Ferrites FB3001, FB3002 et FB3003.","*":"Ferrites du 1,8 V, à côté de l'encodeur HDMI."},att:"1,8 V",r:[1.72,1.9],apres:["hdmi"],pour:{HDMI:8},
  bas:["L'encodeur n'a pas son 1,8 V. Mesurer la ligne à la masse, puis le régulateur. Le southbridge peut aussi la couper quand l'encodeur est en erreur.",{HDMI:7}],s:["h20"],k:"p",pt:["Encodeur HDMI"]},
 {id:"h09",ex:["v5","v33"],fin:1,st:"on",u:"V",n:"0,9 V de l'encodeur HDMI",ou:{"EDM-020":"Ferrites FB3004 et FB3005.","*":"Ferrites du 0,9 V, à côté de l'encodeur HDMI."},att:"0,9 V",r:[.85,.95],apres:["h18"],pour:{HDMI:7},
  bas:["L'encodeur n'a pas son 0,9 V. Sur EDM-010, un court sur cette ligne peut venir de l'encodeur lui-même.",{HDMI:7}],s:["h20"],k:"p",pt:["Encodeur HDMI"]},
 {id:"h5v",ex:["v5","v33"],fin:1,st:"on",u:"V",n:"5 V sur la broche 18 du port HDMI",ou:"Broche 18, console allumée.",att:"5 V",r:[4.7,5.3],apres:["hdmi"],pour:{HDMI:6},
  bas:["Pas de 5 V sur le port. Contrôler le limiteur TPS2553 et la protection de la broche 18.",{HDMI:6}],s:["h20"],k:"p",pt:["Port HDMI","TPS2553"]},
 {id:"da08",ex:["v5","v33"],fin:1,st:"on",u:"V",n:"DA9081, sortie 0,8 V",ou:"PMIC du SSD, à côté du contrôleur SSD.",att:"0,8 V",r:[.74,.88],apres:["fus"],pour:{SSD:9},bon:{SSD:.9},
  bas:["Sortie absente : c'est la ligne du code 80918000. Mesurer à la masse, puis condensateurs et contrôleur SSD.",{SSD:8}],s:["ga"],k:"p",pt:["DA9081"]},
 {id:"da12",ex:["v5","v33"],fin:1,st:"on",u:"V",n:"DA9081, sortie 1,2 V",ou:"PMIC du SSD, à côté du contrôleur SSD.",att:"1,2 V",r:[1.12,1.28],apres:["fus"],pour:{SSD:8,APU:1},bon:{SSD:.9},
  bas:["Sortie absente : c'est la ligne du code 80910200, côté APU. Mesurer à la masse.",{SSD:8}],s:["ga"],k:"p",pt:["DA9081"]},
 {id:"da18",ex:["v5","v33"],fin:1,st:"on",u:"V",n:"DA9081, sortie 1,8 / 2 V",ou:"PMIC du SSD, à côté du contrôleur SSD.",att:"1,8 à 2,0 V selon les sources",r:[1.7,2.1],apres:["fus"],pour:{SSD:8},bon:{SSD:.9},
  bas:["Sortie absente : c'est la ligne du code 80910002. Mesurer à la masse.",{SSD:8}],s:["ga"],k:"i",pt:["DA9081"]},
 {id:"da25",ex:["v5","v33"],fin:1,st:"on",u:"V",n:"DA9081, sortie 2,5 V",ou:"PMIC du SSD, à côté du contrôleur SSD.",att:"2,5 V",r:[2.35,2.65],apres:["fus"],pour:{SSD:8},bon:{SSD:.9},
  bas:["Sortie absente : c'est la ligne du code 80912000. Mesurer à la masse.",{SSD:8}],s:["ga"],k:"p",pt:["DA9081"]},
 {id:"r135",fin:1,st:"off",u:"Ω",n:"1,35 V de la mémoire, à la masse",ou:"Selfs de l'alimentation des GDDR6, l'une après l'autre. Note la plus basse.",att:"Samsung : 35 à 40 Ω · Micron, SK Hynix : 180 à 190 Ω",r:[100,null],court:5,entre:[20,"Bon avec des puces Samsung, trop bas avec des Micron ou des SK Hynix : choisis la marque des puces."],pour:{"Mémoire":10,APU:3},
  puces:{Samsung:{att:"35 à 40 Ω",r:[20,100],entre:null,trop:"Trop haut pour des puces Samsung : Micron et SK Hynix donnent 180 à 190 Ω. Vérifie la marque.",s:["g13","c135"],k:"p"},Micron:P_HAUT,"SK Hynix":P_HAUT},
  bas:["Une self nettement plus basse que les autres : lever une de ses pattes. Si la résistance remonte côté régulateur, le court est côté mémoire ou APU.",{"Mémoire":7,APU:3}],s:["g13","c135"],k:"i",pt:["Selfs 1,35 V"]},
 {id:"v135",ex:["v5","v33"],st:"on",u:"V",n:"1,35 V de la mémoire GDDR6",ou:"Selfs de l'alimentation des GDDR6. Multimètre en MIN/MAX : la carte peut couper en une seconde.",att:"1,35 V",r:[1.28,1.42],apres:["r135"],pour:{"Mémoire":8,VRM:3,APU:2},
  bas:["Pas de 1,35 V. Si la carte coupe aussitôt, ce n'est pas forcément la cause : lire l'UART, puis chercher un court.",{"Mémoire":5,VRM:2,Alim:1}],s:["b10","ga"],k:"p",pt:["Selfs 1,35 V"]},
 {id:"x55",fin:1,st:"off",u:"Ω",n:"Broche 55 du XDPE14286A, à la masse",ou:"Contrôleur VRM de l'APU : c'est son alimentation 3,3V_VRM.",att:"pas de court",r:[100,null],court:10,pour:{VRM:9},
  bas:["3,3V_VRM en court : contrôler ses condensateurs et les MOSFET 6414A avant de changer le XDPE.",{VRM:8}],s:["ga"],k:"i",pt:["XDPE14286A"]},
 {id:"vco",ex:["v5","v33"],st:"on",u:"V",n:"VCORE de l'APU",ou:"Selfs du VRM de l'APU, face A. Multimètre en MIN/MAX : la carte peut couper en une seconde.",att:"environ 1 V",r:[.6,1.2],apres:["x55"],pour:{VRM:8,APU:6},bon:{VRM:.65},
  bas:["VCORE absent. S'il ne monte jamais : broche 55 du XDPE14286A, MOSFET de phase, puis APU.",{VRM:6,APU:3}],s:["b10","ga"],k:"p",pt:["Selfs VCORE"]},
 {id:"rco",st:"off",u:"Ω",neutre:1,n:"VCORE à la masse",ou:"Selfs du VRM de l'APU, l'autre pointe à la masse.",att:"très bas, même sur une carte saine",pour:{APU:7,VRM:3},ok:"Cette valeur seule n'accuse pas l'APU : il est toujours très bas. Compare avec une carte saine du même modèle.",s:["b10"],k:"i",pt:["Selfs VCORE"]},
 {id:"s18",ex:["v5","v33"],fin:1,st:"on",u:"V",codes:/^(80810001|C002)/,n:"1,8 V SOC_V18_S5",ou:"Condensateurs autour de l'APU : à repérer sur le boardview.",att:"1,8 V",r:[1.7,1.9],pour:{Alim:7,APU:6},
  bas:["1,8 V de l'APU absent : chercher un court, souvent un petit condensateur près de l'APU ou d'une GDDR6.",{Alim:6,APU:3}],s:["ga"],k:"p",pt:["APU"]},
 {id:"s075",ex:["v5","v33"],fin:1,st:"on",u:"V",codes:/^(80810001|C002)/,n:"0,75 V de l'APU",ou:"Au dos de l'APU, près de L711 : régulateur marqué « 504X » ou « RJ= ».",att:"0,75 V",r:[.71,.8],pour:{Alim:6,APU:6},
  bas:["Régulateur 0,75 V à contrôler (MM3504A00RRE ou RT9048A) : des cartes sont reparties en le changeant.",{Alim:6,APU:3}],s:["ga"],k:"p",pt:["APU"]},
 {id:"s085",ex:["v5","v33"],fin:1,st:"on",u:"V",codes:/^(80810001|C002)/,n:"0,85 V SOC_VMEMP",ou:"Condensateurs autour de l'APU : à repérer sur le boardview.",att:"0,85 V",r:[.81,.9],pour:{Alim:5,APU:5},
  bas:["0,85 V absent : chercher un court sur cette ligne.",{Alim:5,APU:3}],s:["ga"],k:"p",pt:["APU"]},
 {id:"v11",ex:["v5","v33"],fin:1,st:"on",u:"V",n:"1,1 V",ou:"Self du 1,1 V : à repérer sur le boardview.",att:"0 V en veille, 1,1 V après l'appui",r:[1,1.2],apres:["v18"],pour:{Alim:3,SSD:2,Southbridge:2},
  bas:["Pas de 1,1 V après l'appui : chercher un court sur ce rail. Au banc, il donne souvent 7 ↔ 12 mA en boucle.",{Alim:5}],s:["kas","rw"],k:"i",pt:["Self 1,1 V"]}
];
const MES_BY = Object.fromEntries(MES.map(m => [m.id, m]));

/* Fusibles : ce que donne un fusible ouvert */
const FUS_Z = {F7001:{Alim:9,SSD:2},F7002:{"Wi-Fi/BT":6,Alim:4},F7003:{NOR:4,Southbridge:3,Alim:3},F7004:{SSD:8},F7005:{SSD:3},F7501:{SSD:3},F7502:{SSD:8},F3501:{APU:6},F3502:{APU:6},F3503:{APU:4},F5401:{Alim:3},F5402:{Alim:3},F7102:{Alim:3}};
const FUS_TYPE = {Fat:["F7001","F7002","F7003","F7501","F7502","F3501","F3502","F5401","F5402"],Slim:["F7001","F7002","F7003","F7004","F7005","F3501","F3502","F3503","F5401"],Pro:["F7001","F7002","F7003"]};
function fusiblesDe(board){const b=BOARDS[board];const f=b&&Object.keys(b.f);if(f&&f.length)return [...f].sort((x,y)=>(FUS_TYPE.Fat.concat(FUS_TYPE.Slim).indexOf(x)+99)%99-(FUS_TYPE.Fat.concat(FUS_TYPE.Slim).indexOf(y)+99)%99);return FUS_TYPE[b?b.type:"Fat"]||FUS_TYPE.Fat;}

/* Port HDMI : relevés concordants de quatre sources sur EDM-010 et EDM-020. */
const HD_GND=[2,5,8,11,17],HD_TMDS=[1,3,4,6,7,9,10,12],HD_PAIRES=[[1,3],[4,6],[7,9],[10,12],[15,16]];
const HD_NOM={1:"D2 +",3:"D2 −",4:"D1 +",6:"D1 −",7:"D0 +",9:"D0 −",10:"CLK +",12:"CLK −",13:"CEC",14:"réservée",15:"SCL",16:"SDA",18:"+5 V",19:"HPD"};
function hdAttendu(p){if(HD_GND.includes(p))return {r:[0,.03],t:"0"};if(HD_TMDS.includes(p))return {r:[.74,.9],t:"0,80 à 0,83"};if(p===14)return {ol:1,t:"OL"};if(p===18)return {r:[.44,.62],t:"0,50 à 0,56"};return {r:[.54,.78],t:"0,60 à 0,71"};}
function hdVerdict(p,v,mes){const a=hdAttendu(p);
  if(HD_GND.includes(p))return v==="OL"||v>.03?{s:"mal",t:"Masse coupée : soudure de la broche ou pastille."}:{s:"bon"};
  if(a.ol)return v==="OL"||v>1.5?{s:"bon"}:{s:"doute",t:"Cette broche devrait être ouverte (OL)."};
  if(v==="OL"||v>1.5)return {s:"mal",t:p===19?"Détection coupée : contrôler la petite diode marquée 71 au dos du port et la piste.":"Ligne coupée : broche mal soudée, piste ou self ouverte."};
  if(v<.05)return {s:"mal",t:"Court à la masse : port, protection ou encodeur HDMI."};
  if(v<a.r[0])return {s:"mal",t:"Trop bas : protection ou encodeur HDMI en fuite."};
  if(v>a.r[1])return {s:"doute",t:"Un peu haut : comparer avec les broches du même groupe."};
  const pr=HD_PAIRES.find(x=>x.includes(p));if(pr){const o=mes["H"+pr.find(x=>x!==p)];if(typeof o==="number"&&o>=a.r[0]&&o<=a.r[1]&&Math.abs(o-v)>.04)return {s:"doute",t:"Écart avec l'autre fil de la paire : comparer les deux."};}
  return {s:"bon"};}

/* Courant lu au banc : [au branchement, ensuite] en mA, tableau repair.wiki et relevés d'atelier */
const PALIERS = {"0":[0,0],"15u":[.015,.015],"5":[5,5],"7f":[7,7],"7-27":[7,27],"7-12":[7,12],"24-7":[24,7],"23":[23,23],"35":[35,35],"58-7":[58,7],"175":[[175,225],[5,12]],"270":[270,270],"315":[315,315],"321":[[285,350],[5,12]]};
function palierDe(a,b){ // le palier du tableau le plus proche, et s'il colle vraiment
  if(a==null)return null;if(b==null)b=a;if(Math.max(a,b)>=800)return {k:"fort",net:true};
  const d=(v,p)=>{const [lo,hi]=Array.isArray(p)?p:[p,p];const x=v<lo?lo:v>hi?hi:v;return Math.abs(Math.log((v+1.5)/(x+1.5)));};
  let best=null;for(const k in PALIERS){const s=d(a,PALIERS[k][0])+d(b,PALIERS[k][1]);if(!best||s<best.s)best={k,s};}
  return {k:best.k,net:best.s<.3};}

/* --- lecture d'une valeur tapée : 5,02 · 84k · 595 (mode diode) · OL --- */
function lireVal(txt,u){let s=String(txt).trim().toUpperCase().replace(",",".").replace(/\s+/g,"");if(!s)return null;
  if(/^(O\.?L\.?|0L|OUVERT|OPEN|∞)$/.test(s))return u==="V"?null:"OL";
  const m=s.match(/^(-?\d*\.?\d+)(K|M|MV|V|Ω|OHM|KΩ|MΩ)?$/);if(!m)return null;let v=parseFloat(m[1]);const x=m[2]||"";
  if(u==="Ω"){if(/^K/.test(x))v*=1e3;else if(x==="M"||x==="MΩ")v*=1e6;}else if(x==="MV")v/=1000;
  if(u==="V"&&v>60)v/=1000; // 3310 : le multimètre était en millivolts
  if(u==="diode"&&v>5)v/=1000;return isFinite(v)?Math.abs(v):null;}
function dire(v,u){if(v==="OL")return "OL";const f=(x,n)=>Number(x.toFixed(n)).toLocaleString(LOCALE,{maximumFractionDigits:n});
  if(u==="Ω")return v>=1e6?f(v/1e6,1)+" MΩ":v>=1e3?f(v/1e3,1)+" kΩ":f(v,v<10?2:0)+" Ω";return u==="diode"?f(v,3):f(v,2)+" V";}
const selonCarte=(o,b)=>{if(typeof o==="string"||Array.isArray(o))return o;const t=BOARDS[b]&&BOARDS[b].type;return o[b]||(E3.includes(b)&&o.E3)||(E4.includes(b)&&o.E4)||o[t]||o["*"];};
function avecFus(s,board){const b=BOARDS[board];s=selonCarte(s,board);return T(s).replace(/\{(F\d+)\}/g,(m,f)=>f+(b&&b.f[f]?` (${calibre(b.f[f])})`:""));}
const selonPuces=(m,mes)=>m.puces&&mes&&Object.hasOwn(m.puces,mes.gd)?{...m,...m.puces[mes.gd]}:m;
const nomMes=(m,mes,board)=>avecFus(m.n,board)+(m.puces&&mes&&mes.gd?` (${mes.gd})`:""); // la marque suit la valeur dans les comptes rendus
function verdict(m,v,mes){ // bon, mal, doute
  if(m.neutre)return {s:"doute",t:m.ok};m=selonPuces(m,mes);
  const [lo,hi]=m.r;if(v==="OL")return m.u==="diode"||m.puces?{s:"doute",t:"Ouvert : vérifie le point et le contact des pointes."}:hi==null?{s:"bon",t:m.ok}:{s:"mal",t:(m.haut||m.bas)[0],z:(m.haut||m.bas)[1]};
  if(m.court!=null&&v<lo&&v>=m.court)return {s:"doute",t:m.entre&&v>=m.entre[0]?m.entre[1]:"Valeur douteuse : ni saine, ni en court franc. Compare avec une carte saine du même modèle."};
  if(v<lo&&m.u==="V"&&v>=lo*.95)return {s:"doute",t:"Un peu bas : à comparer avec une carte saine."};
  if(v<lo&&m.u==="V"&&!m.sig&&v>=lo*.15)return {s:"mal",mot:"Trop bas",t:"La tension est là, mais trop basse : quelque chose la tire vers le bas. Mesure cette ligne à la masse, carte débranchée, et cherche ce qui chauffe.",z:m.bas[1]};
  if(v<lo)return {s:Object.keys(m.bas[1]).length?"mal":"doute",mot:m.u!=="V"?"":v<lo*.15?"Absent":"Trop bas",t:m.bas[0],z:m.bas[1]};
  if(hi!=null&&v>hi)return m.haut?{s:"mal",t:m.haut[0],z:m.haut[1]}:{s:"doute",t:m.trop||(m.u==="diode"?"Un peu haut : compare avec une carte saine.":"Trop haut : vérifie le point et le calibre, puis le régulateur de cette ligne.")};
  return {s:"bon",t:m.ok};}

/* Mesures d'une fiche, nettoyées : seulement des points connus, des nombres ou « OL » */
function mesDe(o){const r={};if(o&&typeof o==="object")for(const k in o){const v=o[k];
  if(MES_BY[k]&&MES_BY[k].r||k==="rco"||/^H([1-9]|1\d)$/.test(k)){if(v==="OL"||(typeof v==="number"&&isFinite(v)&&v>=0))r[k]=v;}
  else if(/^c[AB]$/.test(k)){if(typeof v==="number"&&v>=0&&v<=20000)r[k]=v;} // courant du banc, en mA
  else if(/^F\d{4}$/.test(k)&&(v==="bon"||v==="ouvert"))r[k]=v;
  else if(k==="gd"&&PUCES.includes(v))r[k]=v;}return r;} // marque des GDDR6
/* Ce que les mesures ajoutent au classement des zones */
function mesEffets(mes,add,facteur){mes=mesDe(mes);
  for(const m of MES){if(m.g||mes[m.id]===undefined)continue;const v=verdict(m,mes[m.id],mes);
    if(v.s==="mal"&&v.z)Object.entries(v.z).forEach(([z,n])=>add(z,n*1.7,T("mesure : {n}",{n:avecFus(m.n).replace(/ \([^)]*\)/g,"")+" "+dire(mes[m.id],m.u)})));
    if(v.s==="bon"&&m.bon)Object.entries(m.bon).forEach(([z,f])=>facteur(z,f));}
  for(const f in FUS_Z)if(mes[f]==="ouvert")Object.entries(FUS_Z[f]).forEach(([z,n])=>add(z,n*1.7,T("{f} ouvert",{f})));
  const hm=Object.keys(mes).filter(k=>k[0]==="H"&&hdVerdict(+k.slice(1),mes[k],mes).s==="mal");if(hm.length)add("HDMI",10+2*Math.min(hm.length,4),T("port HDMI : broche(s) {p}",{p:hm.map(k=>k.slice(1)).join(", ")}));
  const hb=Object.keys(mes).filter(k=>k[0]==="H");if(!hm.length&&hb.length>=12)facteur("HDMI",.8);}

/* --- quelle mesure faire maintenant ? --- */
let mesPasse=new Set(),mesChoix=null,mesDernier=null,mesVoisin="";
const mesFaite=(m,mes)=>m.g==="fus"?Object.keys(mes).some(k=>/^F\d/.test(k)):m.g==="hdmi"?Object.keys(mes).filter(k=>/^H\d/.test(k)).length>=8:mes[m.id]!==undefined;
function mesVisible(m,mes,board,codes){if(m.b&&!(board?m.b.includes(board):m.id==="v5f"))return false;
  if(m.codes&&!codes.some(c=>m.codes.test(c)))return false;
  if(m.si&&!m.si.some(id=>mes[id]!==undefined&&verdict(MES_BY[id],mes[id],mes).s==="mal"))return false;return true;}
function mesOrdre(mes,d,rank,codes){
  const p={Alim:18,NOR:7,Southbridge:7,"Wi-Fi/BT":4,HDMI:3,SSD:4,"Mémoire":3,APU:2,VRM:2};rank.forEach(r=>p[r.z]=(p[r.z]||0)+r.p*1.6);
  const L=MES.filter(m=>mesVisible(m,mes,d.board,codes));const vis=new Set(L.map(m=>m.id));
  const sc=m=>{let s=0;for(const z in m.pour)s+=m.pour[z]*(p[z]||0);if(m.si)s*=2.2;if(mesDernier&&MES_BY[mesDernier]&&MES_BY[mesDernier].st===m.st)s*=1.15;return s;};
  const mal=id=>mes[id]!==undefined&&verdict(MES_BY[id],mes[id],mes).s==="mal";
  const reste=L.filter(m=>!mesFaite(m,mes)&&!mesPasse.has(m.id)&&!(m.ex||[]).concat(m.sauf||[]).some(mal));const bloque=m=>(m.apres||[]).some(id=>vis.has(id)&&!mesFaite(MES_BY[id],mes)&&!mesPasse.has(id));
  return {tout:L,suite:reste.filter(m=>!bloque(m)).sort((a,b)=>sc(b)-sc(a)).concat(reste.filter(bloque).sort((a,b)=>sc(b)-sc(a)))};}

/* ce que les mesures ont déjà trouvé */
function mesPistes(mes,board){const L=[];for(const m of MES)if(m.fin&&mes[m.id]!==undefined){const v=verdict(m,mes[m.id],mes);if(v.s==="mal")L.push([nomMes(m,mes,board)+COLON+dire(mes[m.id],m.u),avecFus(v.t,board)]);}
  for(const f in FUS_Z)if(mes[f]==="ouvert")L.push([T("{f} ouvert",{f}),T("Chercher le court en aval avant de le changer, sinon le neuf sautera aussi.")]);
  const h=new Map();Object.keys(mes).filter(k=>/^H\d/.test(k)).map(k=>+k.slice(1)).sort((x,y)=>x-y).forEach(n=>{const r=hdVerdict(n,mes["H"+n],mes);if(r.s==="mal")h.set(r.t,[...(h.get(r.t)||[]),n]);});
  h.forEach((n,t)=>L.push([T("Port HDMI, broche(s) {p}",{p:n.join(", ")}),T(t)]));return L;}

/* ===== Affichage ===== */
const mesActuelles=()=>mesDe(current?current.mes:mesLibres);let mesLibres={};
let mesNeuf=false; // des mesures tapées sans lecture, pas encore dans l'Atelier
function mesEcrire(k,v){const x=typeof k==="object"?k:{[k]:v},o=current?(current.mes=mesDe(current.mes)):mesLibres;
  for(const i in x)if(x[i]==null)delete o[i];else o[i]=x[i];if(current)updateSession(current);else mesNeuf=true;
  majTout();}
const mesVide=o=>!Object.keys(o).some(k=>k!=="gd"); // la marque des puces seule n'est pas une mesure
/* Avant de vider la fiche : des mesures jamais enregistrées partent dans l'Atelier au lieu d'être perdues. */
function mesGarde(){if(!mesNeuf||current||mesVide(mesLibres))return false;mesNeuf=false;return saveSession(newSession([],"mesures","mesures"));}
const depend=m=>!!m.b||m.g==="fus"||typeof m.ou!=="string"||/\{F/.test(m.n+m.ou); // le point change selon la carte
const majMes=()=>{if($("#t-mesures").classList.contains("act"))renderMes();};
const majTout=()=>{if(lastTarget&&current)rerender();else renderAssist();}; // l'Assistant redessine aussi les Mesures quand elles sont affichées
const mesOublie=()=>{mesPasse.clear();mesChoix=mesDernier=null;};
const couleurV={bon:"var(--ok)",mal:"var(--bad)",doute:"var(--warn)"};
const motV=v=>T(v.mot||(v.s==="bon"?"Bon":v.s==="doute"?"À comparer":"Mauvais"));
function sourcesHTML(m,board){return (selonCarte(m.s,board)||[]).map(k=>MSRC[k][1]?`<a href="${MSRC[k][1]}" target="_blank" rel="noopener">${esc(T(MSRC[k][0]))}</a>`:esc(T(MSRC[k][0]))).join(" · ");}
const sainesDe=()=>{const o=store.get("gu_saines",{}),r={};for(const b in o)if(Object.hasOwn(BOARDS,b)){const v=mesDe(o[b]);if(Object.keys(v).length)r[b]=v;}return r;};
function ecartSain(ref,v){if(typeof ref!=="number"||typeof v!=="number"||!ref)return "";const p=Math.round((v/ref-1)*100);return Math.abs(p)<10?"":`<div class="small" style="color:${Math.abs(p)>30?"var(--warn)":"var(--mut)"}">${T("{p} % par rapport à ta carte saine",{p:(p>0?"+":"−")+Math.abs(p)})}</div>`;}
function hdmiHTML(mes){
  const cell=(p,x,y)=>{const v=mes["H"+p],r=v===undefined?null:hdVerdict(p,v,mes),a=hdAttendu(p);return `<div class="hp ${r?r.s:""}" style="grid-column:${x} / span 2;grid-row:${y}" title="${esc(T(HD_NOM[p]||"masse"))}"><label for="hp${p}"><b>${p}</b> <span>${esc(T(HD_NOM[p]||"masse"))}</span></label><input id="hp${p}" data-hp="${p}" type="text" inputmode="decimal" autocomplete="off" value="${v===undefined?"":esc(dire(v,"diode"))}" placeholder="${esc(a.t)}"></div>`;};
  const h=[];for(let i=0;i<10;i++)h.push(cell(19-2*i,1+2*i,1));for(let i=0;i<9;i++)h.push(cell(18-2*i,2+2*i,2));
  const msg=Object.keys(mes).filter(k=>/^H\d/.test(k)).map(k=>[+k.slice(1),hdVerdict(+k.slice(1),mes[k],mes)]).filter(([,r])=>r.t).sort((a,b)=>a[0]-b[0]);
  return `<div class="hport">${h.join("")}</div><p class="mut small"><span class="grand">${T("Vue de face du port, côté large en haut.")} </span>${T("Tab passe à la broche suivante. Tape la valeur du multimètre : 0,812 ou 812, OL si rien ne passe.")}</p>
   ${msg.map(([p,r])=>`<div class="piste ${r.s==="mal"?"hi":"mid"}"><b>${T("Broche {p}",{p})}</b>${COLON}${esc(T(r.t))}</div>`).join("")}`;}
function fusHTML(mes,board){const b=BOARDS[board];
  return `<div class="fgrid">${fusiblesDe(board).map(f=>`<div class="fus ${mes[f]||""}"><b>${f}</b>${b&&b.f[f]?` <span class="mut small">${calibre(b.f[f])}</span>`:""}<div class="mut small">${esc(T(FUSE_ROLE[f]||"rôle non documenté"))}</div><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-fu="${f}" data-e="bon" aria-pressed="${mes[f]==="bon"}">${T("Bon")}</button><button class="btn sm" data-fu="${f}" data-e="ouvert" aria-pressed="${mes[f]==="ouvert"}">${T("Ouvert")}</button></div></div>`).join("")}</div>`;}
const pucesHTML=mes=>`<div class="row puces"><span class="small">${T("Marque des puces GDDR6")}</span>${PUCES.map(p=>`<button class="btn sm" data-gd="${p}" aria-pressed="${mes.gd===p}">${p}</button>`).join("")}${mes.gd?"":`<span class="mut small aide">${T("Lis le marquage d'une puce : K4Z… = Samsung, D9… = Micron, H56… = SK Hynix.")}</span>`}</div>`;
function carteMesure(m,mes,d){m=selonPuces(m,mes);
  const e=ETATS[m.st],v=mes[m.id],r=v===undefined?null:verdict(m,v,mes),sa=sainesDe()[d.board]||{},ref=m.puces&&sa.gd!==mes.gd?undefined:sa[m.id]; // une carte saine à puces d'une autre marque ne se compare pas
  const tete=`${d.board||!depend(m)?"":`<div class="piste mid" style="margin:0 0 10px">${T("Choisis la carte en haut : l'endroit de la mesure en dépend.")}</div>`}<div class="row" style="gap:8px"><span class="etat" style="--c:${e.c}">${esc(T(e.l))}</span>${m.g?"":`<span class="etat" style="--c:#58627f">${esc(T(m.u==="V"?"Tension continue, noire à la masse":m.u==="Ω"?"Résistance, noire à la masse":"Mode diode, rouge à la masse"))}</span>`}</div>
   <h3 class="mgros">${esc(avecFus(m.n,d.board))}</h3><p style="margin:4px 0 10px">${esc(avecFus(selonCarte(m.ou,d.board),d.board))}</p>${m.puces?pucesHTML(mes):""}`;
  const src=`<p class="mut small" style="margin:12px 0 0">${T("Source")}${COLON}${sourcesHTML(m,d.board)} · ${relTxt(selonCarte(m.k,d.board))}</p>`;
  if(m.g==="hdmi")return tete+hdmiHTML(mes)+src;if(m.g==="fus")return tete+fusHTML(mes,d.board)+src;
  return tete+`<div class="mval"><div><div class="mut small">${T("Attendu")}</div><div class="matt${m.att.includes(" · ")?" plusieurs":""}">${esc(T(m.att)).replace(" · ","<br>")}</div>${ref!==undefined?`<div class="small ok-t">${T("Ta carte saine")}${COLON}${esc(dire(ref,m.u))}</div>`:""}${ecartSain(ref,v)}</div>
   <div><label class="mut small" for="mv">${T("Ce que tu lis")}</label><div class="row" style="gap:8px"><input type="text" id="mv" class="min" inputmode="decimal" autocomplete="off" value="${v===undefined?"":esc(dire(v,m.u).replace(/ ?(V|Ω)$/,""))}" placeholder="${m.u==="V"?"V":m.u==="Ω"?"Ω, kΩ":"0,000"}">${m.u==="V"?"":`<button class="btn" id="mOL">OL</button>`}<button class="btn pri" id="mOk">${T("Valider")}</button></div><div id="mErr" class="small bad-t"></div></div></div>
   ${r?`<div class="piste ${r.s==="mal"?"hi":r.s==="doute"?"mid":"ok"}"><b style="color:${couleurV[r.s]}">${motV(r)}</b>${r.t?COLON+esc(avecFus(r.t,d.board)):""}</div>${d.board?`<button class="lien small" id="mRef">${T("Cette carte marche : garder {v} comme repère sain pour {b}",{v:esc(dire(v,m.u)),b:esc(d.board)})}</button>`:""}`:""}`+src;}
function renderMes(){
  const el=$("#mesOut");if(!el)return;const d=current?{board:current.board,sym:current.sym,mA:current.mA}:dossier(),mes=mesActuelles();
  const entries=(current?current.raw:[]).map(decodeRecord),codes=entries.filter(e=>!isEmpty(e)).map(e=>e.code),a=diagnose(entries,{...d,mes});
  const o=mesOrdre(mes,d,a.rank,codes);let m=mesChoix&&o.tout.find(x=>x.id===mesChoix)||o.suite[0]||null;
  const faites=o.tout.filter(x=>!x.g&&mes[x.id]!==undefined);const der=mesDernier&&mes[mesDernier]!==undefined&&(!m||m.id!==mesDernier)?MES_BY[mesDernier]:null;
  const sa=sainesDe()[d.board]||{},saines=Object.entries(sa).filter(([k])=>MES_BY[k]);
  const pistes=mesPistes(mes,d.board),t0=a.rank[0]&&a.rank[0].z,sans=t0&&ZONE_STEPS[t0]&&!MES.some(x=>x.pour[t0]>=5)?t0:null;const ph=m&&typeof photoVue==="function"?photoVue(d.board,m.pt||[]):"";
  el.innerHTML=`<div class="mesg"><div>
   ${pistes.length?`<div class="card trouve"><div class="mut small">${T("Piste trouvée")}</div>${pistes.map(([n,t])=>`<div style="margin-top:6px"><b>${esc(n)}</b><br>${esc(t)}</div>`).join("")}</div>`:""}
   ${der&&!(der.fin&&verdict(der,mes[der.id],mes).s==="mal")?(()=>{const r=verdict(der,mes[der.id],mes);return `<div class="piste ${r.s==="mal"?"hi":r.s==="doute"?"mid":"ok"}" style="margin-bottom:12px"><b>${esc(nomMes(der,mes,d.board))}${COLON}${esc(dire(mes[der.id],der.u))}. <span style="color:${couleurV[r.s]}">${motV(r)}</span></b>${r.t?`<br>${esc(avecFus(r.t,d.board))}`:""}${der.puces?pucesHTML(mes):""}</div>`;})():""}
   ${sans?`<div class="card" style="border-left:4px solid ${ZONES[sans]}"><div class="mut small">${T("Zone en tête : {z}. Commence par ces contrôles",{z:T(sans)})}</div><ol style="margin:6px 0 0;padding-left:20px">${stepsFor(sans,d.board).slice(0,4).map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>`:""}
   ${m?`<div class="card mnow"><div class="row"><span class="mut small">${mesChoix?T("Mesure choisie"):pistes.length?T("Ensuite, si besoin"):T("À mesurer maintenant")}</span><div class="spacer"></div>${mesChoix?`<button class="lien small" id="mAuto">${T("Revenir à l'ordre conseillé")}</button>`:`<button class="lien small" id="mSkip">${T("Passer cette mesure")}</button>`}</div>${carteMesure(m,mes,d)}</div>`:`<div class="msg info">${pistes.length?T("Répare d'abord ce point, puis remesure : les tensions suivantes en dépendent."):T("Toutes les mesures utiles sont faites. Regarde le classement des zones, puis les contrôles de l'Assistant.")}</div>`}
   <details class="card" ${store.get("gu_mesl",1)?"open":""} id="mListe"><summary><b>${T("Toutes les mesures")}</b> <span class="mut small">${T("{n} faite(s) sur {t}",{n:faites.length+["fus","hdmi"].filter(i=>mesFaite(MES_BY[i],mes)).length,t:o.tout.length})}</span></summary>
    ${Object.keys(ETATS).map(st=>{const L=o.tout.filter(x=>x.st===st);return L.length?`<h3 class="mut small" style="margin:12px 0 4px">${esc(T(ETATS[st].l))}</h3>`+L.map(x=>{const v=mes[x.id],r=x.g||v===undefined?null:verdict(x,v,mes);const etat=x.g?(mesFaite(x,mes)?`<span class="ok-t">${T("fait")}</span>`:""):r?`<b style="color:${couleurV[r.s]}">${esc(dire(v,x.u))}</b>`:"";return `<div class="ml ${m&&x.id===m.id?"act":""}"><button data-ml="${x.id}"><span>${esc(avecFus(x.n,d.board))}</span><span class="mut small">${esc(T(selonPuces(x,mes).att))}</span></button><span class="mr">${etat}${r?` <button class="lien small" data-mx="${x.id}" title="${T("Effacer cette mesure")}" aria-label="${T("Effacer cette mesure")}">✕</button>`:""}</span></div>`;}).join(""):"";}).join("")}</details>
  </div><div>
   ${ph}
   <div class="card"><div class="mut small">${T("Zones suspectes")}</div>${a.rank.length?a.rank.slice(0,6).map(r=>`<div class="rank"><span class="nm">${tag(r.z)}</span><div class="bar"><div style="width:${r.p}%;background:${ZONES[r.z]||"#94a3b8"}"></div></div><span class="pct">${r.p}%</span></div><div class="why" style="margin-left:0">${esc(r.why.slice(0,4).join(" · "))}</div>`).join(""):`<p class="mut">${T("Donne le courant du banc, le symptôme ou une première mesure : le classement se remplit.")}</p>`}</div>
   <div class="row"><button class="btn" id="mSave">${current?T("Enregistré avec la lecture"):T("Enregistrer dans l'atelier")}</button><button class="btn" id="mRaz">${T("Effacer les mesures")}</button></div>
   ${saines.length?`<div class="card" style="margin-top:14px"><b>${T("Tes valeurs saines")}</b> <span class="mut small">· ${esc(d.board)}</span>${saines.map(([k,v])=>`<div class="small">${esc(nomMes(MES_BY[k],sa,d.board))}${COLON}${esc(dire(v,MES_BY[k].u))}</div>`).join("")}<button class="btn sm" id="mPart" style="margin-top:8px">${T("Les partager avec la communauté")}</button></div>`:""}
   <p class="mut small">${T("Une révision de carte peut différer. Une valeur « à confirmer » demande une comparaison avec une carte saine avant de dessouder.")}</p>
  </div></div>`;
  if(ph)phCadrer(el);
  const lire=()=>{const v=lireVal($("#mv").value,m.u);if(v==null){$("#mErr").textContent=T("Tape un nombre, par exemple {e}.",{e:m.u==="V"?"5,02":m.u==="Ω"?"84k":"0,452"});return;}
    if(m.autre&&v>=m.autre[0]&&v<=m.autre[1]&&mesVoisin!==m.id+v){mesVoisin=m.id+v;$("#mErr").textContent=T(m.autre[2])+" "+T("Si tu es sûr du point, valide encore.");return;}poser(v);};
  const poser=v=>{mesDernier=m.id;mesChoix=null;mesEcrire(m.id,v);const n=$("#mv");if(n)n.focus();};
  if($("#mOk")){$("#mOk").onclick=lire;$("#mv").onkeydown=e=>{if(e.key==="Enter")lire();};}
  if($("#mOL"))$("#mOL").onclick=()=>poser("OL");
  if($("#mRef"))$("#mRef").onclick=()=>{const s=store.get("gu_saines",{});const b=s[d.board]=s[d.board]||{};b[m.id]=mes[m.id];if(m.puces){if(mes.gd)b.gd=mes.gd;else delete b.gd;}store.set("gu_saines",s);renderMes();};
  if($("#mPart"))$("#mPart").onclick=()=>partager(`[${T("Valeurs saines")}] ${d.board}`,[T("Mesures sur une carte qui marche"),`${T("Carte")}${COLON}${d.board}`,"",...saines.map(([k,v])=>`- ${nomMes(MES_BY[k],sa,d.board)}${COLON}${dire(v,MES_BY[k].u)}`),"",T("Multimètre utilisé")+COLON].join("\n"),"mesure");
  if($("#mSkip"))$("#mSkip").onclick=()=>{mesPasse.add(m.id);renderMes();};if($("#mAuto"))$("#mAuto").onclick=()=>{mesChoix=null;renderMes();};
  $("#mListe").ontoggle=e=>store.set("gu_mesl",e.target.open?1:0);
  el.querySelectorAll("[data-ml]").forEach(b=>b.onclick=()=>{mesChoix=b.dataset.ml;renderMes();const c=$(".mnow");if(c)c.scrollIntoView({block:"nearest"});const i=$("#mv");if(i)i.focus();});
  el.querySelectorAll("[data-mx]").forEach(b=>b.onclick=()=>{mesPasse.delete(b.dataset.mx);mesEcrire(b.dataset.mx,null);});
  el.querySelectorAll("[data-gd]").forEach(b=>b.onclick=()=>{const i=$("#mv"),t=i?i.value:"";mesEcrire("gd",mes.gd===b.dataset.gd?null:b.dataset.gd);const n=$("#mv");if(n){if(t)n.value=t;if(m.puces)n.focus();}}); // la valeur en cours de frappe reste
  el.querySelectorAll("[data-fu]").forEach(b=>b.onclick=()=>{mesChoix="fus";mesDernier="fus";mesEcrire(b.dataset.fu,mes[b.dataset.fu]===b.dataset.e?null:b.dataset.e);});
  el.querySelectorAll("[data-hp]").forEach(i=>i.onchange=()=>{const p=i.dataset.hp,t=i.value.trim(),v=t?lireVal(t,"diode"):null;if(t&&v==null){i.classList.add("err");return;}mesChoix="hdmi";const suiv=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.hp;mesEcrire("H"+p,v);if(suiv){const n=$("#hp"+suiv);if(n){n.focus();n.select();}}});
  $("#mSave").onclick=()=>{if(current){$("#mSave").textContent=T("Enregistré ✓");return;}const s=newSession([],"mesures","mesures");s.mes=mesDe(mesLibres);if(saveSession(s)){current=s;lastTarget=null;mesNeuf=false;renderAssist();}};
  $("#mRaz").onclick=async()=>{if(mesVide(mes)||await confirmBox(T("Effacer les mesures ?"),`<p>${T("Les valeurs tapées pour cette console seront perdues. Les codes et la fiche restent.")}</p>`,T("Effacer"))){mesOublie();if(current){current.mes={};updateSession(current);}else{mesLibres={};mesNeuf=false;}montreCourant();majTout();}};
}
/* Courant du banc, tapé en chiffres : la fiche se règle et les deux valeurs sont gardées quand on quitte la case */
const mALu=i=>{const t=$(i).value.trim().replace(",","."),v=parseFloat(t);return t&&isFinite(v)&&v>=0?Math.min(v,20000):null;};
function renderCourant(){const a=mALu("#cA"),o=$("#cOut");if(a==null){o.innerHTML="";return;}const p=palierDe(a,mALu("#cB")),c=CONSO[p.k];
  o.innerHTML=`<div class="piste ${c.ok?"ok":p.net?"hi":"mid"}"><b>${esc(T(c.lbl))}</b>${c.ok?`<br>${T("Veille saine : la panne vient après l'appui. Regarde l'APU, le VRM, la mémoire et le SSD.")}`:p.net?`<br>${T("Zones visées")}${COLON}${Object.keys(c.z).map(z=>esc(T(z))).join(", ")||"—"}`:`<br>${T("C'est le palier connu le plus proche, mais il ne colle pas exactement : à prendre comme une piste.")}`}</div>`;}
function montreCourant(){const m=mesActuelles();[["#cA",m.cA],["#cB",m.cB]].forEach(([i,v])=>{if(mALu(i)!==(v??null))$(i).value=v==null?"":String(v).replace(".",LANG==="en"?".":",");});renderCourant();}
async function poseCourant(){const a=mALu("#cA"),b=mALu("#cB"),k=a==null?"":palierDe(a,b).k;
  if(k&&$("#mA").value!==k){$("#mA").value=k;await ficheChange("mA",k,true);}
  mesEcrire({cA:a,cB:b});montreCourant();}
/* Recherche par composant dans la Base : fusibles et points de mesure */
function compTrouve(q){if(q.length<2)return [];const L=[];const norm=x=>x.toUpperCase();
  for(const f in FUS_Z)if(f.startsWith(q)||(q.length>3&&norm(T(FUSE_ROLE[f]||"")).includes(q)))L.push(["f",f,T(FUSE_ROLE[f]||"rôle non documenté")]);
  for(const m of MES){const ou=typeof m.ou==="string"?[m.ou]:Object.values(m.ou);if(norm([m.n,...ou,...(m.pt||[]),...Object.keys(m.puces||{})].map(x=>T(x)).join(" ")).includes(q))L.push(["m",m.id,avecFus(m.n)]);}return L;}
function ficheFusible(f){const L=Object.entries(BOARDS).filter(([,b])=>b.f[f]);return `<div class="card"><h3 style="margin-top:0">${f}</h3><p>${esc(T(FUSE_ROLE[f]||"rôle non documenté"))}</p><table><thead><tr><th>${T("Carte")}</th><th>${T("Calibre")}</th></tr></thead><tbody>${L.map(([k,b])=>`<tr><td>${k}</td><td>${calibre(b.f[f])}</td></tr>`).join("")||`<tr><td colspan="2" class="mut">${T("Calibre non publié : lire le marquage de la carte.")}</td></tr>`}</tbody></table>
  <p class="small">${T("Ouvert, il fait penser à")}${COLON}${Object.keys(FUS_Z[f]).map(tag).join(" ")}</p><p class="mut small">${T("Calibres d'après une liste partagée sur Badcaps, donnée comme non garantie à 100 %. Un fusible peut sonner bon et lâcher en charge.")}</p></div>`;}
const mesTexte=s=>{const mes=mesDe(s.mes),L=[];if(mes.cA!==undefined)L.push(`- ${T("Courant au banc")}${COLON}${mes.cB===undefined||mes.cB===mes.cA?mes.cA+" mA":T("{a} mA au branchement, puis {b} mA",{a:mes.cA,b:mes.cB})}`);
  for(const m of MES)if(!m.g&&mes[m.id]!==undefined){const v=verdict(m,mes[m.id],mes);L.push(`- ${nomMes(m,mes,s.board)}${COLON}${dire(mes[m.id],m.u)} (${motV(v).toLowerCase()})`);}
  const f=Object.keys(mes).filter(k=>/^F\d/.test(k));if(f.length)L.push(`- ${T("Fusibles")}${COLON}${f.map(k=>k+" "+T(mes[k])).join(", ")}`);
  const h=Object.keys(mes).filter(k=>/^H\d/.test(k)).sort((a,b)=>a.slice(1)-b.slice(1));if(h.length)L.push(`- ${T("Port HDMI")}${COLON}${h.map(k=>k.slice(1)+"="+dire(mes[k],"diode")).join(", ")}`);return L;};
function initMes(){["#cA","#cB"].forEach(i=>{$(i).oninput=renderCourant;$(i).onchange=poseCourant;});
  /* Dans une case de valeur, le texte est pris en entier : taper remplace l'ancienne valeur. */
  const z=$("#t-mesures"),num=e=>e.target.matches('input[inputmode="decimal"]');z.addEventListener("focusin",e=>{if(num(e))e.target.select();});
  z.addEventListener("mousedown",e=>{const i=e.target;if(num(e)&&(document.activeElement!==i||i.selectionEnd-i.selectionStart===i.value.length)){e.preventDefault();i.focus();i.select();}});}
