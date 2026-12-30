# Changelog

## 4.3.2 — 2026-12-30

Measurements release, built on 4.3.1. The code database (157 codes), the UART reader and the NOR tab are unchanged.

- **GDDR6 chip brand.** The healthy resistance to ground of the 1.35 V memory rail depends on the chips: about 35 to 40 Ω with Samsung, about 180 to 190 Ω with Micron or SK Hynix (one source). In *Measurements*, choose Samsung, Micron or SK Hynix: the expected value and the verdict follow. A line tells how to recognise the chips by their marking (K4Z…, D9…, H56…).
- **Corrected:** this measurement accepted any reading above 20 Ω, whatever the chips, so 40 Ω on a Micron or SK Hynix board could hide a partial short. It is now reported as too low for these chips. When no brand is chosen and the reading is between 20 and 100 Ω, the tool asks for the brand instead of calling the value good.
- The brand is written next to the value in your reports, and it is kept and shared with your healthy values. A healthy value taken with another brand is no longer compared.
- An open reading (`OL`) on this rail asks you to check the point and the probes.
- Credits: Calvin (TronicsFix), for the values and the Micron marking.
- Translations: the new texts in English, Português (Brasil) and Español.

## 4.3.1 — 2026-12-30

Database release, built on the public 4.3. The program itself, the measurements, the UART reader and the NOR tab are unchanged (157 codes). It also brings the additions of 4.2.3, which was prepared but never published.

- **80871055:** a repaired case (board not stated): reflowing the SSD controller, then reinstalling the system software, was enough. New first check step. A second console (EDM-030) with the same code is still not fixed after two SSD controllers, a memory chip and a reflow of every NAND.
- **Power check step:** low 5 V standby and a new TPS53219A without effect: look on the back of the board, near F7001, for a missing 1 µF capacitor that makes the TPS53219A bootstrap voltage drop (EDM-030, one repaired case).
- **Memory check step:** the healthy resistance to ground of the GDDR6 rail depends on the chip brand: about 35 to 40 Ω with Samsung, about 180 to 190 Ω with Micron or SK Hynix (one source).
- From 4.2.3: **808B0027** new check step and repaired case (with 80C00136, good voltages on F7002: the Wi-Fi module itself, EDM-020); **80C00136** the same repair; **C00C0002** one EDM-010 case (three beeps, with 80810001) where clearing the log was enough, cause not found.
- Credits: four more members who shared their repairs.
- Translations: the new texts in English, Português (Brasil) and Español.

## 4.3 — 2026-12-29

From the bench current to the fault. The code database (157 codes), the UART reader and the NOR tab are the same as in 4.2.2. Tried with the simulator and a fake PS5 on an imitated serial port, not yet on a real PS5.

**New**

- **Measurements tab.** Type the current read on the 12 V bench supply, then follow the measurements in order. For each one: where to put the probes (it changes with the board), the expected value and its source, a verdict on what you typed (`5,02`, `84k`, `595` in diode mode, `OL`), and the next measurement. The suspect areas are ranked again after each value. It works on a silent console, without any UART code. A 1.8 V read on the 3.3 V point asks you to check the point first.
- **HDMI port, pin by pin,** in diode mode: each pin turns green, orange or red, and both wires of a pair are compared.
- **Fuses of the board,** one by one, with their rating and role.
- **Board photos tab:** one photo per side, with your own markers. While measuring, the photo opens at the right place. Photos stay on the device; they can be exported and imported.
- **Your own healthy values:** keep them as a reference for each board, see how far a new reading is from them, and share them with the community.
- **Offline use:** the online version opens without Internet after the first visit, and Chrome or Edge can install it.
- **Phone layout:** one scrolling page, tabs on one line, larger fields.
- **Your workshop's name** on your reports and images (*About*, *Settings*).
- *Code database* search also finds fuses and measuring points.

**Faster**

- The Workshop no longer slows the tool down. On the same test machine with 50 readings in memory, opening the code database took several seconds and now takes about 10 ms. With 800 readings, version 4.2.2 had not finished after 100 seconds; every screen now opens in less than 0.05 s.

**Safer**

- The page tells the browser to block every connection except the code list on GitHub: it cannot send anything by itself.
- Measurements typed without a reading are saved in the Workshop when you start a new console, instead of being lost. The current form survives a page reload.
- Changing the board or the customer while measurements are in progress asks whether it is the same console. Escape or a click outside closes the question without changing anything.
- Files imported from a colleague are rebuilt field by field.
- When the Workshop is full, closed repairs are removed last.

**Corrected**

