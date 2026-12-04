# chiuta.ro: la nabo de la aplikaĵoj „sen landlimoj“

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · **Esperanto** · [Latina](README.la.md)

La nabo kolektas **161 aplikaĵojn single-file** (unuopaj HTML-paĝoj, plejparte senretaj) kaj 4 denaskajn programojn (OSATURA, VERIGA, TEZAUR, LegatorOCR), ilian komunan ilaron `fff-kit`, la koverton `.fff.json`, per kiu ili interŝanĝas rezultojn sen servilo, kaj la ilojn, kiuj tenas ĉion honesta: la katalogon, la revizion, la sanon de la fontoj. Sen konto, sen telemetrio, sen reklamoj; licenco MIT; interfaco en 8 lingvoj (ro, en, fr, it, es, pt, de, hu).

*English in short:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Kion vi trovos ĉi tie

| Vojo | Kio ĝi estas |
|---|---|
| `index.html` | la katalogo (kartoj, fiŝoj, universala serĉo, konstelacio, planilo „Diru al mi, kion vi devas fari“) |
| `demo/` | senbruaj demonstraj filmetoj (realaj ekranregistraĵoj) kun **subtekstoj kaj transskriboj en 27 lingvoj** (tradukitaj per AI, sen revizio de denaskuloj; la interfaco en la bildo restas en la lingvoj de la aplikaĵo); `tools/demo-web/subs-extra.mjs` kaj `demo-i18n.mjs` regeneras ilin el `data/demo-i18n/` |
| `transparenta.html` | la rezultoj de la revizioj, **la sano de la portfolio**, **la mezurita revizio** (poentaro por aplikaĵo), la sano de la eksteraj fontoj; 8 lingvoj |
| `fff-kit/` | la komuna ilaro (CSP, la dialogo „Travidebleco“, rezerva kopio, i18n, p2p, sync, bridge…) kaj `build.mjs` |
| `tools/` | sinkronigo de la katalogo, la komunaj motoroj `fff-*.js`, la koverta enigilo, la revizio (`audit-run.mjs`), la kontraŭula baterio (`audit-adversarial.mjs`), la sana tabulo (`portfolio-health.mjs`), refreŝigo de la fontoj (`refresh/`) |
| `data/` | `catalog-meta.json` (fiŝoj, rilatoj, kovro, stato), `score-legacy.json` (arkivo de la malvalidigita permana poentaro), `flows.json` (fluoj), `sources.json` + `source-health.json` (eksteraj fontoj), `transparenta.json` (revizio + sano) |
| `docs/` | la specifo de la koverto, malkovro, fluoj, la serio ĉielo–tempo, domajnoj, **la gvidilo por aŭtoroj**, **la retrospektivo**, **la kontraŭula revizio** |
| `tests/` | la testoj de la nabo (Node + Chromium, bloktita reto) |
| `ROADMAP.md` | kio venos |

## Dokumentaro

- [La gvidilo por aŭtoroj](docs/GHID-AUTORI.md): kiel konekti aplikaĵon (koverto, pruvoj, kovro, rilatoj, fontoj, komunaj motoroj, deviga testado, poentaro).
- [La koverto FFF](docs/FFF-ENVELOPE.md) · [Malkovro](docs/DESCOPERIRE.md) · [Fluoj](docs/FLUXURI.md) · [La serio ĉielo–tempo](docs/SUITA-CER-TIMP.md) · [Domajnoj](docs/DOMENII.md) · [Decidoj de la aŭtoro](docs/DECIZII-AUTOR.md) · [Kongruo kun malnovaj retumiloj](docs/COMPATIBILITATE.md)
- [La retrospektivo de la etapoj 0–8](docs/RETROSPECTIVA.md): kio estis uzata, kio ne, kio estas proponata por forigo (juĝite laŭ mezuritaj datumoj).
- [Revizio de la aŭtomataj tradukoj](docs/TRADUCERI-REVIZIE.md): kion kontrolas la mekanika kontrolo (`tools/traduceri-control.mjs`), kio estis korektita, kiuj dosieroj atendas denaskajn parolantojn · [kiel korekti kaj marki „reviziita de <nomo>“](docs/TRADUCERI-CONTRIBUTIE.md).
- [La kontraŭula revizio de novembro 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): kio estis kontrolita (150 aplikaĵoj × 8 lingvoj, malamika konservado, malgrandaj ekranoj, CSP, imitita malnova motoro), kio estis trovita laŭ klasoj, instruaj kazoj, limoj kaj kiel ripeti ĝin (`tools/audit-adversarial.mjs`).

## Ordinaraj komandoj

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

CI: `hub-test.yml` (katalogo, travidebleco, senrete, dokumentoj), `refresh-test.yml` (analiziloj kaj sojloj), `refresh.yml` (perioda refreŝigo de la fontoj; la reto estas uzata nur ĉi tie), `fff-check.yml` (reuzebla workflow alvokata de la deponejoj de la aplikaĵoj).

## Principoj

Senrete kaj sen konto · clean-room · la datumoj restas de la uzanto · konfirmo antaŭ ĉiu importo · honesteco al la uzanto (limoj skribitaj sur la fiŝo) · ok lingvoj sur la sama nivelo · MIT; nur Buy Me a Coffee.

Aŭtoro: Alexandru-Ionuț Chiuță (Alexio), sendependaj personaj projektoj, ne servoj de iu ajn institucio.
