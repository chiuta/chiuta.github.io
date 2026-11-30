# chiuta.ro: чвориште апликација „без граница”

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · **Српски** · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Чвориште обједињује **161 апликацију single-file** (појединачне HTML странице, углавном офлајн) и 4 изворна програма (OSATURA, VERIGA, TEZAUR, LegatorOCR), њихов заједнички комплет `fff-kit`, коверат `.fff.json` преко кога једни другима предају резултате без сервера, и алате који све држе поштеним: каталог, ревизију, здравље извора. Без налога, без телеметрије, без реклама; MIT лиценца; интерфејс на 8 језика (ro, en, fr, it, es, pt, de, hu).

*Укратко на енглеском:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Шта овде налазиш

| Путања | Шта је то |
|---|---|
| `index.html` | каталог (картице, описи, универзална претрага, сазвежђе, планер „Реци ми шта имаш да урадиш”) |
| `demo/` | демонстрациони снимци без звука (прави снимци екрана) са **титловима и транскриптима на 27 језика** (преведено вештачком интелигенцијом, без ревизије изворних говорника; интерфејс на слици остаје на језицима апликација); `tools/demo-web/subs-extra.mjs` и `demo-i18n.mjs` их поново стварају из `data/demo-i18n/` |
| `transparenta.html` | резултати ревизија, **здравље портфолија**, **измерена ревизија** (оцена по апликацији), здравље спољних извора; 8 језика |
| `fff-kit/` | заједнички комплет (CSP, дијалог „Транспарентност”, резервна копија, i18n, p2p, sync, bridge…) и `build.mjs` |
| `tools/` | синхронизација каталога, заједнички мотори `fff-*.js`, инјектор коверта, ревизија (`audit-run.mjs`), супротстављена батерија тестова (`audit-adversarial.mjs`), табла здравља (`portfolio-health.mjs`), освежавање извора (`refresh/`) |
| `data/` | `catalog-meta.json` (описи, односи, покривеност, стање), `score-legacy.json` (архива застареле ручне оцене), `flows.json` (токови), `sources.json` + `source-health.json` (спољни извори), `transparenta.json` (ревизија + здравље) |
| `docs/` | спецификација коверта, откривање, токови, пакет небо–време, домени, **водич за ауторе**, **ретроспектива**, **супротстављена ревизија** |
| `tests/` | тестови чворишта (Node + Chromium, мрежа блокирана) |
| `ROADMAP.md` | шта следи |

## Документација

- [Водич за ауторе](docs/GHID-AUTORI.md): како повезати апликацију (коверат, докази, покривеност, односи, извори, заједнички мотори, обавезни тестови, оцена).
- [FFF коверат](docs/FFF-ENVELOPE.md) · [Откривање](docs/DESCOPERIRE.md) · [Токови](docs/FLUXURI.md) · [Пакет небо–време](docs/SUITA-CER-TIMP.md) · [Домени](docs/DOMENII.md) · [Одлуке аутора](docs/DECIZII-AUTOR.md) · [Компатибилност са старим прегледачима](docs/COMPATIBILITATE.md)
- [Ретроспектива етапа 0–8](docs/RETROSPECTIVA.md): шта је коришћено, шта није, шта се предлаже да се уклони (суд на основу измерених података).
- [Преглед аутоматских превода](docs/TRADUCERI-REVIZIE.md): шта проверава механичка контрола (`tools/traduceri-control.mjs`), шта је исправљено, које датотеке чекају изворне говорнике · [како се исправља и означава „прегледао/ла <име>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [Супротстављена ревизија из новембра 2026.](docs/AUDIT-ADVERSARIAL-2026-11.md): шта је проверено (150 апликација × 8 језика, непријатељско складиште, мали екрани, CSP, симулирани стари мотор), шта је пронађено по класама, поучни случајеви, ограничења и како се понавља (`tools/audit-adversarial.mjs`).

## Уобичајене команде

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

CI: `hub-test.yml` (каталог, транспарентност, офлајн, документи), `refresh-test.yml` (парсери и прагови), `refresh.yml` (периодично освежавање извора; мрежа се користи само овде), `fff-check.yml` (поновно употребљив workflow који позивају спремишта апликација).

## Принципи

Офлајн и без налога · clean-room · подаци остају кориснику · потврда пре сваког увоза · поштење према кориснику (ограничења су написана у опису) · осам језика на истом нивоу · MIT; само Buy Me a Coffee.

Аутор: Alexandru-Ionuț Chiuță (Alexio), независни лични пројекти, а не услуге неке институције.
