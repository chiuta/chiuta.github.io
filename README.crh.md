# chiuta.ro: „sıñırsız” ilovelerniñ merkezi

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · **Qırımtatarca** · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Merkez **161 bir dosyalı ilovelerni** (bir HTML saifeler, çoğunlıqta oflayn) ve 4 yerli programmanı (OSATURA, VERIGA, TEZAUR, LegatorOCR), olarnıñ umumiy kiti `fff-kit`ni, olarnıñ bir-birine serversiz netice berip olması içün `.fff.json` zarfnı ve er şeyni dürüst tutqan aletlerni toplay: katalog, teşkerüv, menba sağlığı. Hesap yoq, telemetriya yoq, reklama yoq; MIT ruhsatı; interfeys 8 tilde (ro, en, fr, it, es, pt, de, hu).

*Qısqaça inglizce:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Munda ne bar

| Yol | Bu ne |
|---|---|
| `index.html` | katalog (kartalar, tafsilât saifeleri, umumiy qıdırıv, yıldız topluğı, „Ne yapmalı olğanıñnı ayt” planlayıcısı) |
| `demo/` | sessiz demo videolar (ekrannıñ aqiqiy yazmaları), **27 tilde subtitrler ve transkriptsiyalar** (AI ile tercime etilgen, ana tilni bilgenler teşkermegen; resimdeki interfeys ilovelerniñ tillerinde qalır); `tools/demo-web/subs-extra.mjs` ve `demo-i18n.mjs` olarnı `data/demo-i18n/` içinden yañıdan yaratalar |
| `transparenta.html` | teşkerüv neticeleri, **portfel sağlığı**, **ölçülgen teşkerüv** (er ilova içün bal), tış menbalarnıñ sağlığı; 8 til |
| `fff-kit/` | umumiy kit (CSP, „Şeffaflıq” diyalogı, zapas nusha, i18n, p2p, sync, bridge…) ve `build.mjs` |
| `tools/` | katalogınıñ sinhronizatsiyası, umumiy `fff-*.js` motorları, zarf injektörı, teşkerüv (`audit-run.mjs`), hasımcasına sınav bataryası (`audit-adversarial.mjs`), sağlıq tablosı (`portfolio-health.mjs`), menbalarnıñ yañartılması (`refresh/`) |
| `data/` | `catalog-meta.json` (tafsilât saifeleri, munasebetler, qaplav, vaziyet), `score-legacy.json` (eskirgen qolnen balnıñ arhivi), `flows.json` (aqımlar), `sources.json` + `source-health.json` (tış menbalar), `transparenta.json` (teşkerüv + sağlıq) |
| `docs/` | zarfnıñ specifikatsiyası, keşfiyat, aqımlar, kök–zaman suitası, domenler, **müellifler rehberi**, **keriye bakış**, **hasımcasına teşkerüv** |
| `tests/` | merkeznıñ sınavları (Node + Chromium, ağ bloklanğan) |
| `ROADMAP.md` | ne soñra kele |

## Vesiqalar

- [Müellifler rehberi](docs/GHID-AUTORI.md): ilovení nasıl bağlamalı (zarf, delillernen, qaplav, munasebetler, menbalar, umumiy motorlar, mecburiy sınavlar, bal).
- [FFF zarfı](docs/FFF-ENVELOPE.md) · [Keşfiyat](docs/DESCOPERIRE.md) · [Aqımlar](docs/FLUXURI.md) · [Kök–zaman suitası](docs/SUITA-CER-TIMP.md) · [Domenler](docs/DOMENII.md) · [Müellifniñ qararları](docs/DECIZII-AUTOR.md) · [Eski brauzerlernen uyğunlıq](docs/COMPATIBILITATE.md)
- [0–8 merhalelerniñ keriye bakışı](docs/RETROSPECTIVA.md): ne qullanılğan, ne yoq, neniñ çıqarılması teklif etile (ölçülgen malümatqa köre).
- [Avtomatik tercimelerniñ közden keçirilüvi](docs/TRADUCERI-REVIZIE.md): mexanik teşkerüv ne tekşere (`tools/traduceri-control.mjs`), ne tüzetilgen, qaysı dosyalar ana tilni bilgenlerni küte · [nasıl tüzetmeli ve „<ad> közden keçirgen” dep işaretlemeli](docs/TRADUCERI-CONTRIBUTIE.md).
- [2026 senesi noyabrniñ hasımcasına teşkerüvi](docs/AUDIT-ADVERSARIAL-2026-11.md): ne teşkerilgen (150 ilova × 8 til, düşmancasına saqlav, küçük ekranlar, CSP, taqlit etilgen eski motor), sınıflar boyunca ne tapılğan, öğretici vaqialar, sıñırlar ve nasıl tekrarlanır (`tools/audit-adversarial.mjs`).

## Adiy komandalar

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

CI: `hub-test.yml` (katalog, şeffaflıq, oflayn, vesiqalar), `refresh-test.yml` (parserler ve eşikler), `refresh.yml` (menbalarnıñ devriy yañartılması; ağ ancaq munda qullanıla), `fff-check.yml` (ilovelerniñ depoları tarafından çağırılğan tekrar qullanılır workflow).

## Prensiplar

Oflayn ve hesapsız · clean-room · malümat qullanıcınıñ qala · er bir import evel tasdiq · qullanıcığa qarşı dürüstlik (sıñırlar tafsilât saifesinde yazılğan) · sekiz til bir seviyede · MIT; ancaq Buy Me a Coffee.

Müellif: Alexandru-Ionuț Chiuță (Alexio), müstaqil şahsiy proyektler, bir müessisenıñ hızmetleri degil.