- VCORE to ground: a low resistance alone no longer accuses the APU, because a good board also reads very low.
- English: decimal points in voltages and fuse ratings.
- Simulated measurements never mix with a real console.

**Windows program and project**

- Starting a newer version replaces the one already open. The program has its icon and version details.
- Automatic checks of the database, measurements and translations: `node tests/run.js`, also run by GitHub at every update.

## 4.2.2 — 2026-12-23

Fix release. The code database (157 codes), decoding, the UART reader and the NOR tab are the same as in 4.2.1.

- **Automatic code updates work again for people who used a version before 4.2.** In those versions, closing the *About* window saved an empty GitHub repository. 4.2 and 4.2.1 kept that empty setting: they silently stopped looking for new codes, and *Share with the community* could not open GitHub. An empty box now means the official repository, so there is nothing to set.
- As before, the app only downloads the public code list at start-up; it never uploads anything by itself.
- French pack updated: software 4.2.2.

## 4.2.1 — 2026-12-23

Database release, built on the public 4.2. The program itself, the UART reader and the NOR tab are unchanged.

- **Real repair cases added to existing codes:** 80800022 (now confirmed, two independent repairs: when every GDDR6 heats the same, pressing one chip at a time while booting points to the bad one, and the code may become 808011xx after a reflow), C0810303 (shorted TVS diodes on the HDMI encoder I2C bus, then a bad solder joint on a data pin), C0810002 (NOR rewritten with the right board serial; donor dump without Wi-Fi), 80C00136 (dead Wi-Fi module), 80870003, 80800000 (a single GDDR6), B0088108 (counter-example: XDPE swapped without effect), 8081001A.
- **More checks on:** 80891001, 80892003, C00C0303, C0160203, C0020303 (lines that may be written by unplugging), 808B0027, 80000001, 80801F12, 80000009, 80871062.
- **New codes (157 in total):** 8089403A (SSD controller cannot start, repaired case: a cracked resistor), 8089400B, C0900303, and eight codes that public lists only label without explaining them: 80802442, 80802471, 80802660, 80802669, 8080001F, 808E0109, 808E829A, 808C4E90. These say “meaning unknown” and are marked unconfirmed.
- **New families (unconfirmed):** 808022xx (shutdown requested by the system during use; one case fixed by reballing all GDDR6) and 8093xxxx (unknown, logged in standby).
- **Check steps from repaired cases:** NOR (console completely silent: check 3.3 V on NOR pin 8 and F7003 first, EDM-032; reinstall failing with CE-120239-7: healthy dump of the same model with the console's own serial and Wi-Fi MAC, PS5 Pro), memory (press one chip at a time; update always crashing at the same percentage with no code), HDMI (TVS diodes, encoder solder joints), southbridge (1.15 V of a new DA9065 / RT5126 dropping), SSD (a few ohms to ground can be normal). Notes for EDM-010, 030, 031, 032, 033 and 044.
- **Cross diagnostic assistant:** “AC IN DETECT Low” also points to a leaking coin battery; 80810001 + 80C00136 includes a dead Wi-Fi module; the XDPE rule mentions the case without effect.
- Translations: all new texts in English, Português (Brasil) and Español (`tr/t7.json`).
- French pack updated: list of the 157 codes and software 4.2.1.

## 4.2 — first public release on GitHub

- The community repository is set by default, so *Share with the community* and the code database update work without any setting. The app downloads the public code list at start-up; it never uploads anything by itself.
- Simulator: in *Live* mode, pressing “I'm pressing the button” now triggers the simulated fault. Nothing changes with a real console.
- Decoding, database (146 codes) and the NOR tab are the same as in 4.1.1.
- New French documentation pack (PDF) in the release: PS5 diagnostic guide, UART code list, workshop sheet.

## 4.1.1 — 2026-12-15

Reliability release. Decoding, database (146 codes) and the NOR editor / programming guide are unchanged.

- **The console log is never cleared after an incomplete read.** *Clear the log* and *Guided test* now refuse to clear when the console stopped answering, when lines arrived with a wrong checksum, or when the browser storage is full. A lost or garbled answer is asked again (3 tries), then reported (“Incomplete reading”, “Noisy reading”). In 4.1 the remaining codes were lost.
- **No more frozen buttons** when the adapter is unplugged or *Disconnect* is pressed during a read or a wiring test.
- **Live mode:** when the console is silent at the start, old codes are no longer announced as new; the app waits for a complete first read before saying “press the button”.
- **One console, one record:** new *New console* button; replacing a board, symptom, bench value or client of a saved reading asks “same console or a new one?”. A second NOR dump starts an empty form. Old results are removed on connection and after a failed read. Client and notes typed after a reading are saved.
- **Guided test:** the NEW tag compares with the log read just before the test.
- **Security:** a crafted Workshop file can no longer run code when imported.
- A downloaded database older than the built-in one is ignored.
- App version shown in the header, narrow-screen layout, reading types translated in the Workshop.

## 4.1 — 2026-12-15

- **NOR programming, prepared step by step** (NOR tab → *Program a NOR*). Galaxy UART still does not drive the chip itself: it guides and checks the job done with a programmer (CH341A + NeoProgrammer, XGecu…), in a fixed order where no step can be skipped:
  1. two reads of the chip, compared byte by byte (any difference blocks the next steps);
  2. dated backup of the original (`NOR-origine-<family>-<date>.bin`, CRC32 shown);
  3. file to write (the editor's prepared copy or a .bin): size, health check, identity present, same family as the chip (Fat / Slim / Pro mix refused), and a **console label check** (last 4 characters of the serial on the console or motherboard label must match the file). Only the console's own identity can be written: its own original dump, or that identity restored onto a donor NOR;
  4. explicit confirmation (12 V unplugged, 3.3 V programmer, backup stored), then the file to write is saved with its CRC32 and NeoProgrammer steps;
  5. readback after writing compared byte by byte with the written file; a text report of the whole job can be saved (no serial number in it).
- **Database: 146 exact codes (+13)** from the 11 and 15 December watch reports, each with its reliability: 80060004 (confirmed), 80D004FD, 80D0FFFD (probable), 80050003, 80060080, 80830061, 80871060, 80830018, 80830019, 808300F1, 80097CE4, 80801002, C0028000 (unconfirmed).
- **Corrections and new repair cases:** B0088108 is now the XDPE (VRM controller) bus error, not a generic Sonics bus error; 80810001 (1.8V_SOC_VDDA, 0.75 V regulators MM3504A00RRE / RT9048A, southbridge case), C0020303, 80C00136 (broken line module ↔ southbridge), 80050000, 80801F12, 80800022, 80870003, 808B00FF, 8081001A, 80000009, C0160203, E000000x.
- **Families:** new 8083xxxx (power group 2 / SoC sync), E2xxxxxx and E3xxxxxx (unconfirmed); 80D0xxxx widened so 80D0FFFD is recognised; GDDR6 808015xx adds APU reballing; C0xxxxxx no longer shows an impossible attempt number (C0028000 used to read “attempt 128”).
- **Cross diagnostic assistant:** the 80810001 + 80C00136 rule now says “Wi-Fi 3.3 V shorted **or broken line between the module and the southbridge**” (repaired case); new rules from repaired cases (80810001 + C002xxxx → 1.8V_SOC_VDDA / 0.75 V regulator, 80810001 + C016xxxx → SSD PMIC fuse, B0088108 / 808B00FF → XDPE, GPU VRM + silent APU → phase MOSFET, GDDR6 calibration → APU reballing); new symptoms (“AC IN DETECT Low” looping, fan stopped, shutdown minutes into a game) and bench reading (270 mA for 20 s then 2 mA); more check steps (power, VRM, memory, HDMI, Wi-Fi, SSD); boards EDM-032 and EDM-051 added, notes for EDM-040, 041, 044.
- **“AC IN DETECT Low” recognised** on the UART: the app says the console does not see the 12 V mains instead of “silent UART”, and the wiring test reports it. New simulator case (ten in total).
- Translations: all new texts in English, Português (Brasil) and Español. `tr/extract.js` now only appends new texts, so existing translation numbers never move.

## 4.0 — 2026-12-10 (first public version)

- Four languages: Français, English, Português (Brasil), Español (auto-detected, switchable).
- NOR tab: error log from a 2 MB dump, console identity, health check (header, firmware containers, identity checksums, Wi-Fi MAC block, edition flag), safe identity restore from the original dump onto a donor NOR, Disc / Digital edition for original PS5, byte-range diff before saving a copy.
- Community: anonymous *Share with the community* report with a pre-filled GitHub issue; optional database update from the repository.
- GDDR6 families 808015xx (calibration) and 808016xx (hardware fault) decoded per chip.

## 3.0

- Live mode (black box), cross diagnostic assistant, incidents, workshop memory, wiring test, serial break, NOR error log, power-sequence steps, shareable image, nine-fault simulator.

## 2.0

- Direct UART connection (Web Serial), guided test, history, notes per code.
