# chiuta.ro. «առանց սահմանների» հավելվածների հանգույցը

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · **Հայերեն** · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Հանգույցը միավորում է **161 single-file հավելված** (առանձին HTML էջեր, հիմնականում անցանց) և 4 բնիկ ծրագիր (OSATURA, VERIGA, TEZAUR, LegatorOCR), դրանց ընդհանուր հավաքածուն՝ `fff-kit`, `.fff.json` ծրարը, որի միջոցով դրանք արդյունքներ են փոխանցում միմյանց առանց սերվերի, և գործիքները, որոնք ամեն ինչ պահում են ազնիվ՝ կատալոգը, աուդիտը, աղբյուրների առողջությունը։ Առանց հաշվի, առանց հեռաչափության, առանց գովազդի․ MIT արտոնագիր․ ինտերֆեյսը՝ 8 լեզվով (ro, en, fr, it, es, pt, de, hu)։

*Համառոտ անգլերենով.* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Ինչ կգտնես այստեղ

| Ուղի | Ինչ է սա |
|---|---|
| `index.html` | կատալոգը (քարտեր, տեղեկագրեր, ունիվերսալ որոնում, համաստեղություն, պլանավորիչ «Ասա ինձ, ինչ ես պետք է անես») |
| `demo/` | անձայն ցուցադրական տեսանյութեր (էկրանի իրական գրառումներ) **27 լեզվով ենթագրերով և տառադարձումներով** (թարգմանված արհեստական բանականությամբ, առանց մայրենի խոսողների վերանայման․ պատկերի ինտերֆեյսը մնում է հավելվածների լեզուներով)․ `tools/demo-web/subs-extra.mjs` և `demo-i18n.mjs` դրանք վերստեղծում են `data/demo-i18n/`-ից |
| `transparenta.html` | աուդիտների արդյունքները, **պորտֆելի առողջությունը**, **չափված աուդիտը** (գնահատական ըստ հավելվածի), արտաքին աղբյուրների առողջությունը․ 8 լեզու |
| `fff-kit/` | ընդհանուր հավաքածուն (CSP, «Թափանցիկություն» երկխոսությունը, պահուստային պատճեն, i18n, p2p, sync, bridge…) և `build.mjs` |
| `tools/` | կատալոգի համաժամեցում, ընդհանուր `fff-*.js` շարժիչներ, ծրարի ներարկիչ, աուդիտ (`audit-run.mjs`), հակադիր թեստերի մարտկոց (`audit-adversarial.mjs`), առողջության վահանակ (`portfolio-health.mjs`), աղբյուրների թարմացում (`refresh/`) |
| `data/` | `catalog-meta.json` (տեղեկագրեր, հարաբերություններ, ծածկույթ, վիճակ), `score-legacy.json` (հնացած ձեռքով գնահատականի արխիվ), `flows.json` (հոսքեր), `sources.json` + `source-health.json` (արտաքին աղբյուրներ), `transparenta.json` (աուդիտ + առողջություն) |
| `docs/` | ծրարի ճշգրտագիրը, հայտնաբերումը, հոսքերը, երկինք–ժամանակ փաթեթը, տիրույթները, **հեղինակների ուղեցույցը**, **հետադարձ ակնարկը**, **հակադիր աուդիտը** |
| `tests/` | հանգույցի թեստերը (Node + Chromium, ցանցը արգելափակված) |
| `ROADMAP.md` | ինչ է հաջորդում |

## Փաստաթղթեր

- [Հեղինակների ուղեցույց](docs/GHID-AUTORI.md). ինչպես միացնել հավելված (ծրար, ապացույցներ, ծածկույթ, հարաբերություններ, աղբյուրներ, ընդհանուր շարժիչներ, պարտադիր թեստեր, գնահատական)։
- [FFF ծրարը](docs/FFF-ENVELOPE.md) · [Հայտնաբերում](docs/DESCOPERIRE.md) · [Հոսքեր](docs/FLUXURI.md) · [Երկինք–ժամանակ փաթեթը](docs/SUITA-CER-TIMP.md) · [Տիրույթներ](docs/DOMENII.md) · [Հեղինակի որոշումները](docs/DECIZII-AUTOR.md) · [Համատեղելիություն հին դիտարկիչների հետ](docs/COMPATIBILITATE.md)
- [0–8 փուլերի հետադարձ ակնարկ](docs/RETROSPECTIVA.md). ինչ է օգտագործվել, ինչ ոչ, ինչ է առաջարկվում հանել (դատված չափված տվյալներով)։
- [Ավտոմատ թարգմանությունների վերանայում](docs/TRADUCERI-REVIZIE.md). ինչ է ստուգում մեխանիկական վերահսկումը (`tools/traduceri-control.mjs`), ինչ է ուղղվել, որ ֆայլերն են սպասում մայրենի խոսողների · [ինչպես ուղղել և նշել «վերանայված է <անուն>-ի կողմից»](docs/TRADUCERI-CONTRIBUTIE.md)։
- [2026 թվականի նոյեմբերի հակադիր աուդիտը](docs/AUDIT-ADVERSARIAL-2026-11.md). ինչ է ստուգվել (150 հավելված × 8 լեզու, թշնամական պահոց, փոքր էկրաններ, CSP, նմանակված հին շարժիչ), ինչ է գտնվել ըստ դասերի, ուսանելի դեպքեր, սահմանափակումներ և ինչպես կրկնել (`tools/audit-adversarial.mjs`)։

## Հաճախ օգտագործվող հրամաններ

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

CI. `hub-test.yml` (կատալոգ, թափանցիկություն, անցանց, փաստաթղթեր), `refresh-test.yml` (վերլուծիչներ և շեմեր), `refresh.yml` (աղբյուրների պարբերական թարմացում․ ցանցը օգտագործվում է միայն այստեղ), `fff-check.yml` (կրկնակի օգտագործելի workflow, որը կանչվում է հավելվածների պահոցների կողմից)։

## Սկզբունքներ

Անցանց և առանց հաշվի · clean-room · տվյալները մնում են օգտատիրոջը · հաստատում ցանկացած ներմուծումից առաջ · ազնվություն օգտատիրոջ հանդեպ (սահմանափակումները գրված են տեղեկագրում) · ութ լեզու նույն մակարդակով · MIT․ միայն Buy Me a Coffee։

Հեղինակ՝ Alexandru-Ionuț Chiuță (Alexio), անկախ անձնական նախագծեր, այլ ոչ թե որևէ հաստատության ծառայություններ։
