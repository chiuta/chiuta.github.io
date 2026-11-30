# chiuta.ro: хаб приложений «без границ»

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · **Русский** · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Хаб объединяет **161 приложение single-file** (отдельные HTML-страницы, в основном офлайн) и 4 нативные программы (OSATURA, VERIGA, TEZAUR, LegatorOCR), их общий набор `fff-kit`, конверт `.fff.json`, с помощью которого они передают друг другу результаты без сервера, и инструменты, которые поддерживают честность всего целого: каталог, аудит, состояние источников. Без учётной записи, без телеметрии, без рекламы; лицензия MIT; интерфейс на 8 языках (ro, en, fr, it, es, pt, de, hu).

*Кратко по-английски:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Что здесь есть

| Путь | Что это |
|---|---|
| `index.html` | каталог (карточки, описания, универсальный поиск, созвездие, планировщик «Скажи, что тебе нужно сделать») |
| `demo/` | демонстрационные видео без звука (настоящие записи экрана) с **субтитрами и транскрипциями на 27 языках** (переведены с помощью ИИ, без проверки носителями языка; интерфейс на изображении остаётся на языках приложений); `tools/demo-web/subs-extra.mjs` и `demo-i18n.mjs` воссоздают их из `data/demo-i18n/` |
| `transparenta.html` | результаты аудитов, **состояние портфеля**, **измеренный аудит** (оценка по каждому приложению), состояние внешних источников; 8 языков |
| `fff-kit/` | общий набор (CSP, диалог «Прозрачность», резервная копия, i18n, p2p, sync, bridge…) и `build.mjs` |
| `tools/` | синхронизация каталога, общие движки `fff-*.js`, инжектор конверта, аудит (`audit-run.mjs`), состязательная батарея тестов (`audit-adversarial.mjs`), панель состояния (`portfolio-health.mjs`), обновление источников (`refresh/`) |
| `data/` | `catalog-meta.json` (описания, связи, охват, состояние), `score-legacy.json` (архив устаревшей ручной оценки), `flows.json` (потоки), `sources.json` + `source-health.json` (внешние источники), `transparenta.json` (аудит + состояние) |
| `docs/` | спецификация конверта, обнаружение, потоки, набор «небо–время», домены, **руководство для авторов**, **ретроспектива**, **состязательный аудит** |
| `tests/` | тесты хаба (Node + Chromium, сеть заблокирована) |
| `ROADMAP.md` | что дальше |

## Документация

- [Руководство для авторов](docs/GHID-AUTORI.md): как подключить приложение (конверт, доказательства, охват, связи, источники, общие движки, обязательные тесты, оценка).
- [Конверт FFF](docs/FFF-ENVELOPE.md) · [Обнаружение](docs/DESCOPERIRE.md) · [Потоки](docs/FLUXURI.md) · [Набор «небо–время»](docs/SUITA-CER-TIMP.md) · [Домены](docs/DOMENII.md) · [Решения автора](docs/DECIZII-AUTOR.md) · [Совместимость со старыми браузерами](docs/COMPATIBILITATE.md)
- [Ретроспектива этапов 0–8](docs/RETROSPECTIVA.md): что использовалось, что нет, что предлагается убрать (по измеренным данным).
- [Проверка автоматических переводов](docs/TRADUCERI-REVIZIE.md): что проверяет механический контроль (`tools/traduceri-control.mjs`), что исправлено, какие файлы ждут носителей языка · [как исправлять и отмечать «проверено: <имя>»](docs/TRADUCERI-CONTRIBUTIE.md).
- [Состязательный аудит ноября 2026 года](docs/AUDIT-ADVERSARIAL-2026-11.md): что проверено (150 приложений × 8 языков, враждебное хранилище, малые экраны, CSP, имитированный старый движок), что найдено по классам, поучительные случаи, ограничения и как это повторить (`tools/audit-adversarial.mjs`).

## Часто используемые команды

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

CI: `hub-test.yml` (каталог, прозрачность, офлайн, документы), `refresh-test.yml` (парсеры и пороги), `refresh.yml` (периодическое обновление источников; сеть используется только здесь), `fff-check.yml` (повторно используемый workflow, вызываемый репозиториями приложений).

## Принципы

Офлайн и без учётной записи · clean-room · данные остаются у пользователя · подтверждение перед любым импортом · честность перед пользователем (ограничения указаны в описании) · восемь языков на одном уровне · MIT; только Buy Me a Coffee.

Автор: Alexandru-Ionuț Chiuță (Alexio), независимые личные проекты, а не услуги какого-либо учреждения.
