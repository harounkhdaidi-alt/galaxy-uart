<p align="right"><b>English</b> | <a href="README.fr.md">Français</a></p>

# GALAXY UART PRO — FREE DIAGNOSTICS | PS5

## GALAXY ACADEMY 🇫🇷

**Created by Haroun Khdaidi**, microsoldering repairer

> **⚠️ TEST VERSION: NOT YET VALIDATED ON A REAL PS5.** So far it has only been checked with the simulator and a fake PS5 on a serial port. Double-check every result before you replace a part, and tell us what you find in an [issue](../../issues).

<p align="center">
  <img src="docs/screenshots/summary.png" alt="Galaxy UART Pro: probable cause of the fault and suspect areas of the board" width="100%">
</p>

<p align="center">
  <b><a href="https://harounkhdaidi-alt.github.io/galaxy-uart/">🌐 Use it in your browser (recommended)</a></b>
  &nbsp;|&nbsp;
  <a href="../../releases/latest">⬇️ Other downloads</a>
</p>

---

## ✅ VERSION 4.3.2, FREE AND OPEN SOURCE

**Galaxy UART Pro** reads the PS5 error log over UART, then guides your measurements one by one until you know where the fault is.

* PS5 Fat (EDM-01x, 02x, 03x), Slim (EDM-04x, 05x) and Pro (VSM-010)
* English, French, Brazilian Portuguese and Spanish
* No account, no licence key. The tool never uploads anything by itself: it only downloads the latest code list, and the page tells the browser to block every other connection

---

## 🎯 WHY THIS TOOL

A faulty PS5 keeps error codes in its southbridge. You need to read them, understand them, then know what to check first. Galaxy UART Pro handles all three steps, for repairers all over the world.

> **Every fault you share helps the next repairer.**

---

## 🌍 WHERE IT COMES FROM

Everything we know about these faults, **we learned on the Internet**, thanks to repairers who share. That knowledge isn't ours: it belongs to everyone. We gathered it, explained it simply and added new features. Sources are credited in [CREDITS.md](CREDITS.md).

* **To start with**: codes and faults already known to the community, including real repair cases.
* **Then it's up to you**: every code or repair you share feeds the database.
* **Depending on your feedback**: we will add our own motherboard photos.

---

## 🎁 THE FREE PS5 PACK

For anyone getting started with PS5 repair, everything we prepared is in a single ZIP, in French:

* **Diagnostic guide**: method, boot sequence, current draw, symptoms, fuses, components
* **List of the 157 UART codes**, with the checks to do
* **Workshop sheet** to print
* **The software**

**[⬇️ Download the pack](../../releases/latest)**

---

## 🆕 NEW IN 4.3

* **Guided measurements**: type the current you read on the 12 V bench supply, then follow the measurements one by one. For each one: where to put the probes on *your* board, the expected value with its source, a verdict, and what to measure next. It also works on a silent console, with no code at all.
* **HDMI port, pin by pin**: each pin turns green, orange or red in diode mode.
* **Your own board photos**: place markers on them, and the photo opens at the right spot while you measure.
* **Without Internet**: open the online version once, and it keeps working offline. Chrome and Edge can also install it as an app.
* **On a phone**: measurements and photos fit the screen, to keep them next to the board.

<p align="center">
  <img src="docs/screenshots/measurements.png" alt="Guided measurements: the 5 V standby is missing, the tool says what to measure next and ranks the suspect areas" width="90%">
</p>

<p align="center"><i>Measurements: the 5 V standby is missing, so the next step is to look for a short on it.</i></p>

---

## 🔧 WHAT IT DOES

* **UART reader**: works with a 3.3 V USB-serial adapter (CH340, CP2102, FT232), reads the whole log and checks every line.
* **Live**: press the power button and each code shows up the moment the board writes it.
* **Full decoding**: 157 exact codes, plus code families (GDDR6, SSD PMIC, C0… access errors), with the boot stage reached and the temperatures.
* **Diagnostic assistant**: combines the codes, the symptom, the bench current and the board revision. It ranks the suspect areas and gives the checks in order.
* **Guided measurements**: from the bench current to the fault, with the expected value of each point and who shared it.
* **Incidents**: separates the cause of the fault from the codes that are only consequences.
* **NOR**: reads the log from a 2 MB dump, checks the health of the dump and guides programming step by step.
* **Workshop memory**: remembers what actually fixed the board, and the healthy values you measured yourself.
* **Wiring test**: tells you if TX and RX are swapped or if the ground is bad.
* **Simulator**: typical faults to practise without a console.

---

## 📸 THE TOOL IN PICTURES

<p align="center">
  <img src="docs/screenshots/live.png" alt="Live mode: a memory code appears two seconds after the button press" width="90%">
</p>

<p align="center"><i>Live: here, the code lands two seconds after the button press.</i></p>

