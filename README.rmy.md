# chiuta.ro: o hub le aplikaciengo „bi granicengo”

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · **Romani čhib** · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

O hub čhidel khetane **161 aplikacie single-file** (yekhe HTML-iskre pagine, maj but offline) taj 4 native programe (OSATURA, VERIGA, TEZAUR, LegatorOCR), lengo kolektivno kit `fff-kit`, o zarfo `.fff.json` pe savo den rezultatura jek avrešće bi serveri, taj le instrumentura save ćeren sa čačipnaske: o katalogo, o audito, o sastipen le izvorengo. Bi kontoski, bi telemetriake, bi reklamengo; licenca MIT; interfejso ande 8 čhiba (ro, en, fr, it, es, pt, de, hu).

*English in short:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## So arakhes kathe

| Droma | So si |
|---|---|
| `index.html` | o katalogo (kartice, lista, universalo rodipen, konstelacia, planifikatori „Phen mange so si tuke te keres”) |
| `demo/` | demo filmurea bi glasoske (čačune zapisura le ekranoskere) save si **subtitrura taj transkripcie ande 27 čhiba** (thode ando AI, bi verifikacia katar nativne vorbitorura; o interfejso andi imaža armal ande čhiba le aplikaciengo); `tools/demo-web/subs-extra.mjs` taj `demo-i18n.mjs` len le te kerel tele katar `data/demo-i18n/` |
| `transparenta.html` | rezultatura le auditoncere, **o sastipen le portofoliosko**, **o audito masurime** (skoro pe aplikacia), o sastipen le avre izvorengo; 8 čhiba |
| `fff-kit/` | o kolektivno kit (CSP, o dialogo „Transparenca”, kopia sigurancako, i18n, p2p, sync, bridge…) taj `build.mjs` |
| `tools/` | sinkronizacia le katalogoskiri, le kolektivne motora `fff-*.js`, o injektori le zarfoskoro, o audito (`audit-run.mjs`), e bateria adversariala (`audit-adversarial.mjs`), o tablo le sastipnaskoro (`portfolio-health.mjs`), o neveskirdo le izvorengo (`refresh/`) |
| `data/` | `catalog-meta.json` (lista, relacie, acoperire, stare), `score-legacy.json` (arhiva le skoroskiri manuale depreciate), `flows.json` (fluxuri), `sources.json` + `source-health.json` (avre izvora), `transparenta.json` (audito + sastipen) |
| `docs/` | e specifikacia le zarfoskiri, e descoperire, o fluxuri, e suita čeri–vrama, o domenia, **o ghido le autorengo**, **e retrospektiva**, **o audito adversarial** |
| `tests/` | o testa le hubosko (Node + Chromium, e rețea blokime) |
| `ROADMAP.md` | so avela pala |

## Dokumentacia

- [O ghido le autorengo](docs/GHID-AUTORI.md): sar te phandes jek aplikacia (zarfo, dokazura, acoperire, relacie, izvora, kolektivne motora, obligatorne testa, skoro).
- [O zarfo FFF](docs/FFF-ENVELOPE.md) · [Descoperire](docs/DESCOPERIRE.md) · [Fluxuri](docs/FLUXURI.md) · [E suita čeri–vrama](docs/SUITA-CER-TIMP.md) · [Domenia](docs/DOMENII.md) · [Decizie le autoreskere](docs/DECIZII-AUTOR.md) · [Kompatibilitate le phurane browserenca](docs/COMPATIBILITATE.md)
- [E retrospektiva le etapengiri 0–8](docs/RETROSPECTIVA.md): so si hramome, so na, so si propusime te ankalel (sudime pe masurime datura).
- [O dikhipen le automatikane targume](docs/TRADUCERI-REVIZIE.md): so dikhel e mehanikani kontrola (`tools/traduceri-control.mjs`), so si ispravime, save fajluri ažutinen nativne vorbitorura · [sar te ispravis taj te markis „dikhlo katar <nav>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [O audito adversarial le Novembrioskoro 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): so si verifikime (150 aplikacie × 8 čhiba, dušmanikane stokurea, cikne ekrana, CSP, phuro motori simulime), so si arakhlo pe klase, le kazurea le sikavne, le limite taj sar te kerel pale (`tools/audit-adversarial.mjs`).

## Komande but užarde

```bash
# catalog: sincronizare și verificare (rădăcina cu depozitele aplicațiilor)
node tools/sync-catalog.mjs --root <apps> && node tools/sync-catalog.mjs --root <apps> --check
node fff-kit/build.mjs fixcsp index.html

# audit măsurat și sănătatea portofoliului
node tools/audit-run.mjs --root <apps> --out /tmp/audit7        # build, axe, teste, fapte statice
node tools/transparenta.mjs audit                                # scor pe aplicație + health + fișele din catalog
node tools/transparenta.mjs build && node tools/transparenta.mjs --check

# audit adversarial în browser (un depozit pe rând; rezultatele se agregă cu --summary)
node tools/audit-adversarial.mjs <depozit> --root <apps> --out /tmp/audit-adv && node tools/audit-adversarial.mjs --summary /tmp/audit-adv

# CSP: style-src fără 'unsafe-inline' (hash-uri pentru <style>, fără atribute style="…"; valorile dinamice prin CSSOM)
node tools/style-csp.mjs && node tools/style-csp.mjs --check

# sitemap: lastmod urmează conținutul paginilor (starea e în data/sitemap-state.json)
node tools/sitemap-lastmod.mjs && node tools/sitemap-lastmod.mjs --check

# surse externe
node --test tools/refresh/test.mjs
node tools/refresh/run.mjs --list

# testele hubului (pe rând; sunt lente în paralel)
node tools/make-fixtures.mjs --root <apps>                       # NU fără --root
for t in tests/*.test.mjs; do node $t || break; done
```

CI: `hub-test.yml` (katalogo, transparenca, offline, dokumentura), `refresh-test.yml` (parsera taj praga), `refresh.yml` (e periodikani neveskiri le izvorengiri; e rețea si xasnime numa kathe), `fff-check.yml` (workflow so šaj te xasnines but droma, vilikime katar le depozitura le aplikaciengere).

## Principie

Offline taj bi konto · clean-room · o datura armaren le xasnitorneske · konfirmacia angla sa so importo · čačipen kije xasnitori (o limite hramome pe lista) · oxto čhiba pe jek nivelo · MIT; numa Buy Me a Coffee.

Autori: Alexandru-Ionuț Chiuță (Alexio), personale nezavisime proiekte, na servicie vi jekhe institucijakere.
