/* Galaxy UART — base de codes PS5 (southbridge / EMC)
   Rédigée en français par Galaxy Academy à partir de sources publiques
   (psdevwiki, repair.wiki, gbatemp, Badcaps, outils open source) et des cas atelier.
   g : gravité 0 info · 1 faible · 2 moyenne · 3 forte
   k : fiabilité  c = confirmé (plusieurs sources ou cas réels) · p = probable · i = à confirmer
   z : zone · t : titre · v : à contrôler · cas : cas réels · n : note                */
const DB_VERSION = "4.3.1 · 2026-12-30";

const ZONES = {
  "Info":"#64748b","Alim":"#f59e0b","VRM":"#f97316","Thermique":"#ef4444","Mémoire":"#a855f7",
  "APU":"#ec4899","SSD":"#3b82f6","TPM":"#14b8a6","HDMI":"#22c55e","Wi-Fi/BT":"#06b6d4",
  "NOR":"#eab308","Southbridge":"#8b5cf6","USB-C":"#84cc16","Lecteur":"#78716c","Système":"#94a3b8"
};

const CODES = {
"FFFFFFFF":{t:"Emplacement vide : fin du journal",z:"Info",g:0,k:"c",v:["Aucune erreur à cet emplacement. La lecture s'arrête ici."]},
"80000001":{t:"Capteur thermique inaccessible, ou erreur d'initialisation de l'APU",z:"Thermique",g:3,k:"c",v:["Métal liquide : fuite, manque, mauvais étalement.","Capteur et son bus I2C.","Contact du dissipateur et serrage.","EDM-03x : vérifier que la plaque du dissipateur n'est pas décollée de son cadre."]},
"80000004":{t:"Défaut d'alimentation AC/DC",z:"Alim",g:2,k:"c",v:["Bloc d'alimentation.","Entrée 12 V sur la carte et sa nappe."]},
"80000005":{t:"Défaut d'alimentation du CPU du SoC",z:"VRM",g:3,k:"c",v:["Étages VCORE côté CPU.","Contrôleur XDPE14286A."]},
"80000006":{t:"Défaut d'alimentation de la partie graphique du SoC",z:"VRM",g:3,k:"c",v:["Étages VCORE côté GPU.","Contrôleur XDPE14286A."]},
"80000007":{t:"Température du SoC anormalement haute",z:"Thermique",g:3,k:"c",v:["Métal liquide.","Ventilateur et son connecteur.","Capteur thermique."]},
"80000008":{t:"Délai dépassé sur l'avis d'arrêt du lecteur",z:"Lecteur",g:1,k:"p",v:["Lecteur Blu-ray et sa nappe.","Peut venir de l'APU s'il est accompagné d'autres codes."]},
"80000009":{t:"Coupure secteur imprévue ou arrêt raté",z:"Alim",g:1,k:"c",v:["Souvent une conséquence : la console a été débranchée ou a coupé brutalement.","Lire les codes voisins, c'est eux qui donnent la cause."],cas:"Apparaît en boucle avec 80810001 sur une EDM-031.",n:"Avec la séquence 2074 et un départ tout seul au branchement : contrôler l'encodeur HDMI (à confirmer). Vu sur une EDM-044 (RTD2175P) : l'encodeur chauffe dès le branchement (non résolu)."},
"8000000A":{t:"VRM en surchauffe (fatal)",z:"VRM",g:3,k:"c",v:["Étages d'alimentation de l'APU.","Métal liquide et refroidissement du VRM (pads thermiques)."]},
"8000000B":{t:"Arrêt thermique imprévu",z:"Thermique",g:3,k:"c",v:["Refroidissement complet : métal liquide, ventilateur, pads.","Capteurs de température."]},
"8000000C":{t:"Alerte température du SoC",z:"Thermique",g:2,k:"p",v:["Métal liquide et serrage.","Peut aussi trahir un court sur une alimentation qui fait chauffer."]},
"80000024":{t:"Échec d'initialisation MEMIO du SoC",z:"Mémoire",g:2,k:"i",v:["Bus mémoire de l'APU.","GDDR6 et billes de l'APU."]},
"80050000":{t:"VRM du CPU (2 phases) en défaut, cause non précisée",z:"VRM",g:3,k:"c",v:["Étages 2 phases de l'APU et leurs MOSFET.","Contrôleur XDPE14286A.","D'anciennes notes signalent un court 12 V / 5 V près de F7502.","Lever une patte de la self pour isoler la sortie, puis retirer les MOSFET un par un."],cas:"Vu avec 80000009 sur une console qui s'éteint juste après le démarrage. EDM-051 en BLOD 1 s : 5V_MAIN tiré vers la masse par des MOSFET du VRM, remplacés, réparée."},
"80050003":{t:"VRM du CPU en défaut (facteur 0003)",z:"VRM",g:3,k:"i",v:["XDPE14286A et sa broche EN.","Chercher un court sur le 12 V côté MOSFET."],cas:"EDM-031 : après un XDPE changé, les codes passent à 80810001 + C00C0303, puis un MOSFET en court sur le 12 V est trouvé."},
"80060004":{t:"VRM du GPU (6 phases) : une phase en défaut",z:"VRM",g:3,k:"c",v:["Caméra thermique à la mise sous tension : chercher le MOSFET de phase qui chauffe ou celui qui reste froid.","Remplacer ce MOSFET (SIC655A ; NCP252160 60 A utilisé en remplacement).","Si le défaut revient : XDPE14286A, en vérifiant l'absence de pont de soudure sur une puce de remplacement."],cas:"EDM-033 en BLOD 1 s : un MOSFET de phase GFX chauffait seul à la caméra ; remplacé par un NCP252160, la console redémarre."},
"80060080":{t:"VRM du GPU en défaut (facteur 0080)",z:"VRM",g:3,k:"i",v:["XDPE14286A.","À l'oscilloscope, mesurer chaque phase côté MOSFET, avant la self."]},
"80097CE4":{t:"Alimentation de l'APU (signalé, non vérifié)",z:"VRM",g:2,k:"i",v:["Relire le journal pour écarter une lecture corrompue.","Alimentation de l'APU et codes voisins."]},
"80060000":{t:"VRM du GPU (6 phases) en défaut, cause non précisée",z:"VRM",g:3,k:"c",v:["Les 6 MOSFET de phase SOC_VGFX : comparer leur chauffe à la caméra thermique.","Contrôleur XDPE14286A."],cas:"Réparé en remplaçant les 6 MOSFET de phase SOC_VGFX : en jeu, quatre chauffaient vers 80 °C, deux beaucoup moins ; après remplacement, tous restent sous 70 °C."},
"80800000":{t:"Arrêt sur panique du noyau",z:"Système",g:2,k:"p",v:["Logiciel ou matériel : lire les codes qui suivent.","Réinstaller le système en mode sans échec si la carte est saine."],cas:"Cas rapporté : une seule GDDR6 défectueuse, remplacée, réparée (avec CE-108262-9)."},
"80800014":{t:"Arrêt demandé par le système, lié au TPM",z:"TPM",g:3,k:"c",v:["Puce TPM 2.0 et ses lignes.","Alimentation du TPM (1,8 V issu du TLV62090)."],cas:"EDM-044 en BLOD 2 s : southbridge changé et APU rebillé sans effet."},
"8080001A":{t:"TPM 2.0 non natif, après initialisation de l'APU",z:"TPM",g:3,k:"c",v:["Un TPM remplacé doit être apparié à la carte.","Contrôler le bus : broche 19 SCLK, 20 CS#, 21 MOSI, 24 MISO.","Le southbridge est maître, le TPM et le contrôleur SSD esclaves."],cas:"EDM-020 en BLOD 2 s avec de bonnes tensions, et une EDM-044."},
"80800022":{t:"Mauvaise communication APU ↔ GDDR6 (APU initialisé)",z:"Mémoire",g:3,k:"c",v:["GDDR6 : remplacer celles qui ne chauffent pas.","Chercher une fissure du die de l'APU.","Toutes les puces chauffent pareil : appuyer légèrement sur une puce à la fois pendant le démarrage ; celle qui change la durée du BLOD est suspecte.","Après un reflow de la puce suspecte, relire : le code peut devenir 808011xx et donner le banc."],cas:"Carte non précisée : GDDR6 du banc 3 à chauffe différente, remplacée, réparée. EDM-010 (Micron), BLOD 2 s : chauffe normale partout, mais l'appui sur la puce 8 allongeait le BLOD à 4 s ; après son reflow le code est devenu 80801180, puce remplacée, réparée."},
"80800023":{t:"Mémoire GDDR6",z:"Mémoire",g:3,k:"c",v:["Coins des puces GDDR6 : fissures.","Caméra thermique : une GDDR6 qui ne chauffe pas.","Rails d'alimentation de la mémoire."],cas:"EDM-030 en BLOD 2 s : deux GDDR6 fissurées au même coin, bancs 3 et 7 (Samsung K4ZAF325BC-SC14). Remplacées, la console repart."},
"80800024":{t:"Arrêt fatal demandé par le système",z:"Système",g:2,k:"c",v:["Lire les codes qui l'accompagnent.","Billes de l'APU, fissure du die."]},
"80801F12":{t:"Défaut matériel GDDR6 (puce non précisée)",z:"Mémoire",g:3,k:"c",v:["Bancs de GDDR6, en commençant par 1 et 2.","Reflow léger avec flux fin avant de remplacer.","Reballing de l'APU si les GDDR6 sont bonnes.","Rail 1,8 V de la mémoire à la masse : 16-17 Ω sur une EDM-033 en panne, plus de 2 kΩ sur une autre qui marche, mais avec un régulateur différent (non résolu). Comparer avec une carte identique."],cas:"Après un changement de southbridge : RAM 2 et 5 remplacées, console réparée. Autre cas : BLOD 1 s, réglé par un simple reflow au flux fin des RAM 1 et 2. EDM-030 : huit GDDR6 rebillées sans effet, APU rebillé, réparée."},
"80801002":{t:"Code vu sur PS5 Pro, signification inconnue",z:"Mémoire",g:2,k:"i",v:["Lire les codes voisins (80810001, 80800022).","Rails de la mémoire et southbridge."],cas:"PS5 Pro qui s'éteint en 1 à 2 s, bloc d'alimentation testé bon (non résolu)."},
"80801580":{t:"APU (à confirmer)",z:"APU",g:2,k:"i",v:["Billes de l'APU : reballing."]},
"80801680":{t:"Mauvais contact APU / GDDR6 (signalé, non vérifié)",z:"Mémoire",g:2,k:"i",v:["Billes des GDDR6 et de l'APU."]},
"80801028":{t:"SSD ou mémoire (à confirmer)",z:"Mémoire",g:2,k:"i",v:["Un cas rapporté : pilote de MOSFET et RAM en cause."]},
"80802001":{t:"Données entre contrôleur SSD et APU",z:"SSD",g:3,k:"p",v:["Billes du contrôleur SSD.","Pistes et condensateurs entre SSD et APU."]},
"80802081":{t:"Ligne de données entre contrôleur SSD et APU",z:"SSD",g:3,k:"c",v:["Billes du contrôleur SSD.","Condensateurs au dos du contrôleur SSD.","Pistes entre SSD et APU."]},
"80810001":{t:"Erreur de séquence d'alimentation (très général)",z:"Alim",g:3,k:"c",v:["Ce n'est pas « le bloc d'alim » : c'est un rail qui ne monte pas.","Chercher un court sur 1,8 V SOC_V18_S5, 0,75 V près de L711, 0,85 V SOC_VMEMP, 1,0 V SOC_VSOC.","1,8 V SOC_VDDA (alimente l'APU, les GDDR6 et le XDPE).","Fusibles F7003, F7004 et F7502.","MOSFET et contrôleur XDPE.","Affiner avec les codes qui l'accompagnent."],cas:"EDM-010 : court qui disparaît une fois le contrôleur SSD retiré. Avec 80C00136 : court sur le 3,3 V du Wi-Fi (F7002), ou ligne coupée par la corrosion entre le module Wi-Fi et le southbridge (EDM-010, pontée, réparée). EDM-031 en BLOD 2 s, 325 mA puis 9 mA : un seul MOSFET du rail de l'APU en court, trouvé par injection de tension. EDM-044 : effacé par le remplacement du southbridge. EDM-030 avec deux C0020303 : régulateur 0,75 V au dos de l'APU (marqué « 504X » = MM3504A00RRE, ou « RJ= » = RT9048A) remplacé, réparée."},
"80810002":{t:"Séquence d'alimentation : accès NVS",z:"NOR",g:2,k:"c",v:["NOR et son bus.","Southbridge."]},
"80810012":{t:"Séquence d'alimentation : accès NVS",z:"NOR",g:2,k:"p",v:["NOR et son bus SPI."]},
"80810013":{t:"Séquence d'alimentation : initialisation de la DRAM",z:"Mémoire",g:3,k:"c",v:["Rails de la mémoire.","GDDR6."]},
"80810014":{t:"Séquence d'alimentation : échec du link up",z:"SSD",g:3,k:"c",v:["Liaisons entre southbridge, contrôleur SSD et APU."]},
"8081001A":{t:"Défaut d'alimentation général (à confirmer)",z:"Alim",g:2,k:"i",v:["Même démarche que 80810001."],cas:"EDM-010 en BLOD 1 s, environ 4 A pendant 1 s, séquence 217F : fusibles et rails bons, southbridge soupçonné (non résolu). EDM-052 en BLOD 2 s, 118 mA puis 25 mA, même séquence 217F : southbridge soupçonné (non résolu)."},
"80830000":{t:"Blocage après chargement du SAM_IPL (flux de synchronisation du SoC)",z:"Mémoire",g:3,k:"c",v:["GDDR6 et leurs billes.","Reballing de l'APU si rien d'autre ne ressort."]},
"80830001":{t:"Flux de synchronisation du SoC",z:"APU",g:3,k:"p",v:["APU et GDDR6."]},
"80830018":{t:"Groupe d'alimentation 2 : défaut (à confirmer)",z:"Alim",g:2,k:"i",v:["Lire les codes voisins, surtout 808B00FF et 80800000.","Coupure en jeu : alimentation de l'APU et contrôleur SSD."],cas:"EDM-033 qui coupe en jeu, avec 808B00FF et 80800000 : le test d'accès SSD fait couper la console (non résolu)."},
"80830019":{t:"Groupe d'alimentation 2 : échec d'initialisation (à confirmer)",z:"Alim",g:2,k:"i",v:["Lire les codes voisins : B0088108 oriente vers le XDPE.","Coupure en charge : VRM de l'APU."],cas:"EDM-052 qui coupe en jeu PS5 : B0088108, puis 808B0000, puis ce code (non résolu)."},
"80830061":{t:"Flux de synchronisation du SoC (Slim)",z:"SSD",g:3,k:"i",v:["Code vu sur EDM-040 / 044 après d'autres erreurs SSD ou alimentation.","Changer le contrôleur SSD, le RT5127 ou le XDPE n'a pas suffi dans les cas connus : rester prudent."]},
"808300F0":{t:"Erreur du chargeur sécurisé",z:"SSD",g:2,k:"c",v:["Contrôleur SSD et sa NAND.","Souvent avec 808B00FF."]},
"808300F1":{t:"Chargeur sécurisé : erreur possible (à confirmer)",z:"SSD",g:2,k:"i",v:["Même démarche que 808300F0.","Southbridge, APU et contrôleur SSD cités."]},
"80840000":{t:"Lien PCIe tombé",z:"SSD",g:2,k:"p",v:["Liaison PCIe APU ↔ contrôleur SSD."]},
"80850000":{t:"VRM du CPU, 2 phases",z:"VRM",g:3,k:"p",v:["Étages 2 phases côté CPU."]},
"80860000":{t:"VRM du GPU, 6 phases",z:"VRM",g:3,k:"p",v:["Étages 6 phases côté GPU."]},
"80870001":{t:"Contrôleur SSD : protection de la RAM",z:"SSD",g:3,k:"c",v:["Contrôleur SSD.","Alimentation du contrôleur."]},
"80870002":{t:"Contrôleur SSD : erreur de parité RAM",z:"SSD",g:3,k:"c",v:["DDR4 du contrôleur SSD et ses rails."]},
"80870003":{t:"Contrôleur SSD : démarrage impossible (révision illisible)",z:"SSD",g:3,k:"c",n:"Souvent sans bip ni lumière quand F7001 est ouvert.",v:["Contrôleur SSD lui-même.","Court autour du PMIC du SSD (DA9081).","Fusible F7001 / F7502.","Condensateur 1 µF de la broche 1 du régulateur 0,75 V RT9048A (marqué RJ=).","Peut apparaître sur une console qui marche par ailleurs."],cas:"Console qui marchait sauf les jeux dématérialisés (CE-105628-2). Ailleurs : carte morte avec un bip, F7001 et condensateurs en court. EDM-033 avec 80910A02 : DDR4 en court, southbridge qui ne donnait plus le signal EN et DA9081 en panne sur une sortie, réparée."},
"80870004":{t:"Contrôleur SSD : démarrage impossible, pas d'info d'erreur",z:"SSD",g:3,k:"c",v:["Contrôleur SSD et son chargeur sécurisé.","Code écran associé : CE-105629-3."]},
"80870005":{t:"Contrôleur SSD : passage en mode SPI impossible",z:"SSD",g:3,k:"c",v:["Contrôleur SSD et son bus SPI."]},
"80871001":{t:"DDR4 du SSD : défaut d'alimentation ou court",z:"SSD",g:3,k:"c",v:["Sortie 1,2 V du DA9081, côté APU.","F7502 sur les Fat, F7004 sur les Slim.","Court sur le rail DDR4."],cas:"EDM-033 : un bip, aucune lumière, ce code seul. Tensions du PMIC comparées à une carte donneuse."},
"80871054":{t:"Entrées-sorties entre contrôleur SSD et NAND",z:"SSD",g:3,k:"c",v:["Billes des NAND.","Rails du PMIC du SSD."]},
"80871055":{t:"Entrées-sorties entre contrôleur SSD et NAND",z:"SSD",g:3,k:"c",v:["Reflow du contrôleur SSD, puis réinstallation du logiciel (un cas réparé, carte non précisée).","Billes sous les NAND : reflow ou reballing.","Rails du PMIC du SSD.","Réseaux de résistances et filtrage sur les lignes NAND."],cas:"EDM-040 à 170 mA puis figée : changer le contrôleur SSD n'a rien fait, donc NAND ou liaisons. Carte non précisée : reflow du contrôleur SSD, puis réinstallation du logiciel, réparée. EDM-030 avec le même code : contrôleur SSD changé deux fois, une puce mémoire changée et toutes les NAND refusionnées, sans effet (non résolu)."},
"80871060":{t:"Contrôleur SSD : échec d'entraînement (Slim)",z:"SSD",g:3,k:"i",v:["Vérifier les rails du DA9081 / RT5127 et la DDR4.","Si les rails sont bons et que le contrôleur SSD chauffe en quelques secondes : contrôleur SSD (CXD90070GG) probablement mort."]},
"80871062":{t:"Ligne de données contrôleur SSD ↔ southbridge",z:"SSD",g:3,k:"c",v:["Pistes entre contrôleur SSD et southbridge.","Billes des deux puces."],n:"Vu sur EDM-010 avec un bip, sans lumière, fusibles bons (non résolu)."},
"808710FF":{t:"Lignes de données du TPM (MISO / MOSI)",z:"TPM",g:3,k:"p",v:["Pistes MISO et MOSI du TPM."]},
"80891001":{t:"Contrôleur SSD ou DDR4 : alimentation ou court",z:"SSD",g:3,k:"c",v:["PMIC DA9081 et ses sorties.","Court sur DDR4.","Avec 8089403A et des rails bons : chercher une résistance fissurée près du contrôleur SSD avant de changer des puces."]},
"80892003":{t:"Contrôleur SSD ou DDR4 : alimentation ou court",z:"SSD",g:3,k:"c",v:["PMIC DA9081 et ses sorties.","Avec 8089403A et des rails bons : chercher une résistance fissurée près du contrôleur SSD avant de changer des puces."]},
"80894003":{t:"Démarrage EFC : 2,5 V absent sur le DA9081",z:"SSD",g:3,k:"c",v:["Sortie 2,5 V du DA9081."]},
"8089400F":{t:"Contrôleur SSD ou DDR4 : alimentation ou court",z:"SSD",g:3,k:"c",v:["PMIC DA9081."]},
"808940AE":{t:"NOR modifiée ou incohérente",z:"NOR",g:2,k:"p",v:["Relire la NOR, comparer à un dump d'origine."]},
"808B0000":{t:"Chien de garde du contrôleur SSD",z:"SSD",g:3,k:"p",v:["Court au RT5127 / RT5126, parfois venant du contrôleur SSD lui-même."],cas:"Un bip, aucun fusible grillé : court interne au contrôleur SSD."},
"808B0014":{t:"Chien de garde du contrôleur SSD",z:"SSD",g:2,k:"p",v:["Contrôleur SSD et son alimentation."]},
"808B0027":{t:"Court sur la ligne 5 V (F7002)",z:"Alim",g:3,k:"c",v:["F7002 et tout ce qui est en aval.","Condensateurs de la branche 5 V.","Aucun court et code seulement pendant une réinstallation : mesurer le 3,3 V et le 5 V à ce moment-là (à confirmer).","Avec 80C00136, tensions de F7002 bonnes et aucun condensateur en court sous le module : penser au module Wi-Fi lui-même (un cas réparé en le remplaçant)."],n:"Un bip, aucune LED.",cas:"EDM-020 avec 80810001 et 80C00136 : tensions présentes sur F7002, aucun condensateur en court sous le module ; module Wi-Fi remplacé, réparée."},
"808B0098":{t:"DDR4 du SSD : communication",z:"SSD",g:3,k:"c",v:["DDR4 du contrôleur SSD."]},
"808B00FF":{t:"Chien de garde du contrôleur SSD (coupures en jeu)",z:"SSD",g:2,k:"c",v:["Contrôleur SSD et son alimentation.","Alimentation de l'APU qui faiblit en charge.","XDPE14286A (un cas réglé en le remplaçant)."],cas:"Coupe en jeu PS5 mais tient en jeu PS4 : l'alimentation de l'APU faiblit. Le XDPE seul n'a pas suffi ; carte voilée à redresser avant reballing."},
"808C2092":{t:"USB-C : lignes I2C de l'APU",z:"USB-C",g:2,k:"p",v:["Lignes I2C de l'APU.","Fissure du die."]},
"80871064":{t:"Contrôleur SSD : réponse de commande en erreur",z:"SSD",g:3,k:"p",v:["Contrôleur SSD CXD90062GG."],cas:"Signalé réglé par le remplacement du contrôleur SSD."},
"808C4F90":{t:"USB-C : défaut d'alimentation PWM / bus I2C",z:"USB-C",g:2,k:"p",v:["Contrôleur PD USB-C, multiplexeur et leur bus I2C.","Vérifier les rails locaux 3,3 V, EN et RESET autour de l'USB-C.","Isoler le bus en levant les résistances série I2C plutôt que dessouder les puces."],cas:"PS5 Pro (VSM-010) en BLOD avec 808C4F90, 808C3790 et C0020303 : le bus I2C de l'USB-C perturbait l'APU au démarrage. C0020303 n'était qu'une conséquence."},
"808C3090":{t:"USB-C : défaut d'alimentation PWM",z:"USB-C",g:2,k:"p",v:["Contrôleur PD USB-C et son alimentation."]},
"808C3790":{t:"USB-C : défaut d'alimentation PWM",z:"USB-C",g:2,k:"p",v:["Contrôleur PD USB-C."]},
"808C3F90":{t:"USB-C : défaut d'alimentation PWM",z:"USB-C",g:2,k:"p",v:["Contrôleur PD USB-C."]},
"808D0000":{t:"Arrêt thermique : SoC principal",z:"Thermique",g:3,k:"c",v:["Métal liquide, serrage, ventilateur.","Souvent BLOD de 3 s ou flash blanc rapide."]},
"808D0001":{t:"Arrêt thermique : capteur local 1",z:"Thermique",g:2,k:"c",v:["Zone du capteur 1 et refroidissement."]},
"808D0002":{t:"Arrêt thermique : capteur local 2 (carte LED)",z:"Thermique",g:2,k:"c",n:"Trois bips, lumière blanche, extinction immédiate.",v:["Nappe et carte fille des LED : à reprendre ou remplacer."]},
"808D0003":{t:"Arrêt thermique : capteur local 3",z:"Thermique",g:2,k:"c",v:["Zone du capteur 3 et refroidissement."]},
"808E0000":{t:"Communication EAP : fermeture (souvent logiciel)",z:"SSD",g:1,k:"c",v:["Logiciel le plus souvent."]},
"808E0001":{t:"Communication EAP : ouverture (souvent logiciel)",z:"SSD",g:1,k:"c",v:["Logiciel le plus souvent."]},
"808E0002":{t:"Communication EAP : drapeau d'écriture hôte",z:"SSD",g:2,k:"c",v:["Contrôleur SSD ou logiciel."]},
"808E0003":{t:"Communication EAP : drapeau de lecture EMC",z:"SSD",g:2,k:"c",v:["Contrôleur SSD ou logiciel."]},
"808E0004":{t:"Communication EAP : erreur d'écriture",z:"SSD",g:2,k:"c",v:["Contrôleur SSD ou logiciel."]},
"808E0005":{t:"Communication EAP : attente SIG1",z:"TPM",g:2,k:"p",v:["Matériel ou logiciel. Cité aussi côté TPM."]},
"808E0006":{t:"Communication EAP : reset demandé par l'hôte",z:"SSD",g:1,k:"c",v:["Suit d'autres erreurs 808E0002 à 0005 : lire celles-là."]},
"808E0007":{t:"Communication EAP : checksum, données SPM fausses",z:"SSD",g:2,k:"c",v:["Données du contrôleur SSD."]},
"808F0001":{t:"Communication SMCU : délai dépassé",z:"TPM",g:2,k:"p",v:["Liaison contrôleur SSD ↔ EMC.","TPM et son alimentation."]},
"808F0002":{t:"Communication SMCU : reset (TPM ou alimentation)",z:"TPM",g:3,k:"c",v:["Puce TPM 2.0.","Alimentation du TPM."]},
"808F0003":{t:"Communication SMCU : erreur TIS (TPM ou alimentation)",z:"TPM",g:3,k:"c",v:["Puce TPM 2.0.","Alimentation du TPM."]},
"808F00FF":{t:"Communication SMCU : non définie",z:"TPM",g:2,k:"p",v:["Liaison SSD ↔ EMC."]},
"80910002":{t:"PMIC du SSD : rail 1,8 V / 2 V",z:"SSD",g:3,k:"c",v:["Sortie correspondante du DA9081 (1,8 V ou 2 V selon les sources).","F7001."],cas:"Reproduit en court-circuitant volontairement ce rail, avec 80870003. EDM-030 : condensateur en court et F7001 ouvert."},
"80910200":{t:"PMIC du SSD : rail 1,2 V côté APU",z:"SSD",g:3,k:"c",v:["Sortie 1,2 V du DA9081."],cas:"Reproduit en test, avec 80871001."},
"80910800":{t:"PMIC du SSD : rail 1.2V_FC_VDDQFIO",z:"SSD",g:3,k:"c",v:["Rail 1.2V_FC_VDDQFIO du contrôleur SSD."]},
"80912000":{t:"PMIC du SSD : rail 2,5 V",z:"SSD",g:3,k:"c",v:["Sortie 2,5 V du DA9081."]},
"80918000":{t:"PMIC du SSD : rail 0,8 V",z:"SSD",g:3,k:"c",v:["Sortie 0,8 V du DA9081."],cas:"Reproduit en test, avec 80870003."},
"8091C000":{t:"PMIC du SSD : erreur générale",z:"SSD",g:3,k:"c",v:["DA9081 et toutes ses sorties."]},
"80C00100":{t:"Gestionnaire thermique du southbridge",z:"Thermique",g:2,k:"p",v:["Capteurs et refroidissement."]},
"80C00114":{t:"Chien de garde du SoC (ligne SSD / APU)",z:"Alim",g:3,k:"p",v:["Défaut d'alimentation général, côté SSD ou APU."]},
"80C00115":{t:"Chien de garde de l'EAP",z:"SSD",g:2,k:"p",v:["Contrôleur SSD."]},
"80C00129":{t:"Southbridge : pré/post",z:"Southbridge",g:1,k:"i",v:["Lire les autres codes."]},
"80C0012C":{t:"Lecteur Blu-ray détaché",z:"Lecteur",g:1,k:"c",v:["Nappe et connecteur du lecteur.","Normal si la console tourne volontairement sans lecteur."]},
"80C0012D":{t:"Chien de garde de l'EMC (southbridge)",z:"Southbridge",g:2,k:"c",v:["Southbridge et son alimentation."]},
"80C0012E":{t:"ADC : bouton (pas de réponse à temps)",z:"Southbridge",g:1,k:"c",v:["Carte des boutons et sa nappe."]},
"80C0012F":{t:"ADC : lecteur Blu-ray",z:"Lecteur",g:1,k:"c",v:["Lecteur et sa nappe."]},
"80C00130":{t:"ADC : détection secteur",z:"Alim",g:2,k:"c",v:["Détection AC du bloc d'alim et ses lignes."]},
"80C00131":{t:"Surintensité USB (Type-A)",z:"USB-C",g:2,k:"c",v:["Ports USB-A : court, broche tordue, câble ou manette défectueux.","Limiteur de courant TPS2553D (marqué 15JL)."]},
"80C00132":{t:"Accès aux paramètres du ventilateur impossible",z:"NOR",g:2,k:"c",v:["Paramètres de ventilation en NVS : NOR."]},
"80C00133":{t:"Bluetooth : en-tête de firmware invalide",z:"Wi-Fi/BT",g:1,k:"c",v:["Module Wi-Fi / BT."]},
"80C00134":{t:"Bluetooth : erreur de commande pendant le chargement du firmware",z:"Wi-Fi/BT",g:2,k:"c",v:["Module Wi-Fi / BT et son 3,3 V.","Cité aussi avec des erreurs de bancs SSD."]},
"80C00135":{t:"Bluetooth : allocation mémoire (logiciel)",z:"Wi-Fi/BT",g:1,k:"c",v:["Logiciel le plus souvent."]},
"80C00136":{t:"Bluetooth / Wi-Fi : module non trouvé",z:"Wi-Fi/BT",g:2,k:"c",v:["Module Wi-Fi (MediaTek) et son 3,3 V.","F7002.","Rails bons et module changé sans effet : contrôler la continuité des lignes entre le module et le southbridge (corrosion, vias).","Apparaît aussi quand le module est retiré.","3,3 V présent et lignes bonnes : remplacer le module Wi-Fi par la même référence."],cas:"Accompagne 80810001 quand le 3,3 V du Wi-Fi est en court. EDM-010 avec 80810001, séquence 217C, 270 mA pendant 20 s puis 2 mA : ligne coupée par la corrosion, pontée, réparée. EDM-051 avec 80810001, un bip : module J20H104 V1.5 mort, remplacé par un V1.0, réparée. EDM-020 avec 80810001 et 808B0027, tensions de F7002 bonnes : module Wi-Fi remplacé, réparée."},
"80C00137":{t:"Bluetooth : erreur diverse",z:"Wi-Fi/BT",g:1,k:"c",v:["Module Wi-Fi / BT."]},
"80C00138":{t:"Contrôleur SSD : interruption matérielle",z:"SSD",g:2,k:"c",v:["Contrôleur SSD et sa ligne d'interruption."]},
"80C00139":{t:"Lecteur Blu-ray : éjection en retard",z:"Lecteur",g:1,k:"c",v:["Mécanique du lecteur."]},
"80C0013B":{t:"Firmware HDMI",z:"HDMI",g:2,k:"p",v:["Encodeur HDMI et son firmware."]},
"80C00140":{t:"Arrêt forcé par appui long sur le bouton (10 s)",z:"Info",g:0,k:"c",v:["Enregistré quand on éteint en maintenant le bouton.","Ce n'est une panne que si personne n'a forcé l'arrêt : alors la console était figée (APU, GDDR6)."],n:"Certains logiciels l'affichent comme « APU figé, remplacer GDDR6 ». Vérifier avec le client s'il a forcé l'arrêt avant de conclure."},
"80C00141":{t:"Journal système du southbridge",z:"Southbridge",g:1,k:"i",v:["Lire les autres codes."]},
"80C00143":{t:"Lecteur Blu-ray absent",z:"Lecteur",g:1,k:"p",v:["Lecteur et nappe."]},
"80C00144":{t:"SoC principal (GPIO)",z:"APU",g:2,k:"i",v:["APU."]},
"80D00402":{t:"Erreur de bancs SSD",z:"SSD",g:3,k:"c",v:["NAND et contrôleur SSD."]},
"80D004FD":{t:"Bluetooth du module Wi-Fi : échec du chargement du firmware",z:"Wi-Fi/BT",g:2,k:"p",v:["Pastilles et pistes sous le module Wi-Fi.","Vérifier le bon module selon la carte : deux convertisseurs DC-DC câblés = J20H100 / AW-XM501."],cas:"EDM-040 : pastille arrachée sous le module, piste refaite, console réparée."},
"80D0FFFD":{t:"Bluetooth du module Wi-Fi : erreur",z:"Wi-Fi/BT",g:2,k:"p",v:["Même démarche que 80D004FD."]},
"86000005":{t:"NOR corrompue",z:"NOR",g:3,k:"c",v:["Relire la NOR au CH341A, régénérer ou reprogrammer.","Reporter les identifiants de la console (série, MAC, Wi-Fi)."]},
"86000006":{t:"NOR corrompue",z:"NOR",g:3,k:"c",v:["Même démarche que 86000005."]},
"B0012404":{t:"Port HDMI endommagé (signalé)",z:"HDMI",g:2,k:"i",v:["Port HDMI : broches, soudures."]},
"B0082108":{t:"Bus Sonics : puce ou données (peut-être Wi-Fi)",z:"Wi-Fi/BT",g:2,k:"i",v:["Module Wi-Fi.","Lire les autres codes."]},
"B0088108":{t:"Erreur du bus du contrôleur VRM (XDPE)",z:"VRM",g:2,k:"p",v:["XDPE14286A : soudure, alimentation, puis la puce elle-même.","Souvent accompagné de 808B00FF.","XDPE changé sans effet : alimentation puis billes de l'APU."],cas:"XDPE défectueux : après remplacement, la console repart. Contre-exemple : EDM-010 qui coupe en jeu, XDPE remplacé, même panne (non résolu)."},
"C0020103":{t:"L'APU ne répond pas (I2C SB-TSI), 1re tentative",z:"APU",g:2,k:"c",v:["Voir C0020303."]},
"C0020203":{t:"L'APU ne répond pas (I2C SB-TSI), 2e tentative",z:"APU",g:2,k:"c",v:["Voir C0020303."]},
"C0020303":{t:"L'APU ne répond pas (I2C SB-TSI), 3e tentative : abandon",z:"APU",g:3,k:"c",v:["Fusibles F3501, F3502 et F7501.","Bus I2C SB-TSI entre southbridge et APU.","Régulateur 0,75 V au dos de l'APU (MM3504A00RRE « 504X » ou RT9048A « RJ= »).","Court sur 1.8V_SOC_VDDA (APU, GDDR6, XDPE) : injection basse tension + caméra thermique.","Alimentation de l'APU, billes, fissure du die.","Seulement deux ou trois lignes juste à l'extinction (séquence 217B) : elles peuvent venir du débranchement. Effacer, laisser la panne se produire, relire avant de débrancher."],cas:"EDM-031 en boucle avec 80810001, BLOD 2 s : APU intact, XDPE changé sans effet (non résolu). EDM-030 avec 80810001 : petit condensateur en court près d'une GDDR6 sur 1.8V_SOC_VDDA, remplacé, réparée. EDM-010 figée sur écran noir : trois C0020303 en séquence 217B, sans doute écrits au débranchement et non par la panne (non résolu)."},
"C0028000":{t:"Accès à l'APU impossible (I2C SB-TSI), variante rare",z:"APU",g:3,k:"i",v:["Même démarche que C0020303."],cas:"EDM-044 et EDM-031, avec 80810001 et 80000009 (non résolus)."},
"C00C0002":{t:"Le contrôleur VRM (XDPE14286A) ne répond pas",z:"VRM",g:3,k:"c",v:["Résistance à la masse de la broche 55 (3,3V_VRM) du XDPE.","MOSFET 6414A côté A, sous l'inscription Sony Interactive Entertainment Inc.","VCORE absent et rail très bas à la masse : penser à l'APU."],cas:"BLOD 1 s : 6414A bons, VCORE à 0,3 Ω de la masse, APU mort. Vu aussi sur EDM-041 avec 80810001. EDM-010, trois bips au branchement et aucune lumière, avec 80810001 : journal effacé, la console est repartie (lumière blanche, plus de bip ni de code) ; cause non trouvée (un cas)."},
"C00C0203":{t:"Accès au contrôleur VRM, 2e tentative",z:"VRM",g:3,k:"c",v:["Même chemin que C00C0002."]},
"C00C0303":{t:"Accès au contrôleur VRM, 3e tentative",z:"VRM",g:3,k:"c",v:["Même chemin que C00C0002.","XDPE changé sans effet : contrôler SDA et SCL entre le XDPE et l'APU ; un bus bloqué côté APU empêche le XDPE de répondre (à confirmer)."]},
"C0160203":{t:"PMIC du SSD inaccessible, 2e tentative",z:"SSD",g:3,k:"c",n:"Retirer F7502 reproduit 80810001 + C0160203 + C0160303 (test Console Service Tool).",v:["F7502 sur les Fat, F7004 sur les Slim.","RT5127 et sa broche EN (34).","Reprendre la soudure avant de changer la puce.","Signal EN du DA9081 absent : il vient du southbridge."],cas:"EDM-020 à 23 mA : F7502 bon, reprise de soudure du RT5127, la carte repart."},
"C0160303":{t:"PMIC du SSD inaccessible, 3e tentative",z:"SSD",g:3,k:"c",v:["Même chemin que C0160203."]},
"C0810002":{t:"Encodeur HDMI inaccessible, ou défaut d'alimentation",z:"HDMI",g:2,k:"c",v:["Sur les Slim : vérifier d'abord la NOR (trois bips).","Ligne 1,8 V de l'encodeur HDMI.","Encodeur HDMI (Realtek, Panasonic ou Nuvoton selon la Slim).","Trois bips et dump jugé bon ailleurs : vérifier les sommes de la zone d'identité."],cas:"EDM-050 / 052 (CFI-2116) : trois bips, journal rempli de ce code ; la reprogrammation de la NOR les a remises en marche. EDM-040 à trois bips (code non précisé) : encodeur changé sans effet, NOR réécrite avec un dump sain et le bon numéro de série de carte, réparée. EDM-052 : dump de donneuse, console repartie mais sans Wi-Fi (identifiants Wi-Fi à reporter)."},
"C0810303":{t:"Encodeur HDMI : lignes de données ou alimentation",z:"HDMI",g:3,k:"c",v:["Encodeur HDMI MN864739 et ses lignes.","Alimentation 1,8 V de l'encodeur.","Diodes TVS sur SDA / SCL de l'encodeur : en court, elles se mesurent à 0 V dans les deux sens.","1,8 V et 0,9 V HDMI qui montent puis tombent : le southbridge peut couper leurs EN quand l'encodeur est en erreur. N'accuse pas tout de suite le régulateur.","Encodeur neuf sans effet : reprendre ses soudures, puis le port HDMI."],cas:"EDM-031 avec 80810001 : encodeur changé, deux diodes TVS du bus I2C en court remplacées, port HDMI refait ; l'image est revenue, et le dernier défaut était une mauvaise soudure sur une broche de données de l'encodeur."},
"C0900002":{t:"Contrôleur PD USB-C inaccessible (cité aussi côté HDMI)",z:"USB-C",g:2,k:"p",v:["Contrôleur PD USB-C et son bus I2C.","Une source cite un court autour de l'encodeur HDMI MN864739."]},
"C0920002":{t:"Redriver USB-C inaccessible",z:"USB-C",g:2,k:"p",v:["Redriver USB-C et son bus."]},
"8089403A":{t:"Démarrage du contrôleur SSD impossible (EFC)",z:"SSD",g:3,k:"p",v:["Sorties du PMIC du SSD, puis DDR4.","Rails bons : contrôler une par une, au microscope et à l'ohmmètre, les petites résistances autour du contrôleur SSD.","Vérifier l'activation du 0,75V_SOC_VDDP (EN de IC7102) : absente, l'APU ne démarre pas."],cas:"EDM-041, un bip, 110 mA, avec 80892003 et 80891001 : contrôleur SSD, DDR4 et southbridge changés sans effet ; une résistance fissurée était en cause, réparée."},
"8089400B":{t:"Démarrage du contrôleur SSD impossible (EFC), détail inconnu",z:"SSD",g:3,k:"i",v:["Sorties du PMIC du SSD (DA9081 / RT5127), comparées à une carte saine.","Quelques ohms à la masse côté contrôleur SSD peuvent être normaux : ne pas conclure trop vite à un court.","Lire les codes voisins (80891001, 80892003, 80910800)."],cas:"EDM-040, un bip puis rien, 80 mA puis 0, avec 80891001, 80892003 et 80910800 à chaque appui (non résolu)."},
"80802442":{t:"Arrêt demandé par le système, signification inconnue (alimentation DDR / SSD citée)",z:"Système",g:2,k:"i",v:["Des listes publiques citent une alimentation côté DDR ou SSD, sans explication ni cas réparé.","Lire d'abord les codes voisins et la séquence."]},
"8080001F":{t:"Arrêt demandé par le système, signification inconnue (alimentation ou court cité)",z:"Système",g:2,k:"i",v:["Des listes publiques citent une alimentation ou un court, sans explication ni cas réparé.","Lire d'abord les codes voisins et la séquence."]},
"808E0109":{t:"Communication avec l'EAP (contrôleur SSD), signification inconnue",z:"SSD",g:2,k:"i",v:["Des listes publiques citent le TPM, sans explication ni cas réparé.","Contrôleur SSD ou logiciel, puis TPM et son alimentation.","Lire les codes voisins."]},
"808C4E90":{t:"USB-C : signification inconnue (alimentation ou court cité)",z:"USB-C",g:2,k:"i",v:["Même démarche que 808C4F90 : contrôleur PD USB-C et son bus I2C.","Lire les codes voisins."]},
"C0900303":{t:"Contrôleur PD USB-C inaccessible, 3e tentative (cité aussi côté HDMI)",z:"USB-C",g:3,k:"p",v:["Même démarche que C0900002.","Port USB-C avant : broches abîmées, ligne 5 V.","Pas d'image non plus : encodeur HDMI et son bus I2C."]},
"E0000001":{t:"Southbridge : lecture du journal impossible",z:"Southbridge",g:0,k:"c",v:["Attendre et relire. Ce n'est pas une panne de la console.","Si le code revient à chaque lecture : vérifier la NOR et son bus (hypothèse, à confirmer)."]}
};
["E0000002","E0000003","E0000004","E0000005","E0000006"].forEach(c=>CODES[c]=Object.assign({},CODES["E0000001"]));
["80802471","80802660","80802669"].forEach(c=>CODES[c]=Object.assign({},CODES["80802442"]));
CODES["808E829A"]=Object.assign({},CODES["808E0109"]);

