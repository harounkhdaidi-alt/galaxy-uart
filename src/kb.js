/* Connaissances atelier Galaxy Academy : cartes, fusibles, consommations, symptômes.
   Reprises de la base Galaxy Academy v1.4 (sources : Badcaps, repair.wiki, cas réels). */
const BOARDS = {
 "EDM-010":{type:"Fat",f:{F3501:"2,5 A",F5401:"5 A",F5402:"5 A",F7001:"5 A",F7002:"2,5 A",F7003:"2,5 A",F7501:"2,5 A"},n:"Première révision. Veille : TPS53219A puis TLV62090 (IC7002). Entrée 5 V de veille : F7001. 0.9V_HDMI : fabriqué à partir du 5 V par un RT9048A."},
 "EDM-020":{type:"Fat",f:{F3501:"2,5 A",F3502:"2,5 A",F7001:"5 A",F7002:"2,5 A",F7003:"2,5 A",F7501:"2,5 A"},n:"SSD alimenté par RT5127 (EN broche 34). F7502 alimente le contrôleur de stockage."},
 "EDM-030":{type:"Fat",f:{F3501:"2,5 A",F3502:"2,5 A",F5401:"2,5 A",F5402:"2,5 A",F7001:"5 A",F7002:"5 A",F7003:"5 A",F7501:"5 A",F7502:"5 A"},n:"GDDR6 Samsung K4ZAF325BC-SC14 sur certaines cartes. Dissipateur : la plaque posée sur l'APU est parfois seulement collée, vérifier qu'elle ne s'est pas détachée."},
 "EDM-031":{type:"Fat",f:{},n:"Très proche des EDM-030 / 033. Peu de schémas publics. Dissipateur : la plaque posée sur l'APU est parfois seulement collée, vérifier qu'elle ne s'est pas détachée."},
 "EDM-032":{type:"Fat",f:{},n:"Proche des EDM-030 / 033. Peu d'informations publiques. Dissipateur : la plaque posée sur l'APU est parfois seulement collée, vérifier qu'elle ne s'est pas détachée. Ni bip ni UART : F7003 ouvert avait coupé le 3,3 V de la NOR et abîmé ses données (un cas réparé)."},
 "EDM-033":{type:"Fat",f:{F3501:"5 A",F3502:"5 A",F5401:"2,5 A",F5402:"2,5 A",F7001:"5 A",F7002:"5 A",F7003:"5 A",F7102:"5 A",F7502:"5 A"},n:"TPS2553D (15JL) sous l'encodeur HDMI, côté opposé. F7102 en plus. Dissipateur : la plaque posée sur l'APU est parfois seulement collée, vérifier qu'elle ne s'est pas détachée. Aucun bip ni lumière : mesurer la broche 18 du DA9065 / RT5126 (3.3V_SS_PG2) à la masse ; environ 2,5 Ω sur une carte en panne, 0,445 V en mode diode une fois le court levé (un cas)."},
 "EDM-040":{type:"Slim",f:{F3501:"5 A",F3502:"2,5 A",F3503:"5 A",F5401:"3 A",F7001:"5 A",F7002:"5 A",F7003:"5 A",F7004:"5 A",F7005:"5 A"},n:"F7004 remplace F7502 pour le stockage. F7005 alimente le M.2, pas le ventilateur : le 12 V du ventilateur arrive directement de l'alimentation (ventilateur sans 12 V sur carte oxydée : fil depuis le 12V_MAIN). Selon la série, TLV62090 ou TPS62821 : les mesures de référence diffèrent."},
 "EDM-041":{type:"Slim",f:{},n:"Proche EDM-040. NOR W25Q16JV 3,3 V près du southbridge. Résistance près de la broche 31 de l'encodeur HDMI : 100 kΩ 0402 (à confirmer)."},
 "EDM-044":{type:"Slim",f:{},n:"RTD2175P. Proche EDM-040. 5 V de veille : TPS53219A, EN tiré d'un pont diviseur sur le 12 V (≈ 50 kΩ à la masse et ≈ 2,8 V en veille sur carte saine ; EN à quelques ohms : retirer le TPS53219A avant d'accuser les voisins ; probable, un cas). Pas d'image sans code : TPS2553 broche 6 à 0 V en veille, puis fuite du RTD2175P ; valeurs saines du port : broche 13 à 2,9 V, broches 15, 16, 18 à 0 V en veille et 5 V allumée. Multiplexeur USB-C : les broches 4, 5 et 29 ne se mesurent pas comme sur une EDM-041."},
 "EDM-050":{type:"Slim",f:{},n:"Révision récente. Trois bips + C0810002 en boucle : penser NOR."},
 "EDM-051":{type:"Slim",f:{},n:"Proche EDM-050. 80050000 en BLOD 1 s : 5V_MAIN tiré à la masse par des MOSFET du VRM (cas réparé). Un seul MOSFET côté CPU et quatre côté GPU selon un réparateur (à confirmer)."},
 "EDM-052":{type:"Slim",f:{},n:"Comme EDM-050. CXD90069GG présent."},
 "VSM-010":{type:"Pro",f:{},n:"PS5 Pro : SSD CXD90070GG, HDMI MN864739, étages Infineon PMC41430. 808Cxxxx : bus I2C de l'USB-C."}
};
const FUSE_ROLE = {F7001:"entrée 5 V de veille / SSD",F7002:"3,3 V et Wi-Fi",F7003:"partie qui fait répondre l'UART",F7004:"stockage (Slim)",F7501:"M.2 externe",F7502:"contrôleur de stockage (Fat)",F3501:"APU (cité avec C0020303)",F3502:"APU (cité avec C0020303)"};