<p align="center">
  <img src="docs/screenshots/assistant.png" alt="Assistant: suspect areas ranked by percentage with the list of checks" width="90%">
</p>

<p align="center"><i>Assistant: suspect areas ranked, and where to start.</i></p>

<p align="center">
  <img src="docs/screenshots/hdmi-port.png" alt="HDMI port pin by pin: pin 6 reads too low and turns red" width="90%">
</p>

<p align="center"><i>HDMI port: pin 6 reads too low, so the protection or the HDMI encoder is leaking.</i></p>

---

## 🚀 GETTING STARTED

* **In your browser (recommended)**: open the [online version](https://harounkhdaidi-alt.github.io/galaxy-uart/) in Chrome or Edge, on a computer. Nothing to install. On a phone, use it for the measurements and the photos, and read the UART from a computer.
* **Windows program (optional)**: download `GalaxyUART-4.3.2-Windows.zip` from [Releases](../../releases/latest), unzip it and double-click `GalaxyUART.exe`. If Windows shows “Windows protected your PC”, click *More info*, then *Run anyway*: the program is not code-signed.
* **Mac and Linux**: download `index.html` and open it in Chrome or Edge.
* **Documentation (in French)**: `Pack-PS5-Galaxy-Academy-FR.zip` in [Releases](../../releases/latest), with the diagnostic guide, the code list and a printable workshop sheet.

---

## 🔌 WIRING

* Adapter set to **3.3 V**, never 5 V.
* PS5 TX → adapter RX.
* PS5 RX → adapter TX.
* Ground → GND. **Never connect VCC.**
* Power the board with 12 V **without pressing the button**, wait for `UART CMD READY`, then click *Read the log*.

Pad locations change between revisions: check them on the boardview of your board.

---

## ⚠️ IMPORTANT

This tool is made for repairers with microsoldering and electronic diagnostics skills. Wrong wiring can damage the console.

* **NOR**: read the chip twice, keep the original, write, then verify the readback. Start with a console of your own.
* The tool is not meant to unlock a console, bypass Sony's protections or copy one console's identity onto another.
* Independent project, not affiliated with Sony. PlayStation and PS5 are trademarks of Sony Interactive Entertainment.

---

## 🧪 CHECKS AND WORKSHOP FEEDBACK

The code list, the measurement rules and the four languages are checked automatically at every update (`node tests/run.js`). Version 4.3 was also tried from end to end with the simulator, and with a fake PS5 on an imitated serial port: damaged line, lost answer, adapter unplugged.

The expected values come from public repairs, not from Sony documents. A value marked “to be confirmed” calls for a comparison with a good board before you desolder anything.

**Got an EDM-010, 020, 033 or another board?** Read it with the tool and send your result in an [issue](../../issues): board revision, codes read, fault found. Feedback will be added here.

---

## 📷 NEXT: OUR OWN BOARD PHOTOS

The *Board photos* tab is ready, and you can already use your own photos in it. Next, we want to add our own high-resolution photos of PS5 motherboards (EDM-010, 020, 033 and more), with the markers already placed.

**Want them?** ⭐ Star the repository and tell us which board you want first in an [issue](../../issues).

---

## 🤝 CONTRIBUTING

* **An unknown code or a successful repair**: use the *Share with the community* button in the tool. The text is anonymous, with no customer name and no serial number.
* **Values from a board that works**: keep them in the *Measurements* tab, then share them the same way. They help everyone more than anything else.
* **A fix or a translation**: open an [issue](../../issues) or a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## ❤️ SUPPORT THE PROJECT

The software and the pack are free, and will stay free. There is still a lot of work behind them: research, sorting, testing, translations. If they helped you save a board, you can support what comes next with a donation of any amount. Nothing is mandatory.

<p align="center">
  <b><a href="https://paypal.me/harounKHDAIDI">💳 Donate with PayPal</a></b>
</p>

A ⭐, a share or a fault report helps too.

---

## 👨‍🔧 WHO IS BEHIND IT

**Haroun Khdaidi**, microsoldering repairer, **Galaxyphone / Galaxy Academy** workshop in La Ferté-Saint-Aubin, France.

Decoding relies on the public work of the community: psdevwiki, repair.wiki, GBAtemp, Badcaps, TronicsFix, TheCod3r, amoamare, andy-man and others. Thank you. The full list, with the members who shared their repairs, is in [CREDITS.md](CREDITS.md).

**Licence**: [GNU GPL v3](LICENSE). You can use, share and improve the tool; a modified version that you distribute must keep the same licence.

---

# 🇫🇷 GALAXY ACADEMY

## GALAXY UART PRO

### ✅ FREE AND OPEN SOURCE

### 🌍 IN 4 LANGUAGES

### 🎮 MADE BY A REPAIRER, FOR REPAIRERS
