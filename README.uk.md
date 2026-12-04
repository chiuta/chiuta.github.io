# chiuta.ro: хаб застосунків «без кордонів»

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · **Українська** · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Хаб об’єднує **161 застосунок single-file** (окремі HTML-сторінки, здебільшого офлайн) і 4 нативні програми (OSATURA, VERIGA, TEZAUR, LegatorOCR), їхній спільний набір `fff-kit`, конверт `.fff.json`, через який вони передають один одному результати без сервера, та інструменти, що підтримують чесність усього: каталог, аудит, стан джерел. Без облікового запису, без телеметрії, без реклами; ліцензія MIT; інтерфейс 8 мовами (ro, en, fr, it, es, pt, de, hu).

*Коротко англійською:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Що тут є

| Шлях | Що це |
|---|---|
| `index.html` | каталог (картки, описи, універсальний пошук, сузір’я, планувальник «Скажи мені, що тобі треба зробити») |
| `demo/` | демонстраційні відео без звуку (справжні записи екрана) із **субтитрами та транскрипціями 27 мовами** (перекладені ШІ, без перевірки носіями мови; інтерфейс на зображенні залишається мовами застосунку); `tools/demo-web/subs-extra.mjs` і `demo-i18n.mjs` відтворюють їх із `data/demo-i18n/` |
| `transparenta.html` | результати аудитів, **стан портфеля**, **виміряний аудит** (оцінка для кожного застосунку), стан зовнішніх джерел; 8 мов |
| `fff-kit/` | спільний набір (CSP, діалог «Прозорість», резервна копія, i18n, p2p, sync, bridge…) і `build.mjs` |
| `tools/` | синхронізація каталогу, спільні рушії `fff-*.js`, інжектор конверта, аудит (`audit-run.mjs`), змагальна батарея тестів (`audit-adversarial.mjs`), панель стану (`portfolio-health.mjs`), оновлення джерел (`refresh/`) |
| `data/` | `catalog-meta.json` (описи, зв’язки, охоплення, стан), `score-legacy.json` (архів застарілої ручної оцінки), `flows.json` (потоки), `sources.json` + `source-health.json` (зовнішні джерела), `transparenta.json` (аудит + стан) |
| `docs/` | специфікація конверта, виявлення, потоки, набір «небо–час», домени, **посібник для авторів**, **ретроспектива**, **змагальний аудит** |
| `tests/` | тести хаба (Node + Chromium, мережа заблокована) |
| `ROADMAP.md` | що далі |

## Документація

- [Посібник для авторів](docs/GHID-AUTORI.md): як підключити застосунок (конверт, докази, охоплення, зв’язки, джерела, спільні рушії, обов’язкові тести, оцінка).
- [Конверт FFF](docs/FFF-ENVELOPE.md) · [Виявлення](docs/DESCOPERIRE.md) · [Потоки](docs/FLUXURI.md) · [Набір «небо–час»](docs/SUITA-CER-TIMP.md) · [Домени](docs/DOMENII.md) · [Рішення автора](docs/DECIZII-AUTOR.md) · [Сумісність зі старими браузерами](docs/COMPATIBILITATE.md)
- [Ретроспектива етапів 0–8](docs/RETROSPECTIVA.md): що використовувалося, що ні, що пропонується прибрати (за виміряними даними).
- [Перегляд автоматичних перекладів](docs/TRADUCERI-REVIZIE.md): що перевіряє механічний контроль (`tools/traduceri-control.mjs`), що виправлено, які файли чекають на носіїв мови · [як виправляти та позначати «переглянуто: <ім’я>»](docs/TRADUCERI-CONTRIBUTIE.md).
- [Змагальний аудит листопада 2026 року](docs/AUDIT-ADVERSARIAL-2026-11.md): що перевірено (150 застосунків × 8 мов, ворожі сховища, малі екрани, CSP, змодельований старий рушій), що знайдено за класами, повчальні випадки, обмеження та як це повторити (`tools/audit-adversarial.mjs`).

## Поширені команди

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

CI: `hub-test.yml` (каталог, прозорість, офлайн, документи), `refresh-test.yml` (парсери та пороги), `refresh.yml` (періодичне оновлення джерел; мережа використовується лише тут), `fff-check.yml` (багаторазовий workflow, який викликають репозиторії застосунків).

## Принципи

Офлайн і без облікового запису · clean-room · дані залишаються за користувачем · підтвердження перед будь-яким імпортом · чесність щодо користувача (обмеження вказано в описі) · вісім мов на одному рівні · MIT; лише Buy Me a Coffee.

Автор: Alexandru-Ionuț Chiuță (Alexio), незалежні особисті проєкти, а не послуги якоїсь установи.