/* Consommation sur banc 12 V au branchement, sans appuyer (tableau Galaxy Academy) */
const CONSO = {
 "0":{lbl:"0 mA, rien ne bouge",z:{Alim:4,NOR:3}},
 "15u":{lbl:"≈ 0,015 mA figé",z:{Southbridge:4}},
 "5":{lbl:"≈ 5 mA figé",z:{HDMI:4,Southbridge:1}},
 "7f":{lbl:"7 mA figé, aucun pic",z:{Southbridge:3,NOR:3,Alim:1}},
 "7-27":{lbl:"7 mA puis 27 mA",z:{Southbridge:4}},
 "7-12":{lbl:"7 ↔ 12 mA en boucle",z:{Alim:4}},
 "24-7":{lbl:"24 mA puis 7 mA",z:{Alim:3}},
 "23":{lbl:"≈ 23 mA au lieu de 300",z:{SSD:4}},
 "35":{lbl:"35 mA figé",z:{Alim:4}},
 "58-7":{lbl:"58 mA puis 7 mA",z:{Alim:3}},
 "175":{lbl:"170–225 mA puis retombe / figée",z:{SSD:4}},
 "270":{lbl:"≈ 270 mA qui chute à l'appui, un bip",z:{"Wi-Fi/BT":4}},
 "270-2":{lbl:"≈ 270 mA pendant 20 s puis 2 mA",z:{"Wi-Fi/BT":4,Southbridge:1}},
 "315":{lbl:"≈ 315 mA figé",z:{"Wi-Fi/BT":3,Alim:1}},
 "321":{lbl:"≈ 320 mA puis 7–10 mA (normal)",z:{},ok:true},
 "321x":{lbl:"≈ 320 mA puis chute rapide anormale",z:{SSD:3}},
 "fort":{lbl:"Forte consommation immédiate (court franc)",z:{Alim:3,VRM:2}}
};

const SYMPTOMS = {
 "3bips":{lbl:"Trois bips au branchement secteur",z:{NOR:6,HDMI:1}},
 "blod":{lbl:"Un bip, lumière bleue 1–2 s, extinction (BLOD)",z:{"Mémoire":4,APU:3,VRM:2,TPM:1}},
 "mort":{lbl:"Aucune réaction : ni bip ni lumière",z:{Alim:4,NOR:2,Southbridge:2,HDMI:1}},
 "1bip":{lbl:"Un bip, aucune lumière",z:{SSD:3,"Mémoire":2,Alim:2}},
 "pulse":{lbl:"Lumière bleue qui pulse, jamais de blanc",z:{SSD:3,APU:2,Lecteur:1}},
 "jeu":{lbl:"Coupe en jeu",z:{VRM:3,Thermique:3,SSD:1}},
 "ventilo":{lbl:"Ventilateur à fond puis coupure",z:{Thermique:5}},
 "image":{lbl:"Pas d'image, le reste marche",z:{HDMI:6}},
 "coupe":{lbl:"Démarre puis coupe au bout de quelques secondes",z:{Alim:2,VRM:2,"Mémoire":1,SSD:1,Thermique:1}},
 "wifi":{lbl:"Wi-Fi ou Bluetooth absent",z:{"Wi-Fi/BT":6}},
 "uart":{lbl:"L'UART ne répond pas",z:{Southbridge:3,NOR:3,Alim:2}},
 "acin":{lbl:"« AC IN DETECT Low » en boucle sur l'UART",z:{Alim:6}},
 "fanoff":{lbl:"Ventilateur arrêté, la console chauffe",z:{Thermique:3,Alim:3}},
 "jeu2":{lbl:"Coupe quelques minutes après le lancement d'un jeu",z:{VRM:4,Thermique:2,SSD:1}}
};

