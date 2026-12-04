# chiuta.ro: centrum aplikácií „bez hraníc”

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · **Slovenčina** · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Centrum zhromažďuje **161 aplikácií single-file** (samostatné stránky HTML, väčšinou offline) a 4 natívne programy (OSATURA, VERIGA, TEZAUR, LegatorOCR), ich spoločnú súpravu `fff-kit`, obálku `.fff.json`, prostredníctvom ktorej si odovzdávajú výsledky bez servera, a nástroje, ktoré držia všetko čestné: katalóg, audit, zdravie zdrojov. Bez účtu, bez telemetrie, bez reklám; licencia MIT; rozhranie v 8 jazykoch (ro, en, fr, it, es, pt, de, hu).

*Stručne po anglicky:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Čo tu nájdeš

| Cesta | Čo to je |
|---|---|
| `index.html` | katalóg (karty, karty s popisom, univerzálne vyhľadávanie, súhvezdie, plánovač „Povedz mi, čo máš urobiť”) |
| `demo/` | demo videá bez zvuku (skutočné záznamy obrazovky) s **titulkami a prepismi v 27 jazykoch** (preložené pomocou umelej inteligencie, bez revízie rodenými hovorcami; rozhranie na obraze zostáva v jazykoch aplikácií); `tools/demo-web/subs-extra.mjs` a `demo-i18n.mjs` ich znovu vytvárajú z `data/demo-i18n/` |
| `transparenta.html` | výsledky auditov, **zdravie portfólia**, **zmeraný audit** (skóre na aplikáciu), zdravie externých zdrojov; 8 jazykov |
| `fff-kit/` | spoločná súprava (CSP, dialóg „Transparentnosť”, záloha, i18n, p2p, sync, bridge…) a `build.mjs` |
| `tools/` | synchronizácia katalógu, spoločné motory `fff-*.js`, injektor obálky, audit (`audit-run.mjs`), adverzárna batéria (`audit-adversarial.mjs`), panel zdravia (`portfolio-health.mjs`), obnovovanie zdrojov (`refresh/`) |
| `data/` | `catalog-meta.json` (karty, vzťahy, pokrytie, stav), `score-legacy.json` (archív zastaraného ručného skóre), `flows.json` (toky), `sources.json` + `source-health.json` (externé zdroje), `transparenta.json` (audit + zdravie) |
| `docs/` | špecifikácia obálky, objavovanie, toky, súprava obloha–čas, domény, **príručka pre autorov**, **retrospektíva**, **adverzárny audit** |
| `tests/` | testy centra (Node + Chromium, sieť zablokovaná) |
| `ROADMAP.md` | čo bude ďalej |

## Dokumentácia

- [Príručka pre autorov](docs/GHID-AUTORI.md): ako pripojiť aplikáciu (obálka, dôkazy, pokrytie, vzťahy, zdroje, spoločné motory, povinné testy, skóre).
- [Obálka FFF](docs/FFF-ENVELOPE.md) · [Objavovanie](docs/DESCOPERIRE.md) · [Toky](docs/FLUXURI.md) · [Súprava obloha–čas](docs/SUITA-CER-TIMP.md) · [Domény](docs/DOMENII.md) · [Rozhodnutia autora](docs/DECIZII-AUTOR.md) · [Kompatibilita so starými prehliadačmi](docs/COMPATIBILITATE.md)
- [Retrospektíva etáp 0–8](docs/RETROSPECTIVA.md): čo sa použilo, čo nie, čo sa navrhuje odstrániť (posudzované podľa nameraných údajov).
- [Revízia automatických prekladov](docs/TRADUCERI-REVIZIE.md): čo overuje mechanická kontrola (`tools/traduceri-control.mjs`), čo sa opravilo, ktoré súbory čakajú na rodených hovorcov · [ako opraviť a označiť „skontroloval/a <meno>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [Adverzárny audit z novembra 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): čo sa overilo (150 aplikácií × 8 jazykov, nepriateľské úložisko, malé obrazovky, CSP, simulovaný starý motor), čo sa našlo podľa tried, poučné prípady, limity a ako to zopakovať (`tools/audit-adversarial.mjs`).

## Bežné príkazy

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

CI: `hub-test.yml` (katalóg, transparentnosť, offline, dokumenty), `refresh-test.yml` (parsery a prahy), `refresh.yml` (pravidelné obnovovanie zdrojov; sieť sa používa len tu), `fff-check.yml` (opakovane použiteľný workflow volaný repozitármi aplikácií).

## Zásady

Offline a bez účtu · clean-room · údaje zostávajú používateľovi · potvrdenie pred každým importom · čestnosť voči používateľovi (limity sú napísané na karte) · osem jazykov na rovnakej úrovni · MIT; iba Buy Me a Coffee.

Autor: Alexandru-Ionuț Chiuță (Alexio), nezávislé osobné projekty, nie služby nejakej inštitúcie.
