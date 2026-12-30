# Credits

Galaxy UART Pro is created by **Haroun Khdaidi**, **Galaxyphone / Galaxy Academy** (La Ferté-Saint-Aubin, France). The code is original; the technical knowledge it relies on was published by the community. Thank you to:

- **psdevwiki** and **repair.wiki** — southbridge error codes, EMC errlogs, UART fault-finding guides.
- **gbatemp** (PS5 UART commands thread, stetofix and contributors), **Badcaps**, **TronicsFix**, **iFixit Answers** — protocol discovery, real repair cases.
- **TheCod3r** — uartcodes.com database, UART-CL, PS5 NOR Modifier.
- **amoamare** — Console Service Tool and its error code list.
- **andy-man** — ps5-wee-tools (record field layout).
- **apewalkers / dony** — EMC log decoding from NOR dumps, power-sequence step table.
- **gmorb** — NOR Studio (NOR layout, identity checks).
- **Liams-Electronics-Lab** (PS5-Error-Codes) and **Dejan-Port** (PS5-UART-GUI) — public code lists used to spot codes missing from our database (E2/E3 families, 8083xxxx).
- **Console Therapy** (Simon) — PS5 repair videos ([YouTube](https://www.youtube.com/@ConsoleTherapy)), [PS5 UART code database](https://consoletherapy.co.uk/ps5-uart-database/), and feedback on version 4.2: clearer test warning, browser version first.
- **MeoWDev-MOD** (ps5-hdmi-tool) and **InfinityGames** (PS5-HDMI-Converter) — identity block checksums.

## Measurements shared by the community (4.3)

The expected values of the *Measurements* tab come from these pages. Each value shows its source in the tool.

| Values | Board | Shared by | Source |
|---|---|---|---|
| Standby current steps on a 12 V bench supply | all | **repair.wiki** | [repair.wiki](https://repair.wiki/w/PS5_Standby_Boot_Sequence_%26_Consumption_Analysis) |
| 5 V and 3.3 V standby, TPS53219A and TLV62090 pins | EDM-010 | **Calvin**, **jkyoho**, **mrdobby** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-no-power-and-missing-3-3v-and-5v-rails/9702) |
| Where 3.3 V and 1.8 V standby are made | EDM-010, EDM-020 | **jkyoho** | [TronicsFix](https://www.tronicsfixforum.com/t/3-3v-and-1-8v-standby-missing-doesnt-start-no-beep-edm-010-digital-edition/13649) |
| 5 V and 3.3 V standby on the Slim | EDM-041 | **jkyoho** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-slim-edm-041-no-power/15137) |
| RT5126 pins | EDM-031, EDM-033 | **eluarna**, **spejoz91**, **stetofix** | [GBAtemp](https://gbatemp.net/threads/ps5-edm-033-no-power-issue-after-southbridge-and-pmic-replacement.670424/) |
| HDMI port in diode mode | EDM-010 | **flip01002003**, **Calvin** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-edm-010-fully-boots-no-image/17090) |
| HDMI port, coils and ferrites | EDM-020 | **jacekelgda** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-hdmi-no-signal/17231) |
| HDMI port and standby voltages | several | **KasynParts** | [KasynParts](https://kasynparts.com/ps5-standby-voltages-diode-readings-component-level-troubleshooting-guide/) |
| HDMI port in diode mode | not stated | **TechTunnel** | [TechTunnel](https://www.techtunnel.co.nz/blogs/news/ps5-hdmi-diode-mode-measurements-repair-reference-guide) |
| 1.35 V memory coils to ground | not stated | **jjloki222** | [GBAtemp](https://gbatemp.net/threads/ps5-blue-light-for-2-seconds-low-resistance-on-1-3v-rails-need-help-with-diagnosis.660367/) |
| 1.35 V memory rail to ground by chip brand, marking of the Micron chips | EDM-010 | **Calvin** | [TronicsFix](https://www.tronicsfixforum.com/t/edm-010-healthy-boot-fear/17593), [TronicsFix](https://www.tronicsfixforum.com/t/ram-switching-regulator-impedance/16874), [TronicsFix](https://www.tronicsfixforum.com/t/ps5-no-power-one-beep-no-fuses-blown-010/13712) |
| 1.35 V and VCORE inductors to ground | EDM-010 | see the thread | [Badcaps](https://www.badcaps.net/forum/troubleshooting-hardware-devices-and-electronics-theory/troubleshooting-game-consoles-other-weird-devices/3746190-ps5-edm-010-beeps-once-won-t-start-missing-1v-core-1-35v-gddr6-voltage) |
| Small diode 71 on the HDMI detection pin | not stated | see the thread | [Badcaps](https://www.badcaps.net/forum/troubleshooting-hardware-devices-and-electronics-theory/troubleshooting-game-consoles-other-weird-devices/3210076-ps5-hdmi-port-diode-reading) |
| Fuse ratings | several | list shared on Badcaps, author not noted: tell us if it is yours | — |

## Repairs shared by the community

These members posted the repairs behind some of our codes and check steps. Each link leads to their own words.

| Fault | Board | Shared by | Source |
|---|---|---|---|
| 80800022: bad GDDR6 found by pressing one chip at a time | EDM-010 | **GTI_Hatzer** | [TronicsFix](https://www.tronicsfixforum.com/t/solution-ps5-edm-010-80800022-2-second-blod/17410) |
| 80800022: GDDR6 of bank 3 heating differently | not stated | **karatefeet** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-with-uart-error-80800022-edm-010/17526) |
| 80801F12: APU reballed | EDM-030 | **laotoulyh** | [GBAtemp](https://gbatemp.net/threads/ps5-digital-edm-030-2-sec-blod-cracked-gddr6-ram-80800022.680328/) |
| C0020303 + 80810001: shorted capacitor next to a GDDR6 | EDM-030 | **Jucadt** | [TronicsFix](https://www.tronicsfixforum.com/t/help-needed-shorted-pad-behind-f7502-edm-030/16632) |
| 80050000: VRM MOSFETs replaced | EDM-051 | **Repairman** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-edm-051-blood-1-second/16560) |
| 80060004: one GPU phase MOSFET | EDM-033 | **Takezo-San** | [GBAtemp](https://gbatemp.net/threads/uart-code-80060004-1sec-blod-unknown-code-solved.670378/) |
| B0088108: faulty XDPE | not stated | **stetofix** | [GBAtemp](https://gbatemp.net/threads/ps5-edm-031-uart-error-80050003-more.680132/) |
| 80870003 + 80910A02: DDR4, southbridge and DA9081 | EDM-033 | **AleMar** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-edm-033-no-power-no-beep-repeated-ac-in-detect-low-over-uart/17369) |
| 8089403A: cracked resistor | EDM-041 | see the thread | [Badcaps](https://www.badcaps.net/forum/troubleshooting-hardware-devices-and-electronics-theory/troubleshooting-game-consoles-other-weird-devices/3855086-ps5-slim-edm-041-1-beep-no-power-uart-8089403a) |
| 1.15 V of the DA9065 dropping: capacitors and southbridge | EDM-040 | **dahan** | [GBAtemp](https://gbatemp.net/threads/ps5-edm-040-no-boot-da9065-defect.683668/) |
| C0810303: TVS diodes, then a solder joint of the HDMI encoder | EDM-031 | **Zico56** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-with-c0810303-uart-error-replaced-hdmi-ic-but-problem-not-solved/16913) |
| Three beeps: NOR rewritten with the right board serial | EDM-040 | **TeoKarafou**, helped by **stetofix** | [GBAtemp](https://gbatemp.net/threads/ps5-edm-040-3-beep-when-plug-power.686231/) |
| CE-120239-7: NOR without a serial number | PS5 Pro | **Jrd5962** | [GBAtemp](https://gbatemp.net/threads/ps5-slim-stuck-in-safe-mode-ce-120239-7.673407/page-4) |
| No beep, no UART: F7003 and damaged NOR | EDM-032 | **gmorb** | [NOR Studio](https://github.com/gmorb/nor-studio) |
| 80C00136: broken line to the Wi-Fi module | EDM-010 | **gentleginger** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-edm-010-standby-270ma-for-20s-then-drops-to-2ma/17524) |
| 80C00136: dead Wi-Fi module | EDM-051 | **Eemil** | [GBAtemp](https://gbatemp.net/threads/ps5-slim-cfi-2116-wifi-module.686543/) |
| 80D004FD: ripped pad under the Wi-Fi module | EDM-040 | **stetofix** | [GBAtemp](https://gbatemp.net/threads/ps5-slim-edm-040-error-80d004fd.681262/) |
| 808B0027 + 80C00136: Wi-Fi module replaced | EDM-020 | **mrdobby** | [TronicsFix](https://www.tronicsfixforum.com/t/ps5-uart-error-code/12986) |
| C00C0002 + 80810001, three beeps: log cleared | EDM-010 | **SuperAman** | [Badcaps](https://www.badcaps.net/forum/troubleshooting-hardware-devices-and-electronics-theory/troubleshooting-game-consoles-other-weird-devices/3719995-ps5-edm-010-3-beeps) |
| 80871055: SSD controller reflowed, then software reinstalled | not stated | **cene** | [GBAtemp](https://gbatemp.net/threads/ps5-slim-edm-040-error-80871055-0-170a-amp-draw-ssd-controller-replaced.683254/) |
| No power: missing 1 µF capacitor near F7001 (TPS53219A bootstrap) | EDM-030 | **Repairman** | [TronicsFix](https://www.tronicsfixforum.com/t/edm-030-dead-no-beep-no-light/17148) |
| SU-101265-5: update always stopping at the same percentage | EDM-030 | see the thread | [Badcaps](https://www.badcaps.net/forum/troubleshooting-hardware-devices-and-electronics-theory/troubleshooting-game-consoles-other-weird-devices/3911927-ps5-stuck-in-safe-mode-su-101265-5-while-preparing-to-update-system-software) |

Thank you also to **jkyoho** and **stetofix** (GBAtemp) and **Calvin** (TronicsFix), who answer in many of these threads.

This list is not complete. If one of your repairs is in the tool and your name is missing, tell us in an [issue](https://github.com/harounkhdaidi-alt/galaxy-uart/issues).

Descriptions in the database are rewritten in our own words. If you are one of these authors and want something changed, open an issue.