/* Familles : règles appliquées quand le code exact n'est pas connu (ou pour compléter).
   d(code) renvoie un complément décodé à partir des derniers chiffres. */
const BANKS = c => { const m=parseInt(c.slice(6),16), b=[]; for(let i=0;i<8;i++) if(m&(1<<i)) b.push(i+1); return b; };
const FAMILIES = [
 {re:/^808011[0-9A-F]{2}$/,t:c=>{const b=BANKS(c);return b.length?T("GDDR6 en défaut : banc(s) {b}",{b:b.join(", ")}):"GDDR6";},z:"Mémoire",g:3,k:"c",
  v:c=>{const b=BANKS(c);const l=["Le dernier octet se lit bit par bit : chaque bit allumé désigne un banc (01 = banc 1, 02 = banc 2, 04 = banc 3 … 80 = banc 8).","Contrôler le rail et les coins de la puce, puis remplacer celle du banc indiqué.","Même marque et même référence que les GDDR6 déjà en place (Micron ou Samsung, jamais mélangées).","Repérer la puce sur le boardview : la numérotation du banc peut différer de la sérigraphie."];
  if(b.length>=6)l.unshift("Presque tous les bancs à la fois : penser d'abord à l'APU, à son alimentation mémoire (MEMCORE) ou à ses billes, pas aux puces.");return l;},
  n:"Typique : un bip, lumière bleue 1 seconde, extinction."},
 {re:/^808015[0-9A-F]{2}$/,t:c=>{const b=BANKS(c);return T("GDDR6 : calibration / impédance, puce(s) {b}",{b:b.join(", ")});},z:"Mémoire",g:3,k:"p",v:()=>["Billes et soudure des puces indiquées (bit par bit sur le dernier octet).","Résistances de calibration (ZQ) autour de ces puces.","Rail VDDQ de la mémoire.","Puce changée sans effet et résistances ZQ bonnes (120 Ω) : rebillage de l'APU."]},
 {re:/^808016[0-9A-F]{2}$/,t:c=>{const b=BANKS(c);return T("GDDR6 : défaut matériel, puce(s) {b}",{b:b.join(", ")});},z:"Mémoire",g:3,k:"p",v:c=>{const b=BANKS(c);const l=["Remplacer la ou les puces indiquées (même marque que les autres).","Avant : contrôler la soudure et le rail de la puce."];if(b.length>=6)l.unshift("Presque toutes les puces : regarder d'abord l'APU et son alimentation mémoire.");return l;}},
 {re:/^E1[0-9A-F]{6}$/,t:()=>"Erreur interne (rare) — attribuée par certains au contrôleur VRM XDPE",z:"VRM",g:2,k:"i",v:()=>["À confirmer : un réparateur relie les E1xxxxxx au contrôleur XDPE (VRM 2 phases).","Laisser refroidir, nettoyer le flux sous le southbridge, relire."]},
 {re:/^E2[0-9A-F]{6}$/,t:()=>"Erreur interne (rare) — attribuée au XDPE, VRM 6 phases GPU",z:"VRM",g:2,k:"i",v:()=>["À confirmer : relié par des listes publiques au XDPE côté GPU.","Comparer la chauffe des 6 MOSFET de phase."]},
 {re:/^E3[0-9A-F]{6}$/,t:()=>"Erreur interne (rare) — attribuée au rail cœur / VRM",z:"VRM",g:2,k:"i",v:()=>["À confirmer.","Lire les codes E1 / E2 voisins."]},
 {re:/^8005[0-9A-F]{4}$/,t:c=>T("VRM du CPU en défaut (facteur {f})",{f:c.slice(4)}),z:"VRM",g:3,k:"c",v:()=>["Étages 2 phases côté CPU et MOSFET.","Contrôleur XDPE14286A.","Les 4 derniers chiffres donnent le facteur d'erreur remonté par le contrôleur."]},
 {re:/^8006[0-9A-F]{4}$/,t:c=>T("VRM du GPU en défaut (facteur {f})",{f:c.slice(4)}),z:"VRM",g:3,k:"c",v:()=>["Les 6 MOSFET de phase SOC_VGFX : comparer leur chauffe.","Contrôleur XDPE14286A.","Les 4 derniers chiffres donnent le facteur d'erreur."]},
 {re:/^808022[0-9A-F]{2}$/,t:()=>"Coupure demandée par le système en cours d'utilisation (famille 808022)",z:"Système",g:2,k:"i",v:()=>["Un cas réparé par le rebillage des huit GDDR6 (80802205).","Lire la séquence (2013 = erreur du bus PG2) et la température de l'APU dans la ligne.","APU à température normale : ce n'est pas une surchauffe.","Pistes à contrôler : alimentation et chauffe des GDDR6, puis APU."],n:"Vu sur une EDM-010 avec CE-108262-9 et sur une Slim à encodeur Realtek. Le réparateur de l'EDM-010 dit ensuite avoir réparé une console en 80802205 en rebillant toutes les GDDR6."},
 {re:/^8080[0-9A-F]{4}$/,t:()=>"Arrêt fatal demandé par le système",z:"Système",g:2,k:"p",v:()=>["Code souvent lié au TPM, à l'APU ou à la mémoire : lire les codes voisins."]},
 {re:/^8083[0-9A-F]{4}$/,t:()=>"Groupe d'alimentation 2 ou synchronisation du SoC (famille 8083)",z:"Alim",g:2,k:"i",v:()=>["À confirmer : lire les codes voisins.","Alimentation de l'APU, GDDR6, contrôleur SSD."]},
 {re:/^808710[0-9A-F]{2}$/,t:()=>"Contrôleur SSD : réponse de commande en erreur",z:"SSD",g:3,k:"p",v:()=>["Contrôleur SSD, sa DDR4 et le PMIC DA9081."]},
 {re:/^8087[0-9A-F]{4}$/,t:()=>"Contrôleur SSD (famille 8087)",z:"SSD",g:3,k:"p",v:()=>["Contrôleur SSD CXD90062GG et son alimentation."]},
 {re:/^8088[0-9A-F]{4}$/,t:()=>"Contrôleur SSD : démarrage EAP",z:"SSD",g:3,k:"p",v:()=>["Contrôleur SSD et son firmware."]},
 {re:/^8089[0-9A-F]{4}$/,t:()=>"Contrôleur SSD : démarrage EFC (alimentation ou court)",z:"SSD",g:3,k:"p",v:()=>["PMIC DA9081 et ses sorties.","DDR4 du contrôleur SSD."]},
 {re:/^808A[0-9A-F]{4}$/,t:c=>T("Contrôleur SSD trop chaud (valeur {v})",{v:parseInt(c.slice(4),16)}),z:"Thermique",g:2,k:"p",v:()=>["Pad thermique du contrôleur SSD.","Les 4 derniers chiffres donnent la température relevée."]},
 {re:/^808B[0-9A-F]{4}$/,t:()=>"Chien de garde du contrôleur SSD",z:"SSD",g:2,k:"p",v:()=>["Contrôleur SSD et son alimentation.","En jeu : alimentation de l'APU qui faiblit."]},
 {re:/^808C[0-9A-F]{4}$/,t:()=>"Erreur USB Type-C",z:"USB-C",g:2,k:"p",v:()=>["Port USB-C avant, contrôleur PD, redriver."]},
 {re:/^808D[0-9A-F]{4}$/,t:()=>"Arrêt thermique",z:"Thermique",g:3,k:"p",v:()=>["Refroidissement complet."]},
 {re:/^808E[0-9A-F]{4}$/,t:()=>"Communication avec l'EAP (contrôleur SSD)",z:"SSD",g:2,k:"p",v:()=>["Contrôleur SSD ou logiciel."]},
 {re:/^808F[0-9A-F]{4}$/,t:()=>"Communication SMCU (SSD ↔ EMC, TPM)",z:"TPM",g:2,k:"p",v:()=>["TPM et son alimentation.","Liaison SSD ↔ southbridge."]},
 {re:/^8090[0-9A-F]{4}$/,t:()=>"Arrêt fatal avec code additionnel",z:"Système",g:2,k:"p",v:()=>["Lire les codes voisins."]},
 {re:/^8091[0-9A-F]{4}$/,t:c=>{const m=parseInt(c.slice(4),16),r=[];if(m&0x0002)r.push("1,8 V / 2 V");if(m&0x0200)r.push(T("1,2 V côté APU"));if(m&0x0800)r.push("1.2V_FC_VDDQFIO");if(m&0x2000)r.push("2,5 V");if(m&0x8000)r.push("0,8 V");return r.length?T("PMIC du SSD (DA9081) : rail {r}",{r:r.join(" + ")}):T("PMIC du SSD (DA9081)");},z:"SSD",g:3,k:"p",v:()=>["Mesurer chaque sortie du DA9081 à la masse (court) puis en fonctionnement.","Comparer avec une carte donneuse du même modèle."]},
 {re:/^8093[0-9A-F]{4}$/,t:()=>"Erreur inconnue (famille 8093), enregistrée en veille",z:"Système",g:2,k:"i",v:()=>["Signification inconnue : noter la séquence et l'état (FFFF0001 = veille).","Piste non vérifiée : sorties du PMIC du SSD (DA9081), comme pour les 8091xxxx.","Vu avec un blocage en mode sans échec et une réinstallation qui échoue.","Même blocage (CE-120239-7) réparé sur une PS5 Pro par un dump NOR sain avec les identifiants de la console.","Piste : sur une EDM-030, une réinstallation bloquée vers 27 % sans code UART venait d'une GDDR6."],n:"EDM-040 (CFI-2016) : 80930110, 80930130, 80931103, séquence 2179 (non résolu)."},
 {re:/^80C0[0-9A-F]{4}$/,t:()=>"Événement de l'EMC (southbridge)",z:"Southbridge",g:1,k:"p",v:()=>["Lire les codes voisins."]},
 {re:/^80D0[0-9A-F]{4}$/,t:()=>"Bluetooth du module Wi-Fi : erreur USB",z:"Wi-Fi/BT",g:1,k:"c",v:()=>["Module Wi-Fi / BT et son 3,3 V."]},
 {re:/^B0[0-9A-F]{6}$/,t:()=>"Erreur du bus Sonics",z:"Southbridge",g:2,k:"p",v:()=>["Lire les codes voisins."]},
 {re:/^C0[0-9A-F]{6}$/,t:c=>{const dev={"01":"SoC principal (I2C)","02":"SoC principal (I2C SB-TSI)","03":"SoC principal (SB-RMI)","0B":"mémoire flash série (NOR)","0C":"contrôleur VRM","0D":"PMIC du sous-système","10":"contrôleur SSD","11":"potentiomètre","15":"PCIe","16":"PMIC du SSD","81":"encodeur HDMI","90":"contrôleur PD USB-C","91":"multiplexeur USB/DP","92":"redriver USB-C"}[c.slice(2,4)];const dn=dev?T(dev):T("composant {c}",{c:c.slice(2,4)});
   const a=parseInt(c.slice(4,6),16);return a>=1&&a<=3?T("Accès impossible : {d} (tentative {a})",{d:dn,a}):T("Accès impossible : {d}",{d:dn});},
  z:c=>({"01":"APU","02":"APU","03":"APU","0B":"NOR","0C":"VRM","0D":"Alim","10":"SSD","15":"SSD","16":"SSD","81":"HDMI","90":"USB-C","91":"USB-C","92":"USB-C"})[c.slice(2,4)]||"Southbridge",
  g:3,k:"c",v:()=>["Le southbridge n'arrive pas à parler à ce composant : alimentation du composant, bus I2C/SPI, puis le composant lui-même.","Le 5e-6e chiffre donne la tentative : 03 = dernière tentative, abandon."]},
 {re:/^E[0-9A-F]{7}$/,t:()=>"Erreur interne du southbridge (rare)",z:"Southbridge",g:1,k:"i",v:()=>["Laisser refroidir la carte, nettoyer le flux sous le southbridge, relire."]},
 {re:/^0[0-9A-F]{7}$/,t:()=>"Code hors format : probablement une lecture corrompue",z:"Info",g:0,k:"i",v:()=>["Relire. Si le code revient à l'identique, le noter et le partager."]}
];

