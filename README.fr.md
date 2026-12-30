<p align="right"><a href="README.md">English</a> | <b>Français</b></p>

# GALAXY UART PRO — DIAGNOSTIC GRATUIT | PS5

## GALAXY ACADEMY 🇫🇷

**Créé par Haroun Khdaidi**, réparateur en microsoudure

> **⚠️ VERSION DE TEST : PAS ENCORE VALIDÉE SUR UNE VRAIE PS5.** Pour l'instant, elle a seulement été contrôlée avec le simulateur et une fausse PS5 sur port série. Vérifie chaque résultat avant de changer une pièce, et dis-nous ce que tu trouves dans une [issue](../../issues).

<p align="center">
  <img src="docs/screenshots/summary.png" alt="Galaxy UART Pro : la cause probable de la panne et les zones suspectes de la carte" width="100%">
</p>

<p align="center">
  <b><a href="https://harounkhdaidi-alt.github.io/galaxy-uart/">🌐 Utiliser dans le navigateur (recommandé)</a></b>
  &nbsp;|&nbsp;
  <a href="../../releases/latest">⬇️ Autres téléchargements</a>
</p>

---

## ✅ VERSION 4.3.1, GRATUITE ET OPEN SOURCE

**Galaxy UART Pro** lit le journal d'erreurs de la PS5 par l'UART, puis te guide mesure après mesure jusqu'à la panne.

* PS5 Fat (EDM-01x, 02x, 03x), Slim (EDM-04x, 05x) et Pro (VSM-010)
* Français, anglais, portugais du Brésil et espagnol
* Pas de compte, pas de clé de licence. L'outil n'envoie rien tout seul : il télécharge seulement la liste de codes à jour, et la page demande au navigateur de bloquer toute autre connexion

---

## 🎯 POURQUOI CET OUTIL

Une PS5 en panne garde des codes d'erreur dans son southbridge. Il faut pouvoir les lire, les comprendre, puis savoir quoi contrôler en premier. Galaxy UART Pro fait ces trois étapes, pour les réparateurs du monde entier.

> **Chaque panne partagée aide le réparateur suivant.**

---

## 🌍 D'OÙ ÇA VIENT

Tout ce qu'on sait sur ces pannes, **on l'a appris sur Internet**, grâce aux réparateurs qui partagent. Ces connaissances ne sont pas à nous : elles sont à tout le monde. On les a réunies, expliquées simplement, et on a ajouté de nouvelles fonctions. Les sources sont citées dans [CREDITS.md](CREDITS.md).

* **Au départ** : les codes et les pannes déjà connus de la communauté, dont des cas réels de réparation.
* **Ensuite, c'est vous** : chaque code ou réparation que vous partagez vient nourrir la base.
* **Selon vos retours** : on ajoutera nos propres photos de cartes mères.

---

## 🎁 LE PACK PS5, OFFERT

Pour ceux qui démarrent dans la PS5, tout ce qu'on a préparé tient dans un seul ZIP, en français :

* **Guide de diagnostic** : méthode, séquence de démarrage, consommations, symptômes, fusibles, composants
* **Liste des 157 codes UART**, avec les contrôles à faire
* **Fiche d'atelier** à imprimer
* **Le logiciel**

**[⬇️ Télécharger le pack](../../releases/latest)**

---

## 🆕 NOUVEAU DANS LA 4.3

* **Mesures guidées** : tape la consommation lue sur l'alimentation 12 V, puis suis les mesures une par une. Pour chacune : où poser les pointes sur *ta* carte, la valeur attendue avec sa source, un verdict et la mesure suivante. Ça marche aussi sur une console muette, sans aucun code.
* **Port HDMI, broche par broche** : chaque broche passe au vert, à l'orange ou au rouge en mode diode.
* **Tes photos de cartes** : place tes repères dessus, et la photo s'ouvre au bon endroit pendant la mesure.
* **Sans Internet** : ouvre la version en ligne une fois, et elle marche ensuite hors connexion. Chrome et Edge peuvent aussi l'installer comme une application.
* **Sur téléphone** : les mesures et les photos tiennent à l'écran, pour les garder à côté de la carte.

