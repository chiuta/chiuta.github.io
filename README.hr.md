# chiuta.ro: središte aplikacija „bez granica”

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · **Hrvatski** · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Središte okuplja **161 aplikaciju single-file** (pojedinačne HTML stranice, većinom izvan mreže) i 4 izvorna programa (OSATURA, VERIGA, TEZAUR, LegatorOCR), njihov zajednički komplet `fff-kit`, omotnicu `.fff.json` kojom jedni drugima predaju rezultate bez poslužitelja te alate koji sve održavaju poštenim: katalog, reviziju, zdravlje izvora. Bez računa, bez telemetrije, bez reklama; licenca MIT; sučelje na 8 jezika (ro, en, fr, it, es, pt, de, hu).

*Ukratko na engleskom:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Što ćeš ovdje pronaći

| Putanja | Što je to |
|---|---|
| `index.html` | katalog (kartice, opisi, univerzalno pretraživanje, zviježđe, planer „Reci mi što imaš napraviti”) |
| `demo/` | demo videozapisi bez zvuka (stvarne snimke zaslona) s **titlovima i transkriptima na 27 jezika** (prevedeno umjetnom inteligencijom, bez revizije izvornih govornika; sučelje na slici ostaje na jezicima aplikacija); `tools/demo-web/subs-extra.mjs` i `demo-i18n.mjs` ih ponovno stvaraju iz `data/demo-i18n/` |
| `transparenta.html` | rezultati revizija, **zdravlje portfelja**, **izmjerena revizija** (ocjena po aplikaciji), zdravlje vanjskih izvora; 8 jezika |
| `fff-kit/` | zajednički komplet (CSP, dijalog „Transparentnost”, sigurnosna kopija, i18n, p2p, sync, bridge…) i `build.mjs` |
| `tools/` | sinkronizacija kataloga, zajednički pogoni `fff-*.js`, injektor omotnice, revizija (`audit-run.mjs`), suparnička baterija testova (`audit-adversarial.mjs`), nadzorna ploča zdravlja (`portfolio-health.mjs`), osvježavanje izvora (`refresh/`) |
| `data/` | `catalog-meta.json` (opisi, odnosi, pokrivenost, stanje), `score-legacy.json` (arhiva zastarjele ručne ocjene), `flows.json` (tokovi), `sources.json` + `source-health.json` (vanjski izvori), `transparenta.json` (revizija + zdravlje) |
| `docs/` | specifikacija omotnice, otkrivanje, tokovi, paket nebo–vrijeme, domene, **vodič za autore**, **retrospektiva**, **suparnička revizija** |
| `tests/` | testovi središta (Node + Chromium, mreža blokirana) |
| `ROADMAP.md` | što slijedi |

## Dokumentacija

- [Vodič za autore](docs/GHID-AUTORI.md): kako povezati aplikaciju (omotnica, dokazi, pokrivenost, odnosi, izvori, zajednički pogoni, obvezni testovi, ocjena).
- [Omotnica FFF](docs/FFF-ENVELOPE.md) · [Otkrivanje](docs/DESCOPERIRE.md) · [Tokovi](docs/FLUXURI.md) · [Paket nebo–vrijeme](docs/SUITA-CER-TIMP.md) · [Domene](docs/DOMENII.md) · [Odluke autora](docs/DECIZII-AUTOR.md) · [Kompatibilnost sa starim preglednicima](docs/COMPATIBILITATE.md)
- [Retrospektiva faza 0–8](docs/RETROSPECTIVA.md): što je korišteno, što nije, što se predlaže ukloniti (procjena prema izmjerenim podacima).
- [Revizija automatskih prijevoda](docs/TRADUCERI-REVIZIE.md): što provjerava mehanička kontrola (`tools/traduceri-control.mjs`), što je ispravljeno, koje datoteke čekaju izvorne govornike · [kako ispraviti i označiti „pregledao/la <ime>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [Suparnička revizija iz studenoga 2026.](docs/AUDIT-ADVERSARIAL-2026-11.md): što je provjereno (150 aplikacija × 8 jezika, neprijateljska pohrana, mali zasloni, CSP, simulirani stari pogon), što je pronađeno po klasama, poučni slučajevi, ograničenja i kako se ponavlja (`tools/audit-adversarial.mjs`).

## Uobičajene naredbe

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

CI: `hub-test.yml` (katalog, transparentnost, izvan mreže, dokumenti), `refresh-test.yml` (parseri i pragovi), `refresh.yml` (periodično osvježavanje izvora; mreža se koristi samo ovdje), `fff-check.yml` (višekratno iskoristiv workflow koji pozivaju repozitoriji aplikacija).

## Načela

Izvan mreže i bez računa · clean-room · podaci ostaju korisniku · potvrda prije svakog uvoza · poštenje prema korisniku (ograničenja su napisana u opisu) · osam jezika na istoj razini · MIT; samo Buy Me a Coffee.

Autor: Alexandru-Ionuț Chiuță (Alexio), neovisni osobni projekti, a ne usluge neke ustanove.
