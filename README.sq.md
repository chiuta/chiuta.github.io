# chiuta.ro: qendra e aplikacioneve „pa kufij“

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · **Shqip** · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Qendra mbledh **161 aplikacione single-file** (faqe të vetme HTML, kryesisht offline) dhe 4 programe native (OSATURA, VERIGA, TEZAUR, LegatorOCR), kitin e tyre të përbashkët `fff-kit`, zarfin `.fff.json` përmes të cilit ndajnë rezultate pa server, dhe mjetet që e mbajnë gjithçka të ndershme: katalogun, auditimin, shëndetin e burimeve. Pa llogari, pa telemetri, pa reklama; licencë MIT; ndërfaqe në 8 gjuhë (ro, en, fr, it, es, pt, de, hu).

*English in short:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Çfarë gjen këtu

| Rruga | Çfarë është |
|---|---|
| `index.html` | katalogu (karta, fletë, kërkim universal, yjësi, planifikuesi „Më thuaj çfarë ke për të bërë“) |
| `demo/` | video demo pa zë (regjistrime reale të ekranit) me **titra dhe transkriptime në 27 gjuhë** (përkthyer me IA, pa rishikim nga folës amtarë; ndërfaqja në figurë mbetet në gjuhët e aplikacionit); `tools/demo-web/subs-extra.mjs` dhe `demo-i18n.mjs` i rigjenerojnë nga `data/demo-i18n/` |
| `transparenta.html` | rezultatet e auditimeve, **shëndeti i portofolit**, **auditimi i matur** (pikë për aplikacion), shëndeti i burimeve të jashtme; 8 gjuhë |
| `fff-kit/` | kiti i përbashkët (CSP, dialogu „Transparenca“, kopja rezervë, i18n, p2p, sync, bridge…) dhe `build.mjs` |
| `tools/` | sinkronizimi i katalogut, motorët e përbashkët `fff-*.js`, injektuesi i zarfit, auditimi (`audit-run.mjs`), bateria kundërshtare (`audit-adversarial.mjs`), tabloja e shëndetit (`portfolio-health.mjs`), rifreskimi i burimeve (`refresh/`) |
| `data/` | `catalog-meta.json` (fletë, marrëdhënie, mbulim, gjendje), `score-legacy.json` (arkivi i pikës manuale të zhvlerësuar), `flows.json` (rrjedha), `sources.json` + `source-health.json` (burime të jashtme), `transparenta.json` (auditim + shëndet) |
| `docs/` | specifikimi i zarfit, zbulimi, rrjedhat, suita qiell–kohë, domenet, **udhëzuesi i autorëve**, **retrospektiva**, **auditimi kundërshtar** |
| `tests/` | testet e qendrës (Node + Chromium, rrjeti i bllokuar) |
| `ROADMAP.md` | çfarë vjen më pas |

## Dokumentacioni

- [Udhëzuesi i autorëve](docs/GHID-AUTORI.md): si lidh një aplikacion (zarf, prova, mbulim, marrëdhënie, burime, motorë të përbashkët, teste të detyrueshme, pikëzimi).
- [Zarfi FFF](docs/FFF-ENVELOPE.md) · [Zbulimi](docs/DESCOPERIRE.md) · [Rrjedhat](docs/FLUXURI.md) · [Suita qiell–kohë](docs/SUITA-CER-TIMP.md) · [Domenet](docs/DOMENII.md) · [Vendimet e autorit](docs/DECIZII-AUTOR.md) · [Përputhshmëria me shfletuesit e vjetër](docs/COMPATIBILITATE.md)
- [Retrospektiva e etapave 0–8](docs/RETROSPECTIVA.md): çfarë është përdorur, çfarë jo, çfarë propozohet të hiqet (gjykuar mbi të dhëna të matura).
- [Rishikimi i përkthimeve automatike](docs/TRADUCERI-REVIZIE.md): çfarë kontrollon kontrolli mekanik (`tools/traduceri-control.mjs`), çfarë u korrigjua, cilat skedarë presin folës amtarë · [si korrigjon dhe shënon „rishikuar nga <emri>“](docs/TRADUCERI-CONTRIBUTIE.md).
- [Auditimi kundërshtar i nëntorit 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): çfarë u verifikua (150 aplikacione × 8 gjuhë, ruajtje armiqësore, ekrane të vegjël, CSP, motor i vjetër i simuluar), çfarë u gjet sipas klasave, rastet mësimdhënëse, kufijtë dhe si përsëritet (`tools/audit-adversarial.mjs`).

## Komanda të zakonshme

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

CI: `hub-test.yml` (katalogu, transparenca, offline, dokumentet), `refresh-test.yml` (parsuesit dhe pragjet), `refresh.yml` (rifreskimi periodik i burimeve; rrjeti përdoret vetëm këtu), `fff-check.yml` (workflow i ripërdorshëm i thirrur nga depot e aplikacioneve).

## Parime

Offline dhe pa llogari · clean-room · të dhënat mbeten të përdoruesit · konfirmim para çdo importi · ndershmëri ndaj përdoruesit (kufijtë të shkruar në fletë) · tetë gjuhë në të njëjtin nivel · MIT; vetëm Buy Me a Coffee.

Autori: Alexandru-Ionuț Chiuță (Alexio), projekte personale të pavarura, jo shërbime të ndonjë institucioni.