/* États du champ PowState (16 bits bas) */
const SYS_STATE = {0:"Secteur absent (AC_IN_L)",1:"Veille (STANDBY)",2:"Rails secondaires (PG2_ON)",3:"Contrôleur SSD alimenté (EFC_ON)",4:"Firmware SSD démarré (EAP_ON)",5:"APU alimenté (SOC_ON)",6:"Erreur détectée",7:"Erreur fatale",8:"N'a jamais démarré",9:"Arrêt forcé",10:"Chargement firmware Bluetooth"};
const SYS_HINT = {1:"La panne survient en veille, avant l'appui : chaîne de veille, southbridge, NOR.",2:"Coupure pendant la montée des rails secondaires : fusibles et courts sur les rails principaux.",3:"Coupure pendant l'alimentation du contrôleur SSD : DA9081, RT5127, F7502 / F7004.",4:"Le contrôleur SSD tourne, la panne arrive juste après : SSD, NAND, liaison vers l'APU.",5:"L'APU était alimenté : VRM, GDDR6, APU, thermique.",8:"La console n'a jamais fini de démarrer."};
const OS_STATE = v => v===0?"Système prêt":v===1?"Veille principale":v<=0x0F?"Réservé":v<=0x1F?"PSP (sécurité APU)":v<=0x3F?"BIOS":v===0x40?"EAP prêt":v<=0x4F?"EAP":v<=0xBF?"Noyau (OS)":v<=0xFE?"Initialisation":"OS éteint";
const UPCAUSE = {0:"Bloc d'alim",8:"Bouton",9:"Disque inséré",10:"Éjection",16:"SoC",17:"EAP",18:"HDMI-CEC",19:"Bluetooth (manette)",26:"UART"};
const DEVPM = {0:"Wi-Fi",1:"USB",2:"HDMI-CEC",3:"Lecteur",4:"HDMI 5 V"};

