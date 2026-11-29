# Pagini statice pentru aplicații, sitemap și fluxuri Atom

Până acum fișele aplicațiilor existau doar ca dialoguri în `index.html`, deci motoarele de căutare vedeau un singur URL pentru toate cele 165 de carduri. `tools/build-app-pages.mjs` generează, din datele deja existente în `index.html`, câte o pagină indexabilă pentru fiecare card, în cele 8 limbi de conținut.

## Ce generează

| Fișier | Conținut |
|---|---|
| `app/<slug>/index.html` | engleză (și `x-default`) |
| `app/<slug>/<ro,fr,it,es,pt,de,hu>/index.html` | celelalte 7 limbi |
| `sitemap.xml` | toate paginile, cu `lastmod` și `xhtml:link` hreflang; intrările din afara `app/` (`/`, `transparenta.html`, `demo/`, `demo/nativ/`) se păstrează neschimbate, cu `lastmod`-ul lor |
| `feed.en.xml`, `feed.ro.xml`, `feed.xml` | flux Atom „Ce e nou” (`feed.xml` = engleza) |

`slug` = numele cardului cu litere mici, caracterele în afara `a-z0-9-` devin `-` (`Horizons.BeyondLimits` → `horizons-beyondlimits`). Sunt 165 de carduri × 8 limbi = 1320 de pagini (≈ 11,8 MB; fiecare pagină e un fișier de câțiva KB fără imagini).

## De unde vine textul (nimic inventat)

Tot ce apare într-o pagină se citește din `index.html`: cardurile (secțiune, limbi, offline, stare, platformă, link „Deschide”, README, versiune, data sincronizării), `CONTENT` (titlu, descriere, „Pe larg”, secțiune, în 8 limbi), `X_I18N` (etichete: stare, offline, avertisment de sănătate, fragil, nivel de dovezi, limite) și `#catalog-meta` (fișa: „Pentru cine”, „Limite”, „Cifre și surse”; `measured`, `evidence`, `health`, `fragile`, `substantive`, relațiile). Dacă lipsește într-o limbă, lipsește și din pagină; fișa fără limba paginii apare în engleză, cu atributul `lang` pus corect (ca în hub).

Păstrate neschimbate: etichetele „nu înlocuiește medicul” și „fragil” cu notele lor, nivelul de dovezi 0–4 cu eticheta lui (și nota „mod istoric / cultural” la nivelul 0), nota de la secțiunea „Cultură, practici și credințe”, nota „Laborator”, scorul măsurat cu data lui. Nu s-a adăugat nicio afirmație medicală.

Singurele texte noi (în `NEW`, în generator): „Toate aplicațiile”, „Limbă”, „Secțiune”, „Stare”, „Înrudite”, nota că nu are pagină publică, „Licență MIT” și nota „Traducere asistată de IA, nerevizuită nativ” (la fr, it, es, pt, de, hu), plus „Pagină de prezentare” în fișa din hub (`fPage`, în `X_I18N`, 8 limbi; celelalte 19 limbi de interfață cad pe engleză). Traducerile neromâne și neengleze sunt asistate de IA.

## Structura unei pagini

- fără JavaScript; CSP `default-src 'none'; style-src 'sha256-…'; img-src 'self'; base-uri 'none'; form-action 'none'` (hash-ul singurului `<style>` se calculează la generare, același pe toate paginile); JSON-LD nu este executat și nu cere nonce;
- temă luminoasă/întunecată prin `prefers-color-scheme`, `color-scheme`, contrast AA, focus vizibil, `nav` etichetat pentru limbi cu `lang` pe fiecare;
- `lang` corect, `canonical` pe origine, `hreflang` reciproc (toate cele 8 + `x-default` = engleza), Open Graph și Twitter cu `og-image.png`, `og:locale` și alternate;
- JSON-LD `SoftwareApplication`: `applicationCategory` (din secțiune; nu se folosește `HealthApplication`, ca să nu se sugereze o afirmație medicală), `operatingSystem` (din textul cardului: Android, iOS, Windows, macOS, Linux; „Web browser” pentru aplicațiile web; „See README” dacă textul nu spune), `offers` cu `price: "0"` (moneda `USD` e o convenție cerută de schema.org, nu un preț), `isAccessibleForFree`, `inLanguage` (limbile acoperirii), `softwareVersion`, `dateModified`, `author`, `installUrl`/`sameAs` (link „Deschide” / README). `license` = MIT (regula portofoliului) doar dacă textul cardului nu menționează alte licențe; la OSATURA (MPL-2.0 și AGPL-3.0) proprietatea lipsește, iar README-ul rămâne sursa.

## Date: `lastmod`, flux „Ce e nou”

- `lastmod` și `dateModified` = „ultima schimbare de fond” din `catalog-meta.json` (`substantive`), altfel data aplicației din card (`data-upd`).
- Fluxul Atom: aplicațiile cu `substantive` plus cele a căror dată proprie nu e data unei sincronizări în masă (o dată împărțită de peste 20 de carduri, azi 2026-11-22). Cel mult 40 de intrări, cele mai noi primele. Dacă vrei ca o schimbare să apară sigur, completează `substantive` în `data/catalog-meta.json`.
- `index.html` anunță fluxurile cu două `<link rel="alternate" type="application/atom+xml">` în `<head>` (nu schimbă CSP-ul).

## Legătura din hub

Fișa fiecărui card are rândul „Pagină de prezentare” (`app/<slug>/` sau `app/<slug>/<limbă>/`, după limba curentă). Cele trei variante ascunse ale Universului Observabil (1D/2D/3D) nu au fișă în hub, dar au pagină proprie.

## Ordinea comenzilor și verificare

```
node tools/sync-catalog.mjs --root <apps>        # actualizează index.html, sw.js
node tools/build-discover.mjs                    # (dacă ai atins tools/discover/)
node fff-kit/build.mjs fixcsp index.html
node tools/build-app-pages.mjs                   # regenerează app/, sitemap.xml, feed*.xml (idempotent)
node tools/build-app-pages.mjs --check           # exit 1 dacă ceva diferă (rulează în hub-test.yml)
node tests/app-pages.test.mjs                    # existență, JSON-LD, canonical, hreflang, sitemap, Atom, axe în ambele teme (≈ 5 min cu browser)
node tests/app-pages.test.mjs --no-browser       # doar verificările fără browser
```

Orice schimbare în carduri, `CONTENT`, `X_I18N` sau `#catalog-meta` cere regenerarea paginilor. `robots.txt` permite totul și trimite deja la `sitemap.xml`; nu s-a modificat.

## Limite

- Doar cele 8 limbi de conținut; pentru celelalte 19 limbi de interfață nu există pagini (nu există descrieri ale cardurilor care să fie citite din `CONTENT`).
- Paginile nu au capturi de ecran și nu conțin date care nu sunt în catalog.
- Fluxul Atom e valid ca XML bine format (testat), nu s-a trecut prin validatoare externe (nu există rețea în build).
