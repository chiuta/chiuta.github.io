# chiuta.ro: хаб апликацій „без гранїц“

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · **Русиньскый язык** · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Хаб зберає **161 апликацію single-file** (єдини HTML-сторінки, векшином офлайн) и 4 натівны проґрамы (OSATURA, VERIGA, TEZAUR, LegatorOCR), їх заєднічне шоре `fff-kit`, коверту `.fff.json`, през котру себе передавають резултаты без сервера, и орудя, цо дерьжа вшытко чесно: каталоґ, ревізію, здравя жридел. Без конта, без телеметрії, без реклам; ліцензія MIT; інтерфейс у 8 языках (ro, en, fr, it, es, pt, de, hu).

*English in short:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Цо ту найдеш

| Шлях | Цо то є |
|---|---|
| `index.html` | каталоґ (карты, лісты, універсална пошук, сузвізде, плановач „Повіджі ми, цо маш зробиц“) |
| `demo/` | демо-фільмы без звуку (справдзиви записы екрана) з **підпісами и транскрипціями у 27 языках** (переложены з помочу ШІ, без рідного ревідованя; інтерфейс на образе остава у языках апликації); `tools/demo-web/subs-extra.mjs` и `demo-i18n.mjs` їх знова ґенеруюц з `data/demo-i18n/` |
| `transparenta.html` | резултаты ревізій, **здравя портфоліа**, **змеране ревізія** (бал по апликації), здравя вонкашніх жридел; 8 языків |
| `fff-kit/` | заєднічне шоре (CSP, діялоґ „Транспарентносц“, запасна копія, i18n, p2p, sync, bridge…) и `build.mjs` |
| `tools/` | синхронізація каталоґу, заєднічны мотори `fff-*.js`, векладач коверты, ревізія (`audit-run.mjs`), супротна батерія (`audit-adversarial.mjs`), таблиця здравя (`portfolio-health.mjs`), обновліня жридел (`refresh/`) |
| `data/` | `catalog-meta.json` (лісты, звіскы, покритя, стан), `score-legacy.json` (архіва застарітого ручного балу), `flows.json` (токы), `sources.json` + `source-health.json` (вонкашні жридла), `transparenta.json` (ревізія + здравя) |
| `docs/` | специфікація коверты, одкрываня, токы, сюіта нєбо–час, домены, **порадник авторох**, **ретроспектива**, **супротна ревізія** |
| `tests/` | тесты хабу (Node + Chromium, заблокована сітка) |
| `ROADMAP.md` | цо слідує |

## Документація

- [Порадник авторох](docs/GHID-AUTORI.md): як звежеш апликацію (коверта, докази, покритя, звіскы, жридла, заєднічны мотори, обовязковы тесты, бал).
- [Коверта FFF](docs/FFF-ENVELOPE.md) · [Одкрыване](docs/DESCOPERIRE.md) · [Токы](docs/FLUXURI.md) · [Сюіта нєбо–час](docs/SUITA-CER-TIMP.md) · [Домены](docs/DOMENII.md) · [Рішеня автора](docs/DECIZII-AUTOR.md) · [Сумісносц зо старшыма переглядачами](docs/COMPATIBILITATE.md)
- [Ретроспектива етапів 0–8](docs/RETROSPECTIVA.md): цо ся хасновало, цо нє, цо ся предкладзе вывести (осуджене на основі змераных даных).
- [Ревізія автоматічных переложень](docs/TRADUCERI-REVIZIE.md): цо провіряє механічна контрола (`tools/traduceri-control.mjs`), цо ся справело, котры файлы чекають на рідных бисідників · [як справяш и означиш „ревідовал <імя>“](docs/TRADUCERI-CONTRIBUTIE.md).
- [Супротна ревізія з новембра 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): цо ся провірело (150 апликацій × 8 языків, вороже складоване, малы екраны, CSP, симулованый старый мотор), цо ся найшло по класах, поучны припады, граніцы и як ся повторяє (`tools/audit-adversarial.mjs`).

## Звычайны команды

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

CI: `hub-test.yml` (каталоґ, транспарентносц, офлайн, документы), `refresh-test.yml` (парсеры и прогы), `refresh.yml` (періодічне обновліня жридел; сітка ся хаснує лем ту), `fff-check.yml` (воркфлоу, цо ся дасть знова хасновац и котры волаю репозиторії апликацій).

## Принціпы

Офлайн и без конта · clean-room · дата зостаю хасновательови · потверджіня пред каждым імпортом · чесносц ку хасновательови (граніцы записаны на лісце) · осем языків на тей самей рівні · MIT; лем Buy Me a Coffee.

Автор: Alexandru-Ionuț Chiuță (Alexio), независны особны проекты, нє служобы якойсь інституції.
