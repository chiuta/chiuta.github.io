# chiuta.ro : le hub des applications « sans frontières »

[English](README.md) · [Română](README.ro.md) · **Français** · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Le hub rassemble **161 applications single-file** (pages HTML uniques, en grande partie hors ligne) et 4 programmes natifs (OSATURA, VERIGA, TEZAUR, LegatorOCR), leur kit commun `fff-kit`, l'enveloppe `.fff.json` par laquelle elles se transmettent leurs résultats sans serveur, et les outils qui gardent le tout honnête : le catalogue, l'audit, la santé des sources. Sans compte, sans télémétrie, sans publicité ; licence MIT ; interface en 8 langues (ro, en, fr, it, es, pt, de, hu).

*En bref, en anglais :* un hub pour 161 applications single-file sans pistage commercial (« trade-free », un seul fichier HTML chacune, en grande partie hors ligne) plus 4 programmes natifs, leur kit commun (`fff-kit`), l'enveloppe `.fff.json` qui leur permet de se transmettre des résultats sans serveur, et l'outillage qui garde le portefeuille honnête (synchronisation du catalogue, audit mesuré reproductible, surveillance de la santé des sources). Toute la documentation est d'abord en roumain ; l'interface de chaque application est en 8 langues.

## Ce que vous trouverez ici

| Chemin | Ce que c'est |
|---|---|
| `index.html` | le catalogue (cartes, fiches, recherche universelle, constellation, planificateur « Dis-moi ce que tu as à faire ») |
| `demo/` | courtes vidéos de démonstration sans son (enregistrements réels de l'écran) avec **sous-titres et transcriptions en 27 langues** (traduits par IA, sans relecture native ; l'interface visible à l'image reste dans les langues de l'application) ; `tools/demo-web/subs-extra.mjs` et `demo-i18n.mjs` les régénèrent à partir de `data/demo-i18n/` |
| `transparenta.html` | les résultats des audits, **la santé du portefeuille**, **l'audit mesuré** (score par application), la santé des sources externes ; 8 langues |
| `fff-kit/` | le kit commun (CSP, boîte de dialogue « Transparence », sauvegarde, i18n, p2p, sync, bridge…) et `build.mjs` |
| `tools/` | la synchronisation du catalogue, les moteurs communs `fff-*.js`, l'injecteur d'enveloppe, l'audit (`audit-run.mjs`), la batterie adversariale (`audit-adversarial.mjs`), le tableau de santé (`portfolio-health.mjs`), l'actualisation des sources (`refresh/`) |
| `data/` | `catalog-meta.json` (fiches, relations, couverture, état), `score-legacy.json` (archive du score manuel déprécié), `flows.json` (flux), `sources.json` + `source-health.json` (sources externes), `transparenta.json` (audit + santé) |
| `docs/` | la spécification de l'enveloppe, la découverte, les flux, la suite ciel–temps, les domaines, **le guide des auteurs**, **la rétrospective**, **l'audit adversarial** |
| `tests/` | les tests du hub (Node + Chromium, réseau bloqué) |
| `ROADMAP.md` | la suite |

## Documentation

- [Le guide des auteurs](docs/GHID-AUTORI.md) : comment connecter une application (enveloppe, preuves, couverture, relations, sources, moteurs communs, tests obligatoires, score).
- [L'enveloppe FFF](docs/FFF-ENVELOPE.md) · [Découverte](docs/DESCOPERIRE.md) · [Flux](docs/FLUXURI.md) · [La suite ciel–temps](docs/SUITA-CER-TIMP.md) · [Domaines](docs/DOMENII.md) · [Décisions de l'auteur](docs/DECIZII-AUTOR.md) · [Compatibilité avec les anciens navigateurs](docs/COMPATIBILITATE.md)
- [La rétrospective des étapes 0–8](docs/RETROSPECTIVA.md) : ce qui a été utilisé, ce qui ne l'a pas été, ce qu'on propose de retirer (jugé sur des données mesurées).
- [La révision des traductions automatiques](docs/TRADUCERI-REVIZIE.md) : ce que vérifie le contrôle mécanique (`tools/traduceri-control.mjs`), ce qui a été corrigé, quels fichiers attendent des locuteurs natifs · [comment corriger et marquer « révisé par <nom> »](docs/TRADUCERI-CONTRIBUTIE.md).
- [L'audit adversarial de novembre 2026](docs/AUDIT-ADVERSARIAL-2026-11.md) : ce qui a été vérifié (150 applications × 8 langues, stockage hostile, petits écrans, CSP, ancien moteur simulé), ce qui a été trouvé par classes, les cas instructifs, les limites et comment le répéter (`tools/audit-adversarial.mjs`).

## Commandes courantes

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

CI : `hub-test.yml` (catalogue, transparence, hors ligne, documents), `refresh-test.yml` (analyseurs et seuils), `refresh.yml` (actualisation périodique des sources ; le réseau n'est utilisé qu'ici), `fff-check.yml` (workflow réutilisable appelé par les dépôts des applications).

## Principes

Hors ligne et sans compte · clean-room · les données restent à l'utilisateur · confirmation avant tout import · honnêteté envers l'utilisateur (limites écrites sur la fiche) · huit langues au même niveau · MIT ; uniquement Buy Me a Coffee.

Auteur : Alexandru-Ionuț Chiuță (Alexio), projets personnels indépendants, et non des services d'une quelconque institution.
