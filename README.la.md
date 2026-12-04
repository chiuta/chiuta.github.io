# chiuta.ro: centrum applicationum „sine finibus“

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · **Latina**

Centrum **161 applicationes single-file** (paginas HTML singulas, plerumque sine rete) et 4 programmata nativa (OSATURA, VERIGA, TEZAUR, LegatorOCR) colligit, instrumentarium eorum commune `fff-kit`, involucrum `.fff.json`, quo sine servitore inter se eventa tradunt, et instrumenta quae omnia sincera servant: catalogum, inspectionem, valetudinem fontium. Sine ratione, sine telemetria, sine publicitate; licentia MIT; interfacies in 8 linguis (ro, en, fr, it, es, pt, de, hu).

*English in short:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Quid hic invenies

| Via | Quid sit |
|---|---|
| `index.html` | catalogus (tabellae, fasciculi, quaestio universalis, sidus, instrumentum disponendi „Dic mihi quid agendum habeas“) |
| `demo/` | pellicula demonstrativae sine sono (vera tabulae exhibentis exempla) cum **subtitulis et transcriptionibus in 27 linguis** (arte artificiali translatis, sine recognitione a loquentibus nativis; interfacies in imagine in linguis applicationis manet); `tools/demo-web/subs-extra.mjs` et `demo-i18n.mjs` ea ex `data/demo-i18n/` regenerant |
| `transparenta.html` | eventa inspectionum, **valetudo portfolii**, **inspectio mensurata** (pretium per applicationem), valetudo fontium externorum; 8 linguae |
| `fff-kit/` | instrumentarium commune (CSP, dialogus „Perspicuitas“, exemplar subsidiarium, i18n, p2p, sync, bridge…) et `build.mjs` |
| `tools/` | synchronizatio catalogi, machinae communes `fff-*.js`, involucri insertor, inspectio (`audit-run.mjs`), series adversaria (`audit-adversarial.mjs`), tabula valetudinis (`portfolio-health.mjs`), renovatio fontium (`refresh/`) |
| `data/` | `catalog-meta.json` (fasciculi, relationes, tegumentum, status), `score-legacy.json` (tabularium pretii manualis desiti), `flows.json` (fluxus), `sources.json` + `source-health.json` (fontes externi), `transparenta.json` (inspectio + valetudo) |
| `docs/` | specificatio involucri, inventio, fluxus, series caelum–tempus, regiones, **ductor auctorum**, **retrospectio**, **inspectio adversaria** |
| `tests/` | probationes centri (Node + Chromium, rete obstructum) |
| `ROADMAP.md` | quid sequatur |

## Documenta

- [Ductor auctorum](docs/GHID-AUTORI.md): quomodo applicationem coniungas (involucrum, probationes, tegumentum, relationes, fontes, machinae communes, probationes necessariae, pretium).
- [Involucrum FFF](docs/FFF-ENVELOPE.md) · [Inventio](docs/DESCOPERIRE.md) · [Fluxus](docs/FLUXURI.md) · [Series caelum–tempus](docs/SUITA-CER-TIMP.md) · [Regiones](docs/DOMENII.md) · [Decreta auctoris](docs/DECIZII-AUTOR.md) · [Compatibilitas cum navigatoribus veteribus](docs/COMPATIBILITATE.md)
- [Retrospectio graduum 0–8](docs/RETROSPECTIVA.md): quid adhibitum sit, quid non, quid removendum proponatur (ex datis mensuratis iudicatum).
- [Recognitio translationum automaticarum](docs/TRADUCERI-REVIZIE.md): quid mechanicum examen (`tools/traduceri-control.mjs`) probet, quid correctum sit, quae fasciculi loquentes nativos exspectent · [quomodo corrigas et notes „recognitum a <nomine>“](docs/TRADUCERI-CONTRIBUTIE.md).
- [Inspectio adversaria mensis Novembris 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): quid probatum sit (150 applicationes × 8 linguae, repositio hostilis, parvae tabulae, CSP, machina vetus simulata), quid per classes inventum sit, casus instructivi, limites et quomodo repetatur (`tools/audit-adversarial.mjs`).

## Mandata usitata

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

CI: `hub-test.yml` (catalogus, perspicuitas, sine rete, documenta), `refresh-test.yml` (analyzatores et limina), `refresh.yml` (renovatio periodica fontium; rete hic solum adhibetur), `fff-check.yml` (workflow iterum adhibendum, quod ab depositis applicationum vocatur).

## Principia

Sine rete et sine ratione · clean-room · data usoris manent · confirmatio ante omnem importationem · sinceritas erga usorem (limites in fasciculo scripti) · octo linguae eodem gradu · MIT; solum Buy Me a Coffee.

Auctor: Alexandru-Ionuț Chiuță (Alexio), incepta personalia independentia, non servitia alicuius institutionis.