/* Par où commencer, du moins cher au plus cher. {F:...} = fusibles de la zone selon la carte */
const ZONE_STEPS = {
 "Alim":["Banc 12 V : relever la consommation au branchement et en veille.","Fusibles {F7001,F7002,F7003,F7004,F7502} sous charge (un fusible peut sonner bon et lâcher en charge).","Résistance à la masse des grands rails : 1,8 V SOC_V18_S5, 0,85 V SOC_VMEMP, 1,0 V SOC_VSOC.","Injection de tension basse, courant limité, et caméra thermique pour trouver le court.","1.8V_SOC_VDDA (APU, GDDR6, XDPE) : environ 1,5 V / 1 A injectés, chercher le petit condensateur qui chauffe.","Régulateurs 0,75 V au dos de l'APU : MM3504A00RRE (« 504X ») et RT9048A (« RJ= »).","Chaîne de veille : TPS53219A (PG broche 16) puis TLV62090 (EN broche 13).","5 V de veille bas et TPS53219A changé sans effet : regarder au dos de la carte, près de F7001, s'il manque un petit condensateur de 1 µF ; son absence fait chuter la tension de bootstrap du TPS53219A (EDM-030, un cas réparé).","« AC IN DETECT Low » en boucle : le 12 V n'atteint pas le transistor de détection secteur."],
 "NOR":["Essayer « errlog clear » avant tout.","Ni bip ni réponse UART : mesurer le 3,3 V sur la broche 8 de la NOR, console branchée et éteinte. S'il manque, contrôler {F7003}. Fusible changé et toujours muette : la NOR a pu se corrompre, la relire et la réparer (EDM-032, un cas réparé).","Lire la NOR deux fois au CH341A (3,3 V) et comparer.","Reprogrammer avec un dump d'une carte identique en reportant les identifiants (série, MAC, Wi-Fi).","Remplacer la puce 25Q16JV si elle ne se lit pas.","Réinstallation qui échoue avec CE-120239-7 et NOR sans numéro de série : repartir d'un dump sain du même modèle, avec le numéro de série et la MAC Wi-Fi de la console (PS5 Pro, un cas réparé). Réécrire seulement ces identifiants dans l'ancien dump n'a pas suffi sur une Slim.","EDM-04x : recopier la section A de la NOR sur la section B abîmée n'a pas suffi dans le seul cas publié. Garder toujours le dump d'origine."],
 "Southbridge":["Horloges 25 MHz et 32 kHz du southbridge.","Tensions du PMIC DA9065.","DA9065 / RT5126 neuf dont le 1,15 V (broches 31-32) retombe aussitôt : contrôler les condensateurs de cette sortie, puis suspecter le southbridge, même sans court mesuré (EDM-040, un cas réparé en changeant les deux).","Accès à la NOR.","Reflow, puis remplacement du southbridge CXD90061GG.","Après un remplacement : trop de flux sous la puce peut figer la console (un cas)."],
 "SSD":["Fusible de stockage {F7502,F7004,F7001} (sans F7502, la carte donne 80810001 + C0160203 + C0160303).","Sorties du PMIC DA9081 (0,8 V, 1,2 V, 1,8 / 2 V, 2,5 V) à la masse puis en marche.","Quelques ohms à la masse côté contrôleur SSD ou APU peuvent être normaux : comparer avec une carte saine avant de conclure à un court.","RT5127 et sa broche EN (34) : reprise de soudure.","Condensateurs au dos du contrôleur SSD.","Contrôleur SSD CXD90062GG, puis NAND."],
 "Mémoire":["Caméra thermique : la GDDR6 qui ne chauffe pas.","Toutes les puces chauffent pareil : appuyer légèrement sur une puce à la fois pendant le démarrage ; celle qui change la durée du BLOD est suspecte (un cas réparé).","Coins des puces : fissures, billes brillantes ou plus grosses.","Rail de la mémoire (1,35 V) à la masse.","Valeur saine de ce rail à la masse, sur la self de l'alimentation des GDDR6 : environ 35 à 40 Ω avec des puces Samsung, environ 180 à 190 Ω avec des Micron ou SK Hynix (une source). Noter la marque des puces avant de comparer.","Reflow au flux fin, puis remplacement par la même référence.","Puces changées sans effet, ZQ (120 Ω) et VPP bons : rebillage de l'APU.","Mise à jour qui plante toujours au même pourcentage, sans code UART : penser à la GDDR6 (EDM-030, 27 %, SU-101265-5 : stable après remplacement de la puce du banc 2)."],
 "APU":["Fusibles {F3501,F3502,F7501}.","Bus I2C SB-TSI entre southbridge et APU.","VCORE à la masse : toujours très bas, à comparer avec une carte saine du même modèle.","Die de l'APU au microscope, puis reballing."],
 "VRM":["MOSFET de phase : chauffe comparée à la caméra thermique.","XDPE14286A : broche 55 (3,3V_VRM) à la masse.","MOSFET 6414A côté A.","Court sur 5V_MAIN ou 12 V : lever une patte de la self pour isoler, puis retirer les MOSFET un par un.","XDPE de remplacement : vérifier l'absence de pont de soudure avant de le poser.","Carte voilée ? La redresser avant tout reballing."],
 "Thermique":["Métal liquide : fuite, manque, étalement.","Ventilateur et son connecteur (12 V sur la broche 1).","Serrage du dissipateur, planéité de la carte.","Capteurs : carte LED (capteur 2) et sa nappe."],
 "HDMI":["Port HDMI : broches et soudures.","Selfs entre encodeur et port, mode diode comparé à une carte saine.","Alimentation 1,8 V de l'encodeur.","SDA / SCL de l'encodeur en mode diode : 0 V dans les deux sens, contrôler les diodes TVS de ce bus (un cas réparé).","Pas d'image sans code : TPS2553 (broche 6 à 0 V en veille), puis fuite de l'encodeur.","Encodeur MN864739 (Fat) / encodeur de la Slim.","Encodeur neuf et toujours pas d'image : reprendre ses soudures broche par broche, puis le port HDMI ; des mesures normales ne suffisent pas à l'innocenter.","EDM-010 : un court sur 0.9V_HDMI (RT9048A) peut venir de l'encodeur lui-même.","Slim avec RTD2175P mort : carte d'adaptation vers MN864739, avec la NOR à adapter (à confirmer)."],
 "Wi-Fi/BT":["Module Wi-Fi et son 3,3 V.","Fusible {F7002}.","Rails bons et module neuf sans effet : continuité des lignes module ↔ southbridge (corrosion, vias).","Pastilles sous le module, et bonne référence de module pour la carte.","Remplacer le module."],
 "TPM":["Alimentation du TPM (1,8 V).","Lignes SCLK 19, CS# 20, MOSI 21, MISO 24.","Un TPM remplacé doit être apparié."],
 "USB-C":["Port USB-C avant.","Bus I2C du contrôleur PD : lever les résistances série pour isoler.","Contrôleur PD, multiplexeur, redriver."],
 "Lecteur":["Vis et nappe du lecteur.","Lecteur et sa carte."],
 "Système":["Lire les codes voisins.","Réinstaller le système en mode sans échec si la carte est saine."],
 "Info":["Faire un essai guidé pour obtenir les codes de la panne actuelle.","Méthode veille puis allumage : effacer, rebrancher sans allumer et relire (codes de veille), puis allumer et relire."]
};
const calibre=x=>LANG==="en"?String(x).replace(",","."):x;
function stepsFor(zone,board){
  const b=BOARDS[board],slim=b&&b.type==="Slim";
  return (ZONE_STEPS[zone]||[]).map(s=>T(s).replace(/\{([^}]+)\}/g,(_,l)=>{
    let fs=l.split(",");
    if(b&&Object.keys(b.f).length)fs=fs.filter(f=>b.f[f]);
    else if(slim)fs=fs.filter(f=>f!=="F7502"); else if(b)fs=fs.filter(f=>f!=="F7004");
    if(!fs.length)fs=l.split(",");
    return fs.map(f=>f+(b&&b.f[f]?` (${calibre(b.f[f])})`:"")).join(", ");
  }));
}
