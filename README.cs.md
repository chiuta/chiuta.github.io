# chiuta.ro: centrum aplikací „bez hranic”

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · **Čeština** · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Centrum sdružuje **161 aplikací single-file** (samostatné stránky HTML, převážně offline) a 4 nativní programy (OSATURA, VERIGA, TEZAUR, LegatorOCR), jejich společnou sadu `fff-kit`, obálku `.fff.json`, kterou si předávají výsledky bez serveru, a nástroje, které drží všechno poctivé: katalog, audit, zdraví zdrojů. Bez účtu, bez telemetrie, bez reklam; licence MIT; rozhraní v 8 jazycích (ro, en, fr, it, es, pt, de, hu).

*Stručně anglicky:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Co tu najdeš

| Cesta | Co to je |
|---|---|
| `index.html` | katalog (karty, listy, univerzální vyhledávání, souhvězdí, plánovač „Řekni mi, co máš udělat”) |
| `demo/` | demo videa bez zvuku (skutečné záznamy obrazovky) s **titulky a přepisy ve 27 jazycích** (přeloženo umělou inteligencí, bez revize rodilými mluvčími; rozhraní v obraze zůstává v jazycích aplikací); `tools/demo-web/subs-extra.mjs` a `demo-i18n.mjs` je znovu vytvářejí z `data/demo-i18n/` |
| `transparenta.html` | výsledky auditů, **zdraví portfolia**, **změřený audit** (skóre na aplikaci), zdraví externích zdrojů; 8 jazyků |
| `fff-kit/` | společná sada (CSP, dialog „Transparentnost”, záloha, i18n, p2p, sync, bridge…) a `build.mjs` |
| `tools/` | synchronizace katalogu, společné motory `fff-*.js`, injektor obálky, audit (`audit-run.mjs`), adverzární baterie testů (`audit-adversarial.mjs`), panel zdraví (`portfolio-health.mjs`), obnovování zdrojů (`refresh/`) |
| `data/` | `catalog-meta.json` (listy, vztahy, pokrytí, stav), `score-legacy.json` (archiv zastaralého ručního skóre), `flows.json` (toky), `sources.json` + `source-health.json` (externí zdroje), `transparenta.json` (audit + zdraví) |
| `docs/` | specifikace obálky, objevování, toky, sada obloha–čas, domény, **příručka pro autory**, **retrospektiva**, **adverzární audit** |
| `tests/` | testy centra (Node + Chromium, síť zablokována) |
| `ROADMAP.md` | co bude dál |

## Dokumentace

- [Příručka pro autory](docs/GHID-AUTORI.md): jak připojit aplikaci (obálka, důkazy, pokrytí, vztahy, zdroje, společné motory, povinné testy, skóre).
- [Obálka FFF](docs/FFF-ENVELOPE.md) · [Objevování](docs/DESCOPERIRE.md) · [Toky](docs/FLUXURI.md) · [Sada obloha–čas](docs/SUITA-CER-TIMP.md) · [Domény](docs/DOMENII.md) · [Rozhodnutí autora](docs/DECIZII-AUTOR.md) · [Kompatibilita se starými prohlížeči](docs/COMPATIBILITATE.md)
- [Retrospektiva etap 0–8](docs/RETROSPECTIVA.md): co se používalo, co ne, co se navrhuje odstranit (posuzováno podle naměřených dat).
- [Revize automatických překladů](docs/TRADUCERI-REVIZIE.md): co ověřuje mechanická kontrola (`tools/traduceri-control.mjs`), co bylo opraveno, které soubory čekají na rodilé mluvčí · [jak opravit a označit „zkontroloval/a <jméno>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [Adverzární audit z listopadu 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): co se ověřilo (150 aplikací × 8 jazyků, nepřátelské úložiště, malé obrazovky, CSP, simulovaný starý motor), co se našlo podle tříd, poučné případy, meze a jak to zopakovat (`tools/audit-adversarial.mjs`).

## Běžné příkazy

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

CI: `hub-test.yml` (katalog, transparentnost, offline, dokumenty), `refresh-test.yml` (parsery a prahy), `refresh.yml` (pravidelné obnovování zdrojů; síť se používá jen zde), `fff-check.yml` (opakovaně použitelný workflow volaný repozitáři aplikací).

## Zásady

Offline a bez účtu · clean-room · data zůstávají uživateli · potvrzení před každým importem · poctivost vůči uživateli (meze jsou napsány v listu) · osm jazyků na stejné úrovni · MIT; pouze Buy Me a Coffee.

Autor: Alexandru-Ionuț Chiuță (Alexio), nezávislé osobní projekty, nikoli služby nějaké instituce.