function lookupCode(code){
  const r=lookupCodeFr(code),tr=x=>Array.isArray(x)?x.map(y=>T(y)):x?T(x):x;
  if(typeof LANG==="undefined"||LANG==="fr")return r;
  const en=typeof DB_EN!=="undefined"&&DB_EN[r.code];
  if(r.exact&&en)return Object.assign({},r,{t:en.t||r.t,v:en.v||r.v,cas:en.cas!==undefined?en.cas:r.cas,n:en.n!==undefined?en.n:r.n,fam:tr(r.fam)});
  return Object.assign({},r,{t:tr(r.t),v:tr(r.v),n:tr(r.n),cas:r.cas,fam:tr(r.fam)});
}
function lookupCodeFr(code){
  code=(code||"").toUpperCase().trim();
  const fam=FAMILIES.find(f=>f.re.test(code));
  const ex=CODES[code];
  if(ex) return Object.assign({code,exact:true},ex,{fam:fam?(typeof fam.t==="function"?fam.t(code):fam.t):null});
  if(fam){const z=typeof fam.z==="function"?fam.z(code):fam.z;
    return {code,exact:false,famHit:true,t:fam.t(code),z,g:fam.g,k:fam.k,v:fam.v(code),n:fam.n};}
  return {code,exact:false,t:"Code inconnu de la base",z:"Info",g:1,k:"i",v:["Noter le code avec la révision de carte et le symptôme, et l'ajouter dans « Mes notes »."]};
}
