# chiuta.ro: средиште на апликациите „без граници“

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · **Македонски** · [Esperanto](README.eo.md) · [Latina](README.la.md)

Средиштето собира **161 апликација single-file** (единечни HTML-страници, најчесто офлајн) и 4 природни програми (OSATURA, VERIGA, TEZAUR, LegatorOCR), нивниот заеднички комплет `fff-kit`, пликот `.fff.json` преку кој си предаваат резултати без сервер, и алатките што сѐ одржуваат чесно: каталогот, ревизијата, здравјето на изворите. Без сметка, без телеметрија, без реклами; лиценца MIT; интерфејс на 8 јазици (ro, en, fr, it, es, pt, de, hu).

*English in short:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Што ќе најдете овде

| Патека | Што е |
|---|---|
| `index.html` | каталогот (картички, листови, универзално пребарување, соѕвездие, планерот „Кажи ми што имаш да направиш“) |
| `demo/` | демо-видеа без звук (вистински снимки на екранот) со **титлови и транскрипти на 27 јазици** (преведени со ВИ, без преглед од мајчин говорител; интерфејсот на сликата останува на јазиците на апликацијата); `tools/demo-web/subs-extra.mjs` и `demo-i18n.mjs` ги регенерираат од `data/demo-i18n/` |
| `transparenta.html` | резултатите од ревизиите, **здравјето на портфолиото**, **измерената ревизија** (оценка по апликација), здравјето на надворешните извори; 8 јазици |
| `fff-kit/` | заедничкиот комплет (CSP, дијалогот „Транспарентност“, резервна копија, i18n, p2p, sync, bridge…) и `build.mjs` |
| `tools/` | синхронизацијата на каталогот, заедничките мотори `fff-*.js`, инјекторот на плик, ревизијата (`audit-run.mjs`), спротивставената батерија (`audit-adversarial.mjs`), таблото за здравје (`portfolio-health.mjs`), освежувањето на изворите (`refresh/`) |
| `data/` | `catalog-meta.json` (листови, релации, покриеност, состојба), `score-legacy.json` (архива на застарената рачна оценка), `flows.json` (текови), `sources.json` + `source-health.json` (надворешни извори), `transparenta.json` (ревизија + здравје) |
| `docs/` | спецификацијата на пликот, откривање, текови, свитата небо–време, домени, **водичот за автори**, **ретроспективата**, **спротивставената ревизија** |
| `tests/` | тестовите на средиштето (Node + Chromium, блокирана мрежа) |
| `ROADMAP.md` | што следува |

## Документација

- [Водич за автори](docs/GHID-AUTORI.md): како поврзуваш апликација (плик, докази, покриеност, релации, извори, заеднички мотори, задолжителни тестови, оценување).
- [Пликот FFF](docs/FFF-ENVELOPE.md) · [Откривање](docs/DESCOPERIRE.md) · [Текови](docs/FLUXURI.md) · [Свитата небо–време](docs/SUITA-CER-TIMP.md) · [Домени](docs/DOMENII.md) · [Одлуки на авторот](docs/DECIZII-AUTOR.md) · [Компатибилност со стари прелистувачи](docs/COMPATIBILITATE.md)
- [Ретроспектива на етапите 0–8](docs/RETROSPECTIVA.md): што се користело, што не, што се предлага да се отстрани (оценето врз измерени податоци).
- [Преглед на автоматските преводи](docs/TRADUCERI-REVIZIE.md): што проверува механичката контрола (`tools/traduceri-control.mjs`), што е поправено, кои датотеки чекаат мајчини говорители · [како поправаш и означуваш „прегледано од <име>“](docs/TRADUCERI-CONTRIBUTIE.md).
- [Спротивставена ревизија од ноември 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): што е проверено (150 апликации × 8 јазици, непријателско складирање, мали екрани, CSP, симулиран стар мотор), што е најдено по класи, поучните случаи, ограничувањата и како се повторува (`tools/audit-adversarial.mjs`).

## Вообичаени команди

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

CI: `hub-test.yml` (каталог, транспарентност, офлајн, документи), `refresh-test.yml` (парсери и прагови), `refresh.yml` (периодично освежување на изворите; мрежата се користи само тука), `fff-check.yml` (повторно употреблив workflow што го повикуваат репозиториумите на апликациите).

## Принципи

Офлајн и без сметка · clean-room · податоците остануваат на корисникот · потврда пред секој увоз · чесност кон корисникот (ограничувањата напишани на листот) · осум јазици на исто ниво · MIT; само Buy Me a Coffee.

Автор: Alexandru-Ionuț Chiuță (Alexio), независни лични проекти, а не услуги на некоја институција.
