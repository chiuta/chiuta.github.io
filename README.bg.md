# chiuta.ro: хъбът на приложенията „без граници”

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · **Български** · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Хъбът събира **161 приложения single-file** (единични HTML страници, предимно офлайн) и 4 нативни програми (OSATURA, VERIGA, TEZAUR, LegatorOCR), общия им комплект `fff-kit`, плика `.fff.json`, чрез който си предават резултати без сървър, и инструментите, които поддържат всичко честно: каталог, одит, състояние на източниците. Без акаунт, без телеметрия, без реклами; лиценз MIT; интерфейс на 8 езика (ro, en, fr, it, es, pt, de, hu).

*Накратко на английски:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Какво ще намериш тук

| Път | Какво представлява |
|---|---|
| `index.html` | каталогът (карти, описания, универсално търсене, съзвездие, планировчик „Кажи ми какво имаш да правиш”) |
| `demo/` | демонстрационни клипове без звук (истински записи на екрана) с **субтитри и транскрипции на 27 езика** (преведени с изкуствен интелект, без проверка от носители на езика; интерфейсът в картината остава на езиците на приложенията); `tools/demo-web/subs-extra.mjs` и `demo-i18n.mjs` ги възстановяват от `data/demo-i18n/` |
| `transparenta.html` | резултатите от одитите, **състоянието на портфолиото**, **измерения одит** (оценка за всяко приложение), състоянието на външните източници; 8 езика |
| `fff-kit/` | общият комплект (CSP, диалогът „Прозрачност”, резервно копие, i18n, p2p, sync, bridge…) и `build.mjs` |
| `tools/` | синхронизиране на каталога, общите двигатели `fff-*.js`, инжекторът на плика, одитът (`audit-run.mjs`), състезателната батерия от тестове (`audit-adversarial.mjs`), таблото за състоянието (`portfolio-health.mjs`), опресняването на източниците (`refresh/`) |
| `data/` | `catalog-meta.json` (описания, връзки, покритие, състояние), `score-legacy.json` (архив на отпадналата ръчна оценка), `flows.json` (потоци), `sources.json` + `source-health.json` (външни източници), `transparenta.json` (одит + състояние) |
| `docs/` | спецификацията на плика, откриване, потоци, комплектът небе–време, домейни, **ръководство за автори**, **ретроспектива**, **състезателен одит** |
| `tests/` | тестовете на хъба (Node + Chromium, мрежата е блокирана) |
| `ROADMAP.md` | какво следва |

## Документация

- [Ръководство за автори](docs/GHID-AUTORI.md): как да свържеш приложение (плик, доказателства, покритие, връзки, източници, общи двигатели, задължителни тестове, оценка).
- [Пликът FFF](docs/FFF-ENVELOPE.md) · [Откриване](docs/DESCOPERIRE.md) · [Потоци](docs/FLUXURI.md) · [Комплектът небе–време](docs/SUITA-CER-TIMP.md) · [Домейни](docs/DOMENII.md) · [Решения на автора](docs/DECIZII-AUTOR.md) · [Съвместимост със стари браузъри](docs/COMPATIBILITATE.md)
- [Ретроспектива на етапите 0–8](docs/RETROSPECTIVA.md): какво е използвано, какво не, какво се предлага да бъде премахнато (преценено по измерени данни).
- [Преглед на автоматичните преводи](docs/TRADUCERI-REVIZIE.md): какво проверява механичният контрол (`tools/traduceri-control.mjs`), какво е поправено, кои файлове чакат носители на езика · [как се поправя и се отбелязва „прегледано от <име>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [Състезателният одит от ноември 2026 г.](docs/AUDIT-ADVERSARIAL-2026-11.md): какво е проверено (150 приложения × 8 езика, враждебно хранилище, малки екрани, CSP, симулиран стар двигател), какво е намерено по класове, поучителни случаи, ограничения и как се повтаря (`tools/audit-adversarial.mjs`).

## Често използвани команди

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

CI: `hub-test.yml` (каталог, прозрачност, офлайн, документи), `refresh-test.yml` (парсери и прагове), `refresh.yml` (периодично опресняване на източниците; мрежата се използва само тук), `fff-check.yml` (повторно използваем workflow, извикван от хранилищата на приложенията).

## Принципи

Офлайн и без акаунт · clean-room · данните остават на потребителя · потвърждение преди всеки импорт · честност към потребителя (ограниченията са записани в описанието) · осем езика на едно и също ниво · MIT; само Buy Me a Coffee.

Автор: Alexandru-Ionuț Chiuță (Alexio), независими лични проекти, а не услуги на някоя институция.