<p align="center">
  <img src="docs/screenshots/measurements.png" alt="Mesures guidées : le 5 V de veille manque, l'outil dit quoi mesurer ensuite et classe les zones suspectes" width="90%">
</p>

<p align="center"><i>Mesures : le 5 V de veille manque, on cherche donc d'abord un court dessus.</i></p>

---

## 🔧 CE QU'IL FAIT

* **Lecture UART** : se branche sur un adaptateur USB-série 3,3 V (CH340, CP2102, FT232), lit tout le journal et vérifie chaque ligne.
* **En direct** : tu appuies sur le bouton de la console, et chaque code s'affiche au moment où la carte l'écrit.
* **Décodage complet** : 157 codes exacts, plus les familles de codes (GDDR6, PMIC du SSD, erreurs d'accès C0…), avec l'étape de démarrage atteinte et les températures.
* **Assistant de diagnostic** : croise les codes, le symptôme, la consommation sur banc et la révision de la carte. Il classe les zones suspectes et donne l'ordre des contrôles.
* **Mesures guidées** : de la consommation à la panne, avec la valeur attendue de chaque point et qui l'a partagée.
* **Incidents** : sépare la cause de la panne des codes qui n'en sont que la conséquence.
* **NOR** : lit le journal dans un dump de 2 Mo, contrôle la santé du dump et guide la programmation étape par étape.
* **Mémoire d'atelier** : retient ce qui a vraiment réparé la carte, et les valeurs saines que tu as mesurées toi-même.
* **Test de branchement** : signale TX et RX inversés ou une mauvaise masse.
* **Simulateur** : des pannes types pour s'entraîner sans console.

---

## 📸 L'OUTIL EN IMAGES

<p align="center">
  <img src="docs/screenshots/live.png" alt="Mode En direct : un code de mémoire apparaît deux secondes après l'appui sur le bouton" width="90%">
</p>

<p align="center"><i>En direct : ici, le code tombe deux secondes après l'appui sur le bouton.</i></p>

<p align="center">
  <img src="docs/screenshots/assistant.png" alt="Assistant : zones suspectes classées en pourcentage et liste des contrôles" width="90%">
</p>

<p align="center"><i>Assistant : les zones suspectes classées, et par où commencer.</i></p>

<p align="center">
  <img src="docs/screenshots/hdmi-port.png" alt="Port HDMI broche par broche : la broche 6 est trop basse et passe au rouge" width="90%">
</p>

<p align="center"><i>Port HDMI : la broche 6 est trop basse, la protection ou l'encodeur HDMI est en fuite.</i></p>

---

## 🚀 DÉMARRER

* **Dans le navigateur (recommandé)** : ouvre la [version en ligne](https://harounkhdaidi-alt.github.io/galaxy-uart/) dans Chrome ou Edge, sur un ordinateur. Rien à installer. Sur un téléphone, sers-t'en pour les mesures et les photos, et lis l'UART depuis un ordinateur.
* **Programme Windows (facultatif)** : télécharge `GalaxyUART-4.3.1-Windows.zip` dans les [Releases](../../releases/latest), décompresse-le et double-clique sur `GalaxyUART.exe`. Si Windows affiche « Windows a protégé votre ordinateur », clique sur *Informations complémentaires*, puis sur *Exécuter quand même* : le programme n'est pas signé.
* **Mac et Linux** : télécharge `index.html` et ouvre-le dans Chrome ou Edge.
* **Documentation en français** : `Pack-PS5-Galaxy-Academy-FR.zip` dans les [Releases](../../releases/latest), avec le guide de diagnostic, la liste des codes et une fiche d'atelier à imprimer.

---

## 🔌 BRANCHEMENT

* Adaptateur réglé sur **3,3 V**, jamais 5 V.
* TX de la PS5 → RX de l'adaptateur.
* RX de la PS5 → TX de l'adaptateur.
* Masse → GND. **Ne branche jamais le VCC.**
* Alimente la carte en 12 V **sans appuyer sur le bouton**, attends `UART CMD READY`, puis clique sur *Lire le journal*.

Les points de soudure changent selon la révision : vérifie-les sur le boardview de ta carte.

---

## ⚠️ IMPORTANT

Cet outil est fait pour des réparateurs qui maîtrisent la microsoudure et le diagnostic électronique. Un mauvais branchement peut abîmer la console.

* **NOR** : lis la puce deux fois, garde l'original, écris, puis vérifie la relecture. Commence par une console à toi.
* L'outil ne sert pas à débloquer une console, à contourner les protections de Sony ou à copier l'identité d'une console sur une autre.
* Projet indépendant, sans lien avec Sony. PlayStation et PS5 sont des marques de Sony Interactive Entertainment.

---

## 🧪 CONTRÔLES ET RETOURS D'ATELIER

La liste des codes, les règles de mesure et les quatre langues sont contrôlées automatiquement à chaque mise à jour (`node tests/run.js`). La 4.3 a aussi été essayée d'un bout à l'autre avec le simulateur, et avec une fausse PS5 sur un port série imité : ligne abîmée, réponse perdue, adaptateur débranché.

Les valeurs attendues viennent de réparations publiques, pas de documents Sony. Une valeur « à confirmer » demande une comparaison avec une carte saine avant de dessouder.

**Tu as une EDM-010, 020, 033 ou une autre ?** Lis-la avec l'outil et envoie ton résultat dans une [issue](../../issues) : révision de la carte, codes lus, panne trouvée. Les retours seront ajoutés ici.

---

## 📷 LA SUITE : NOS PHOTOS DE CARTES MÈRES

L'onglet *Photos de cartes* est prêt, et tu peux déjà y mettre tes propres photos. On veut ensuite y ajouter nos photos haute définition de cartes mères PS5 (EDM-010, 020, 033 et d'autres), avec les repères déjà placés.

**Tu les veux ?** Mets une ⭐ au dépôt et dis-nous quelle carte tu veux en premier dans une [issue](../../issues).

---

## 🤝 CONTRIBUER

* **Un code inconnu ou une réparation réussie** : utilise le bouton *Partager avec la communauté* dans l'outil. Le texte est anonyme, sans nom de client ni numéro de série.
* **Les valeurs d'une carte qui marche** : garde-les dans l'onglet *Mesures*, puis partage-les de la même façon. C'est ce qui aide le plus tout le monde.
* **Une correction ou une traduction** : ouvre une [issue](../../issues) ou une pull request. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

---

## ❤️ SOUTENIR LE PROJET

Le logiciel et le pack sont gratuits, et ils le resteront. Derrière, il y a quand même beaucoup de travail : recherches, tri, tests, traductions. Si ça t'a aidé à sauver une carte, tu peux soutenir la suite avec un don, du montant que tu veux. Rien n'est obligatoire.

<p align="center">
  <b><a href="https://paypal.me/harounKHDAIDI">💳 Faire un don avec PayPal</a></b>
</p>

Une ⭐, un partage ou un cas de panne, ça aide aussi.

---

## 👨‍🔧 QUI EST DERRIÈRE

**Haroun Khdaidi**, réparateur en microsoudure, atelier **Galaxyphone / Galaxy Academy** à La Ferté-Saint-Aubin, en France.

Le décodage s'appuie sur le travail public de la communauté : psdevwiki, repair.wiki, GBAtemp, Badcaps, TronicsFix, TheCod3r, amoamare, andy-man et d'autres. Merci à eux. La liste complète, avec les membres qui ont partagé leurs réparations, est dans [CREDITS.md](CREDITS.md).

**Licence** : [GNU GPL v3](LICENSE). Tu peux utiliser, partager et améliorer l'outil ; une version modifiée que tu distribues doit garder la même licence.

---

# 🇫🇷 GALAXY ACADEMY

## GALAXY UART PRO

### ✅ GRATUIT ET OPEN SOURCE

### 🌍 EN 4 LANGUES

### 🎮 FAIT PAR UN RÉPARATEUR, POUR LES RÉPARATEURS
