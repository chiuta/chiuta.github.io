# chiuta.ro: the hub of the “without borders” apps

**English** · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

The hub gathers **161 single-file apps** (single HTML pages, mostly offline) and 4 native programs (OSATURA, VERIGA, TEZAUR, LegatorOCR), their shared kit `fff-kit`, the `.fff.json` envelope through which they pass results to each other without a server, and the tools that keep everything honest: the catalog, the audit, source health. No account, no telemetry, no ads; MIT licence; interface in 8 languages (ro, en, fr, it, es, pt, de, hu).

*English in short:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## What you will find here

| Path | What it is |
|---|---|
| `index.html` | the catalog (cards, profile sheets, universal search, constellation, the “Tell me what you need to do” planner) |
| `demo/` | silent demo videos (real screen recordings) with **subtitles and transcripts in 27 languages** (AI-translated, without native review; the interface shown on screen stays in the apps' own languages); `tools/demo-web/subs-extra.mjs` and `demo-i18n.mjs` regenerate them from `data/demo-i18n/` |
| `transparenta.html` | audit results, **portfolio health**, the **measured audit** (score per app), health of external sources; 8 languages |
| `fff-kit/` | the shared kit (CSP, the “Transparency” dialog, backup, i18n, p2p, sync, bridge…) and `build.mjs` |
| `tools/` | catalog synchronisation, the shared `fff-*.js` engines, the envelope injector, the audit (`audit-run.mjs`), the adversarial battery (`audit-adversarial.mjs`), the health dashboard (`portfolio-health.mjs`), source refresh (`refresh/`) |
| `data/` | `catalog-meta.json` (profile sheets, relations, coverage, status), `score-legacy.json` (archive of the deprecated manual score), `flows.json` (flows), `sources.json` + `source-health.json` (external sources), `transparenta.json` (audit + health) |
| `docs/` | envelope specification, discovery, flows, the sky–time suite, domains, the **authors' guide**, the **retrospective**, the **adversarial audit** |
| `tests/` | the hub's tests (Node + Chromium, network blocked) |
| `ROADMAP.md` | what comes next |

## Documentation

- [Authors' guide](docs/GHID-AUTORI.md): how to connect an app (envelope, evidence, coverage, relations, sources, shared engines, mandatory tests, the score).
- [The FFF envelope](docs/FFF-ENVELOPE.md) · [Discovery](docs/DESCOPERIRE.md) · [Flows](docs/FLUXURI.md) · [The sky–time suite](docs/SUITA-CER-TIMP.md) · [Domains](docs/DOMENII.md) · [Author's decisions](docs/DECIZII-AUTOR.md) · [Compatibility with old browsers](docs/COMPATIBILITATE.md)
- [Retrospective of stages 0–8](docs/RETROSPECTIVA.md): what was used, what was not, what is proposed for removal (judged on measured data).
- [Review of the machine translations](docs/TRADUCERI-REVIZIE.md): what the mechanical check (`tools/traduceri-control.mjs`) verifies, what was corrected, which files are awaiting native speakers · [how to correct and mark “reviewed by <name>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [The adversarial audit of November 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): what was verified (150 apps × 8 languages, hostile storage, small screens, CSP, simulated old engine), what was found by class, the instructive cases, the limits and how to repeat it (`tools/audit-adversarial.mjs`).

## Common commands

```bash
# catalog: synchronisation and check (the root holding the apps' repositories)
node tools/sync-catalog.mjs --root <apps> && node tools/sync-catalog.mjs --root <apps> --check
node fff-kit/build.mjs fixcsp index.html

# measured audit and portfolio health
node tools/audit-run.mjs --root <apps> --out /tmp/audit7        # build, axe, tests, static facts
node tools/transparenta.mjs audit                                # score per app + health + catalog sheets
node tools/transparenta.mjs build && node tools/transparenta.mjs --check

# adversarial audit in the browser (one repository at a time; results are aggregated with --summary)
node tools/audit-adversarial.mjs <depozit> --root <apps> --out /tmp/audit-adv && node tools/audit-adversarial.mjs --summary /tmp/audit-adv

# CSP: style-src without 'unsafe-inline' (hashes for <style>, no style="…" attributes; dynamic values via CSSOM)
node tools/style-csp.mjs && node tools/style-csp.mjs --check

# sitemap: lastmod follows the pages' content (state is kept in data/sitemap-state.json)
node tools/sitemap-lastmod.mjs && node tools/sitemap-lastmod.mjs --check

# external sources
node --test tools/refresh/test.mjs
node tools/refresh/run.mjs --list

# the hub's tests (one at a time; they are slow in parallel)
node tools/make-fixtures.mjs --root <apps>                       # NOT without --root
for t in tests/*.test.mjs; do node $t || break; done
```

CI: `hub-test.yml` (catalog, transparency, offline, documents), `refresh-test.yml` (parsers and thresholds), `refresh.yml` (periodic refresh of the sources; the network is used only here), `fff-check.yml` (reusable workflow called by the apps' repositories).

## Principles

Offline and without an account · clean-room · the data stays the user's own · confirmation before any import · honesty towards the user (limits written on the profile sheet) · eight languages at the same level · MIT; only Buy Me a Coffee.

Author: Alexandru-Ionuț Chiuță (Alexio), independent personal projects, not services of any institution.
