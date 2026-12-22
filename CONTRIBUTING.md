# Contributing / Contribuer

Thank you for helping. Every documented case saves time for the next technician.

## Report a repair case

1. In Galaxy UART, open the reading and click **Close the repair** (area at fault, what you did, result).
2. Click **Share with the community**, read the text, then **Open on GitHub** (or copy it into a new issue with the *Repair case* template).

The shared text is anonymous: board, symptom, bench current, codes, raw log lines and the repair. Never paste customer names, console serial numbers or MAC addresses.

## Report an unknown or wrongly described code

Use the *New / corrected code* issue template. Give the raw `OK 00000000 …` line, the board revision, the symptom and what fixed it. A code is marked **confirmed** once two independent cases agree.

## Code changes

- Sources are in `src/`. `python3 build.py` assembles `index.html` (one self-contained file).
- French is the reference language. New interface strings go through `T("…")`; run `node tr/extract.js` to list them, then add the English, Portuguese and Spanish translations to `tr/t*.json` (key = index in `tr/strings.json`).
- Database entries: `src/db.js` (French) and `src/db_en.js` (English). Write descriptions in your own words and cite the source in the pull request.
- The Windows launcher (`launcher/`) is a small Go program that serves `index.html` on `127.0.0.1` and opens Edge: `GOOS=windows go build -ldflags="-s -w -H windowsgui"`.

## Ground rules

- Don't paste content from paid courses, paid boardviews, schematics or service manuals.
- Be precise about what is confirmed and what is a lead.
- Be kind: everyone here is learning.

---

**En français :** ferme la réparation dans l'outil, puis « Partager avec la communauté ». Le texte est anonyme. Pour un code inconnu, ouvre une issue avec la ligne brute, la révision de carte, le symptôme et ce qui a réparé. Pas de contenu payant (formations, boardviews, schémas).
