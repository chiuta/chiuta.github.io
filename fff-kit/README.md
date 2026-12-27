# fff-kit

**Versiune:** 1.8.5 (+ modul quality) · **Ultima actualizare:** 27 decembrie 2026

Module comune pentru aplicațiile „fără frontiere”, **lipite în fiecare `index.html`** de un pas de build. Aplicația rămâne un fișier care funcționează descărcat, offline, fără server. Nimic din kit nu face cereri de rețea.

Acest README acoperă nucleul: `core`, `label` („Transparență”) și `bundle` (copie de siguranță `.fff.json`). Modulele `dialog` și `store` (1.2.0) sunt descrise în „Novități în 1.2.0”. Celelalte module (`qr`, `p2p`, `srs`, `tts`, `pii`, `search`, `ephem`) au propriile fișiere `src/<nume>.js` + `i18n/<nume>.json` și se includ cu același `build.mjs`; specificația lor este în `SPEC.md`.

## Cum se aplică

Cerințe: Node 18+, fără pachete externe (build-ul folosește doar modulele Node și `lib/csp.mjs`; Playwright e folosit numai de `info --probe`).

```
node fff-kit/build.mjs apply  <dir> --slug <slug> --modules core,label,bundle[,qr,p2p,srs,tts,pii,search,ephem] [--disable "motiv"]
node fff-kit/build.mjs info   <dir> [--slug <slug>] [--probe]
node fff-kit/build.mjs check  <dir> [--lax] [--json]
node fff-kit/build.mjs fixcsp <dir>
node fff-kit/build.mjs remove <dir>
```

`<dir>` este directorul cu `index.html` (sau chiar fișierul HTML).

* **`apply`** (idempotent) înlocuiește/inserează blocul `<!--fff:kit:start …-->…<!--fff:kit:end-->` imediat după `<meta charset>`: `<meta name="fff-app">`, `<style id="fff-style">`, `<script id="fff-kit">` (modulele în ordinea `core, label, bundle, qr, p2p, srs, tts, pii, search, ephem`) și `<script type="application/json" id="fff-i18n">`. Apoi recalculează hash-urile SHA-256 ale **tuturor** scripturilor inline în `script-src` (nu adaugă `unsafe-inline`). Dacă `style-src` nu permite `'unsafe-inline'`, adaugă hash-ul stilului kitului; `remove` îl scoate. Dacă există deja un bloc `fff-info`/`app.json`, `apply` le reîmprospătează, ca hash-ul declarat să rămână valid. Un modul cerut dar lipsă (`src/<nume>.js`) oprește build-ul cu o eroare clară, fără a modifica fișierul. Fișierele care nu sunt UTF-8 valid sunt refuzate.
* **`remove`** readuce fișierul exact la forma de dinainte (verificat în teste), inclusiv CSP.
* **`check`**: marcaje, structura blocului, hash-urile CSP, existența `application-version` / `last-updated` / `#app-version` (cu `--lax` doar avertismente) și, dacă există `fff-info`, valabilitatea SHA-256 declarat. Din 1.1.3 verifică și **politici CSP**: `script-src` (sau `default-src`) cu `'unsafe-inline'` [`script-unsafe-inline`] sau `'unsafe-eval'` [`script-unsafe-eval`], CSP fără `script-src`/`default-src` sau pagină fără CSP [`no-script-src`], hash-uri de scripturi într-o a doua `<meta>` CSP, în afara celei principale [`hash-outside-meta`]. **Fără `--lax` sunt erori; cu `--lax` avertismente** (așa rămân verzi aplicațiile existente). Excepții justificate, în `fff.config.json`: `"cspExceptions": [{"rule": "script-unsafe-inline", "reason": "motiv de cel puțin 8 caractere"}]` (o excepție fără `reason` e ignorată și semnalată). Mai avertizează (mereu doar avertisment) dacă: aplicația are chei de stocare cu nume sensibile (`api key`, `token`, `secret`, `password`, `passwd`, `totp`) și modulul `bundle`, dar nicio apelare `FFF.bundle.redact(...)`; ori **blocul kit din pagină diferă de sursa kitului** (aceeași versiune, conținut diferit: se indică partea — modul, `css` sau `i18n`), deci a fost editat de mână sau e învechit fără schimbare de versiune.
* **`fixcsp`**: recalculează hash-urile CSP ale scripturilor inline (`lib/csp.mjs → recomputeCspHashes`, implementarea unică; `tools/fixcsp.py` doar o apelează). Regulă: lângă `'unsafe-inline'` nu se pune niciun hash (browserul ar ignora `'unsafe-inline'`), hash-urile existente se elimină.
  * **Blocuri sandbox inerte (funcție a uneltei de build; versiunea kitului rămâne 1.8.0).** `<script type="text/x-fff-sandbox">…</script>` nu rulează în pagină (tip necunoscut), dar `fixcsp`/`check` le pun hash-ul în `script-src` (doar hash-ul, nimic mai larg). Folosire: aplicația copiază textul blocului în `srcdoc`-ul unui `<iframe sandbox="allow-scripts">`, care moștenește CSP-ul paginii; astfel scriptul din iframe e permis exact așa cum este, iar orice altă schimbare a lui e blocată. Textul trebuie să nu conțină `<!--`, `<script` sau `</script`.
* **`info`** generează `<dir>/app.json` și aceeași informație încorporată în `<script type="application/json" id="fff-info">` + atributul `data-fff-hash` pe `<html>`. Câmpuri: `slug, name, version, updated, description` (din `<meta name="description">`), `egress`, `permissions`, `storageKeys`, `sizeBytes`, `sha256`, `csp`, `features`, `kit`.
  * `egress` = gazde externe găsite **static** în sursă (în `fetch`, XHR, `WebSocket`, `EventSource`, `importScripts`, `import()`, `sendBeacon`, `.src =`, `url()`/`@import` din CSS și atribute `src`/`href` ale resurselor; **nu** linkurile `<a>`, nici `rel=canonical` etc.) + gazdele permise de CSP (`connect-src`, `script-src`, `img-src`, `font-src`, `style-src`, `frame-src`…). Fiecare gazdă are `via` (de unde provine).
  * `permissions` = API-uri detectate în sursa aplicației (fără codul kitului): getUserMedia, geolocation, RTCPeerConnection, navigator.share, Notification, speechSynthesis, SpeechRecognition, clipboard, serviceWorker, indexedDB, localStorage, Web Crypto, WebGL, WebGPU, Worker, BroadcastChannel.
  * `storageKeys` = chei literale din `getItem/setItem/removeItem` pe orice obiect în afară de `sessionStorage` (chei construite dinamic nu pot fi văzute static).
  * `--probe` încarcă pagina în Chromium (Playwright) cu rețeaua blocată, așteaptă 3,5 s și adaugă gazdele încercate și cheile `localStorage` apărute la rulare.
* **`fff.config.json`** (opțional, în directorul aplicației) suprascrie/adaugă câmpuri în `app.json`/`fff-info`, de ex. `{"egressNote": "…", "description": "…", "selfModifying": true, "disable": "motiv"}`. `sha256`, `sizeBytes` și `schema` nu pot fi suprascrise. Alte câmpuri recunoscute: `cspExceptions` (vezi `check`) și `bundleKeys` (listă de chei sau prefixe `prefix_*` pe care importul le consideră ale aplicației, pentru chei construite dinamic). `disable` (șir) scrie `<meta name="fff-disable">`: kitul nu mai înfășoară `Storage`, nu transformă `#app-version` și dialogul afișează motivul. `versionFiles` (listă de căi relative, `*` doar în numele fișierului, de ex. `["i18n/*.js"]`; nu apare în `app.json`) = alte fișiere care poartă versiunea ca șir între ghilimele (de ex. pachete de limbă ștampilate cu versiunea construcției, pe care pagina le respinge dacă ștampila diferă): `release` ridică în ele versiunea veche, scrisă între ghilimele, la cea nouă și le numără la `changed`.

## API pe scurt

Toate modulele sunt IIFE care definesc `window.FFF`; singura variabilă globală este `FFF`.

**`FFF.core`**
* `FFF.app` → `{slug, name, version, updated}` (din `<meta name="fff-app">`, `<title>`, `application-version`, `last-updated`).
* `FFF.lang()` → una din `ro,en,fr,it,es,pt,hu,de`: `html[lang]`, apoi `localStorage` (`lang`/`language`/`locale`), apoi `navigator.language`, apoi `en`. `FFF.onLang(fn)` observă schimbarea lui `html[lang]` și întoarce funcția de dezabonare.
* `FFF.t(modul, cheie, vars)` (cădere pe `en`, apoi `ro`, apoi cheia) și `FFF.registerI18n(modul, {ro:{…},en:{…}})`.
* **Observator de stocare**: înfășoară `Storage.prototype.getItem/setItem/removeItem/clear` și, doar pentru `localStorage`, ține indexul `fff.<slug>.__keys` (JSON) cu cheile atinse de aplicație (set; get doar dacă cheia există; fără cheile care încep cu `fff.`). **Nu redenumește chei și nu mută date.** Dacă aplicația suprascrie ulterior `Storage.prototype`, lanțul continuă (apelul ajunge tot la kit).
* `FFF.store` → `get(k, implicit)`, `set(k, v)`, `remove(k)`, `keys()` (date proprii ale kitului/aplicațiilor noi, în spațiul `fff.<slug>.<cheie>`, serializate JSON); `indexKeys()` = cheile indexate ale aplicației + cele `fff.<slug>.*`. Dacă `localStorage` aruncă (blocat, mod privat) → memorie, fără excepții.
* `FFF.bus` → `on(ev, fn)` (întoarce `off`), `off`, `once`, `emit` (erorile ascultătorilor nu se propagă).
* `FFF.sha256(șir|bytes|ArrayBuffer|Blob)` → hex (Web Crypto; rezervă în JS dacă `crypto.subtle` lipsește). `FFF.download(nume, blob|șir, mime)`; `FFF.pickFile(accept)` → `Promise<File|null>` (`null` dacă utilizatorul renunță).

**`FFF.label`** — transformă `#app-version` într-un buton (`role="button"`, `tabindex="0"`, `aria-haspopup="dialog"`, `title`; click/Enter/Space) care deschide un `<dialog>` modal „Transparență”: nume, versiune · dată, descriere; **Rețea** (gazde declarate sau „0 cereri externe declarate”); **Stocare** (chei + octeți, actualizat live); **Permisiuni/API**; **Fișier** (dimensiune, SHA-256 declarat, verificator); **Copie de siguranță** (Exportă / Exportă criptat / Importă / Șterge); butonul „Instalează aplicația” dacă browserul a emis `beforeinstallprompt`. Dacă `#app-version` lipsește, apare un buton discret în primul `<footer>`, iar dacă nu există nici footer, rămâne doar `FFF.label.open()` / `FFF.label.close()`. Dacă `#app-version` e deja în interiorul unui `<a>`/`<button>`, nu se transformă (evită controale imbricate). Dialogul este creat la deschidere și scos din DOM la închidere (nu rămâne în ieșirea `outerHTML` a aplicațiilor care își serializează pagina).

**`FFF.bundle`** — `export({encrypt, password, filename, confirm, sensitive})`, `inspect(file, {password})`, `import(file, {password, confirm, reload, delay})`, `wipe({confirm, reload})`, `build()`, `redact(fn)`, `allow(chei)`, `minPassword`, `passwordStrength(parolă)`, `iterations`; erorile au `.code` (`format, schema, app, password_required, bad_password, pw_short, iter, nocrypto, read, too_big, quota, key`) și mesaj tradus în limba curentă. Confirmările folosesc un `<dialog>` propriu (nu `window.confirm`).

**Redactare (kit 1.1.0, întărită în 1.1.1; 1.1.2: PBKDF2 la 600 000 de iterații și protecție anti-clickjacking).** `FFF.bundle.redact(function (cheie, valoare) { … return valoareCurățată; })` înregistrează un redactor pentru secrete (chei API etc.). Redactorii se aplică doar exportului **necriptat** (`export()` fără `encrypt`); un redactor care aruncă excepție sau întoarce altceva decât un șir golește valoarea (eșuează închis; pentru a păstra o valoare, întoarce-o). `export({encrypt:true, password})` (copie criptată) păstrează totul, iar `export({secrets:true})` dezactivează explicit redactarea. `build()` rămâne complet (neredactat), pentru apelurile existente. La restaurarea unei copii necriptate, valorile redactate trebuie reintroduse manual.

**Dimensiuni minime în 1.1.4 (re-audit dinamic: ținte tactile < 24 px în 69 de aplicații, text < 12 px în 43).** Din cele 112 depistări, singurele elemente generate de kit erau `#app-version` (transformat în buton de `FFF.label`) și rezerva `.fff-chip`; restul aparțin aplicațiilor.

* `#app-version[data-fff-label]` primește `min-height`/`min-width` de 24 px (CSS, fără a-i schimba `display`). Dacă elementul e `display:inline` (de obicei un `<span>`, a cărui casetă are doar ~15 px), `FFF.label` îi pune `data-fff-inl` și devine `inline-flex` cu `align-items:center`; blocurile (`div`, `p`) rămân blocuri. Nicio altă proprietate de layout nu e atinsă.
* Text ≥ 12 px: `FFF.label` marchează cu `data-fff-fs` doar nodurile din `#app-version` al căror font calculat e < 12 px (inclusiv descendenții și valorile puse inline) și le ridică la 12 px; fonturile deja ≥ 12 px nu se schimbă. Măsurarea se repetă la `load` și la `resize` (breakpoint-urile aplicației).
* `.fff-chip`: `font-size:max(12px,.85em)`. Dialogurile kitului: pe `pointer:coarse`, butoanele, câmpurile și `summary` au minimum 44 px.
* Ce NU face kitul: nu atinge butoane, linkuri, casete de bifat sau text ale aplicației (subsol, bare de unelte, glisoare etc.) — acestea se corectează în fiecare aplicație.

**Întărire în 1.1.3.**

* **Restaurarea nu mai e suprascrisă (M2).** Aplicațiile care își salvează starea din memorie la `pagehide`/`beforeunload` rescriau datele tocmai importate (sau șterse) în timpul `location.reload()`. Acum, cu `reload: true` (cazul dialogului „Transparență”), kitul **îngheață scrierile** după ce a scris cheile și înainte de reload: `Storage.prototype.setItem/removeItem/clear` devin no-op (inclusiv `sessionStorage`), `IDBObjectStore.put/add/delete/clear` nu mai scriu, iar `FFF.store.set/remove` și `FFF.store.raw.set/remove` sunt blocate (`FFF.store.freeze()`, `FFF.store.frozen()`). `bundle:imported` / `bundle:wiped` se emit **sincron, după înghețare**. Atribuirea directă `localStorage.cheie = valoare` nu poate fi interceptată și rămâne în afara protecției. Fără `reload`, nu se îngheață nimic.
* **Chei la import (D1).** Dialogul de confirmare listează numele cheilor (primele 8, apoi „… (+N)”). Cheile care nu sunt `fff.<slug>.*`, nu sunt deja indexate și nu sunt declarate (`fff-info.storageKeys`, `fff.config.json → bundleKeys`, `FFF.bundle.allow([...])`; declarațiile care se termină în `*`, `_`, `.`, `:`, `-` sunt prefixe) apar într-un avertisment separat („Atenție: N chei nu sunt declarate…”); importul rămâne posibil, cu confirmare, ca să nu se rupă aplicațiile cu chei dinamice. `import()` întoarce și `unknown` (lista lor).
* **Rollback (D2).** Valorile vechi se rețin într-un `Map`; cheile `constructor`, `toString`, `__proto__` ș.a. se restaurează corect; la export, `data` nu are prototip.
* **Export necriptat cu date sensibile (M4).** Dacă o cheie exportată se potrivește cu `/api[-_]?key|token|secret|password|passwd|totp/i` și valoarea n-a fost golită de un redactor, `export()` cere confirmare: „Criptează (recomandat)” (cere parola în dialog), „Exportă necriptat” sau „Anulează” (`{cancelled: true}`). `{confirm: false}` / `{sensitive: false}` omit dialogul.
* **Parola de export** are cel puțin 12 caractere (eroare `pw_short`) și, în UI, un indicator de tărie (slabă/acceptabilă/bună); la import nu se impune minim, ca să rămână deschise copiile mai vechi. **Iterațiile** din plic trebuie să fie un întreg între 100 000 și 5 000 000 (altfel eroare `iter`, cu mesaj explicit).
* **Anti-clickjacking (D7).** În cadre cross-origin sau iframe-uri `sandbox`, conținutul aplicației rămâne ascuns, dar apare un mesaj minimal tradus (8 limbi) cu un link `target="_blank" rel="noopener"` către pagină; stilurile se pun prin CSSOM, deci merge și sub `style-src` fără `unsafe-inline`.
* **p2p (F2).** `decodeSignal` validează fiecare `a=candidate:` (format RFC 8839, `typ` doar host/srflx/relay, adrese IP sau nume mDNS `*.local`, porturi 1–65535) și limitează la 32 de candidate; `lockstep` păstrează cel mult 256 de mutări „din viitor” (restul cer resincronizare).
* **Texte.** „600 000 de iterații” provine din constanta din `bundle.js` (`{iter}` în `label.json`); un test pică dacă diferă. `.fff-msg{white-space:pre-line}`.
* **Unelte (F9).** `tools/fixcsp.py`, `tools/ver.py`, `tools/lang.py` (vezi „Unelte” mai jos); `test/all.mjs` rulează toate testele.

## Sincronizare și istoric (modulele `sync` și `history`, 2 noiembrie 2026)

**`FFF.sync`** — sincronizare între dispozitivele tale, fără server și fără cont. Folosește `FFF.p2p` (WebRTC cu semnalizare manuală, cod/QR) pentru canal și `FFF.bundle.import` pentru aplicare (confirmare, chei permise, rollback). Fiecare parte trimite un manifest `{cheie: {hash, mtime, lungime}}`, cere ce îi lipsește sau ce e mai nou și primește valorile în bucăți de ≤ 40 KiB, verificate cu hash-ul din manifest. Reguli: cheie doar la celălalt → se adoptă; identică → nimic; diferită → câștigă cea mai recentă (`FFF.mtime(k)`, ținut în `fff.<slug>.__mt`), iar la egalitate/necunoscut rămâne valoarea locală și se numără ca „conflict”. **Nu** se sincronizează ștergerile și cheile cu nume de secret (`api key`, `token`, `parolă`…), decât cu `{secrets:true}`. Limite oneste: ceasurile trebuie să fie aproximativ corecte; identitatea celuilalt dispozitiv nu e verificată dincolo de canalul prin care ai transmis codul (de aceea se afișează lista cheilor înainte de aplicare); NAT simetric fără STUN nu se conectează (vezi `docs/p2p.md`). API: `FFF.sync.dialog(opt)`, `run(session, opt)`, `plan(mine, theirs)`, `manifest(data)`, `supported()`. Buton: dialogul «Transparență» → Copie de siguranță → „Sincronizează între dispozitive”. Test: `test/sync.test.mjs` (două contexte Chromium, cheie de 130 KB în bucăți, conflict, secrete, pornire asincronă).

**`FFF.history`** — „mașina timpului” locală: instantanee automate (IndexedDB `fffhist.<slug>`) la ascunderea paginii și la pornire, fără secrete; retenție ultimele 8 + unul pe zi 14 zile, plafon 8 MiB; `diff(id)` arată ce ar readuce/suprascrie o restaurare; `restore(id)` trece prin `FFF.bundle.import` și își face întâi un instantaneu „înainte de restaurare” (deci se poate anula). „Șterge datele aplicației” șterge și istoricul (`clear()`). Aplicațiile care păstrează secrete (ex. VaultCrypt) nu activează modulul. Test: `test/history.test.mjs`.

Ambele adaugă ≈ 140 KB (cu `qr` + `p2p`) și sunt activate în 110 aplicații; texte în 8 limbi (fr/it/es/pt/hu/de: traduceri automate, neverificate nativ).

## Formatul `.fff.json`

```json
{"format":"fff-bundle","schema":1,"app":"<slug>","version":"X.Y.Z","updated":"YYYY-MM-DD","exported":"ISO-8601","data":{"<cheie>":"<șir exact ca în localStorage>"}}
```

Criptat (parolă ≥ 12 caractere la export, normalizată NFC):

```json
{"format":"fff-bundle-enc","schema":1,"app":"<slug>","kdf":"PBKDF2-SHA256","iter":600000,"salt":"<b64, 16 B>","iv":"<b64, 12 B>","ct":"<b64>"}
```

Cheie AES-GCM 256 derivată cu PBKDF2-SHA256 (600 000 iterații); textul clar este JSON-ul bundle-ului de mai sus; datele autentificate suplimentar (AAD) sunt `fff-bundle-enc|1|<slug>`, deci schimbarea antetului (`app`) sau a numărului de iterații face decriptarea să eșueze. Parola nu poate fi recuperată.

Reguli la import: `format`/`schema`/`app` trebuie să corespundă; toate valorile sunt șiruri; cheile `fff.*` sunt acceptate doar în spațiul `fff.<slug>.`; indexul `__keys` nu poate fi importat; fișier maximum 64 MB. Se cere confirmare (număr de chei, numele lor, versiune, dată; chei nedeclarate semnalate separat). Se scriu **doar** cheile din bundle (îmbinare: nu șterge restul); dacă scrierea eșuează (cotă plină), valorile anterioare sunt restaurate. **Ștergerea** înlătură doar cheile indexate ale aplicației (inclusiv `fff.<slug>.*`), cu confirmare.

## Verificarea hash-ului (SHA-256)

Fișierul distribuit declară un SHA-256 în `<html data-fff-hash="…">` și în `fff-info` (`"sha256":"…"`). Pentru a evita circularitatea, hash-ul se calculează pe forma **canonică**: toate aparițiile `data-fff-hash="[0-9a-f]*"` devin `data-fff-hash=""` și `"sha256":"[0-9a-f]*"` devin `"sha256":""`, pe octeții fișierului (UTF-8, fără alte transformări).

* În aplicație: dialogul „Transparență” → „Verifică un fișier descărcat…” (alegi fișierul; se calculează local și se compară).
* În terminal, același rezultat:

```
LC_ALL=C sed -E 's/data-fff-hash="[0-9a-f]*"/data-fff-hash=""/g; s/"sha256":"[0-9a-f]*"/"sha256":""/g' index.html | sha256sum
```

`sizeBytes` este dimensiunea fișierului final; build-ul găsește prin iterație punctul fix (cifrele lui apar în fișier).

## Novități în 1.8.5 (27 decembrie 2026)

* `FFF.view`: bara de zoom nu mai acoperă controale. Rămâne pe dreapta, la mijloc; dacă locul e ocupat, trece la cea mai apropiată înălțime liberă, la nevoie pe stânga.

## Novități în 1.8.4 (27 decembrie 2026)

* **«Șterge datele aplicației» golește și istoricul.** La ștergerea cu reîncărcare (butonul din dialogul «Transparență»), `freeze()` bloca golirea asincronă a bazei `fffhist.<slug>`, iar instantaneele — cu datele „șterse” — rămâneau. Acum istoricul se golește înainte de blocarea scrierilor. Rămășițele unor ștergeri anterioare se curăță la următoarea apăsare a butonului, chiar dacă nu mai există chei. Test: `test/history.test.mjs`.

## Novități în 1.8.3 (13 decembrie 2026)

**Corecții de securitate din auditul adversarial din 13 decembrie 2026**. Niciun API nou; modulele afectate: `core`, `bridge`.

* **`FFF.bridge`: primirea are aceleași limite ca trimiterea.** Un link `#fff=z.…` se decomprima integral înainte de orice verificare: un pachet de ~270 000 de caractere se umfla la 200 MiB de text (peste 1 GiB de memorie și zeci de secunde de blocaj, la simpla deschidere a linkului, înaintea benzii de confirmare). Acum pachetul primit e respins dacă depășește limita de trimitere (24 000 de caractere), iar decomprimarea se face pe flux și se oprește la 8 MiB. Test: `test/bridge.test.mjs`.
* **Banda de confirmare a unui plic primit: focusul inițial e pe refuz.** Banda apare singură la deschiderea unui link, iar focusul era pus pe «Importă»: o apăsare de Enter sau Spațiu făcută din reflex importa conținutul fără niciun clic. Acum focusul pornește pe «Nu»; sursa și titlul din plic se afișează pe un rând, scurtate (60 și 80 de caractere). Test: `tests/envelope-ui.test.mjs` din hub.
* **Paznicul de încadrare (`core`) verifică fiecare strămoș, nu doar `top`.** Un cadru străin aflat între două pagini de aceeași origine (top de aceeași origine → cadru străin → aplicație) nu era văzut, iar aplicația rămânea vizibilă și folosibilă în ramă. Test: `test/hardening.test.mjs` (D7).
* Aceleași corecții în `tools/fff-envelope.js` (plus eticheta «semnat» → «poartă semnătură (neverificată aici)»: banda nu poate verifica semnătura fără parolă) și în `tools/fff-seif.js` (importul unui plic `keys/vault` într-un seif încuiat nu mai înlocuiește seiful existent).
* **După publicare**: paginile aplicațiilor poartă încă 1.8.2 până la reinjectare (`node fff-kit/build.mjs release <dir> --bump patch`, respectiv `node tools/inject-shared.mjs <dir> <slug> --release "…"`); până atunci fluxul `fff-check` raportează «Derivă de kit».

## Novități în 1.8.2 (30 noiembrie 2026)

**Controale plutitoare discrete, pe orice ecran (desktop, tabletă, telefon).**

* **`FFF.share`: strâns implicit.** Bara de distribuire pornește mereu strânsă (un singur buton mic pe marginea din stânga), nu doar pe ecrane joase. Cine o desface o găsește desfăcută data viitoare (starea se ține în `fff.<slug>.share`). Test: `test/share.test.mjs` (4 formate de ecran, desfășurare, persistență).
* **«Buy Me a Coffee» (`#tf-donate`, pus de fiecare aplicație): apare abia după câteva minute și nu acoperă nimic.** `FFF.donate` (în `core`) ține butonul ascuns (`html.fff-donate`, din prima desenare) până a trecut un timp de utilizare ACTIVĂ — pagina vizibilă și o acțiune în ultimele 30 s — de 180 s. Atunci îl pune într-un colț liber: verifică elementele fixe (bare, butoanele kitului), butoanele, câmpurile și textul de sub el (`elementFromPoint`), încearcă colțurile jos-dreapta, jos-stânga, sus-dreapta, sus-stânga și urcă pe verticală în trepte de 52 px; dacă nu găsește loc, mai încearcă după 12 s. Rămâne ~20 s (cât timp e deasupra lui mouse-ul sau focusul, nu dispare), revine după alte ~10 minute de utilizare, cel mult de 3 ori pe vizită și cel mult o dată la 6 ore; după un clic pe el dispare până a doua zi (ora locală) și reapare apoi după alte ~3 minute de utilizare activă (`FFF.store` cheia `donate`). Nu apare cât e o fereastră modală deschisă, cât scrii într-un câmp, în kiosk/încorporat (`?kiosk=1`, `?embed=1`, `?nodonate=1`) și la tipărire. Varianta „în flux” (la sfârșitul paginii, nefixă) apare după același prag și rămâne. `<meta name="fff-donate" content="off">` păstrează comportamentul vechi (mereu vizibil), `content="<secunde>"` schimbă pragul; `?donate=1` îl arată imediat (previzualizare). API: `FFF.donate.{show, hide, state}`. Test: `test/donate.test.mjs` (36 de verificări, 3 formate de ecran).
* Vezi și `fff-texturi` 1.2.0 (tools/fff-texturi.js): paznic de contrast pentru textul de pe suprafețele cu textură fractală; test în `tests/texturi-contrast.test.mjs`.

## Novități în 1.8.1 (19 noiembrie 2026)

**Stocare indisponibilă → stocare în memorie.** Cu „blochează toate cookie-urile și datele site-urilor” (Chrome, Firefox, Safari), într-un WebView fără DOM storage sau într-un `<iframe sandbox>` fără `allow-same-origin`, `window.localStorage` (sau `sessionStorage`) aruncă `SecurityError` ori întoarce `null`. O aplicație care îl citește direct la pornire se oprea cu pagină goală sau cu funcții lipsă (constatat în auditul din 19–20 noiembrie 2026, la mai multe aplicații ale portofoliului). Începând cu 1.8.1, **`core` pune în loc o stocare doar în memorie** — aceeași interfață (`getItem/setItem/removeItem/clear/key/length`, și `localStorage.cheie = valoare`, `in`, `delete`, `Object.keys` unde există `Proxy`) — iar aplicația pornește și funcționează pe parcursul sesiunii; datele dispar la închiderea paginii (nu există unde să fie păstrate).

* Se activează **doar** când accesul aruncă sau valoarea lipsește; o stocare care funcționează nu este atinsă, iar o eroare de cotă la scriere (`QuotaExceededError`) nu o înlocuiește (datele existente rămân citibile).
* `FFF.storageVolatile === true` arată că s-a trecut pe memorie; aplicația poate avertiza utilizatorul că „modificările nu se salvează în acest browser”.
* Modulele kitului (`FFF.store`, copia de siguranță) folosesc aceeași stocare în memorie: `FFF.store.available()` întoarce `false`, `FFF.store.set()` întoarce `false` (nu pretinde că a salvat durabil), iar exportul copiei de siguranță cuprinde datele din sesiune.
* ES5, fără rețea. Test: `node test/storage-guard.test.mjs` (22 de verificări: getter care aruncă `SecurityError`, `undefined`, `null`, stocare funcțională neatinsă, cotă depășită).

**Cod fără secvențe care păcălesc ștampilatoarele naive.** Un comentariu din `view.js` conținea textul «<style>». O unealtă care ștampilează CSP cu un regex peste tot documentul (`<style>(.*?)</style>`, cazul `web/stamp-site-csp.py` din VERIGA) lua acel text drept început de bloc și calcula hash-ul pentru o bucată greșită din pagină (de la comentariu până la `</style>`-ul real), iar stilul real nu avea hash: browserul îl bloca și toate cele 8 pagini ale site-ului VERIGA apăreau fără aspect (v1.5.0 și v1.5.1), fără ca `--check` al ștampilatorului să observe, fiindcă folosea același regex. Comentariul este reformulat, iar `test/inline-safe.test.mjs` (22 de verificări) interzice în codul kitului secvențele `<style`, `</style`, `<script`, `</script` și `<!--`. Verificarea `check` a kitului scoate deja corpul scripturilor înainte de a căuta elementele `<style>`.

**Ținte tactile fără ecran tăiat.** Ghidajul `FFF.ux` care mărește controalele mici la 44 px verifica doar `document.documentElement.scrollWidth`; într-o pagină cu `html, body { overflow-x: hidden }` (frecvent în aplicațiile cu bară fixă de butoane) pagina nu derulează, deci un rând de 9 butoane mărit la 44 px ieșea din ecran fără ca ghidajul să observe, iar ultimul buton rămânea tăiat (constatat în FieldObserver, 360 px). Acum ghidajul măsoară și `document.body.scrollWidth` și, pe grupul de frați, `scrollWidth` al părintelui (dacă acesta nu are derulare proprie): dacă mărirea ar face conținutul mai lat decât părintele, grupul rămâne neatins (`data-fff-nosz`). Test: `node test/ux.test.mjs` (verificările noi eșuează fără corectură).

**`release`: aplicații construite din surse.** Dacă `index.html` este generat de un script de build (`build.py`, `build.mjs`), `release` scrie numai în pagină, iar următorul build ar reveni la versiunea și kitul vechi. `fff.config.json → "sourceFiles": ["src/template.html", "engine.js", "package.json"]` face ca `release` să aducă și sursele la zi (în șablonul HTML: blocul de kit, blocul `fff-info`, `data-fff-hash`, versiunea și data; în JSON: `version`, `updated`; în cod: constantele de versiune). Scriptul de build nu este rulat de `release`: rulează-l după și verifică să nu schimbe pagina. Test: `node test/release.test.mjs`.

**`release`: ștampile de versiune în alte fișiere.** O aplicație care încarcă la cerere pachete de limbă ștampilate cu versiunea construcției (de ex. `NomiaPack("fr","1.1.3",[…])`, respinse de pagină dacă ștampila diferă de `BUILD`) rămânea, după un `release`, cu pachetele nerecunoscute: limbile se întorceau la textul original. `fff.config.json → "versionFiles": ["i18n/*.js"]` (căi relative, `*` doar în numele fișierului; câmpul nu ajunge în `app.json`) face ca `release` să ridice, în aceste fișiere, versiunea veche scrisă între ghilimele la cea nouă (pasul apare în raport ca `steps.versionFiles`, iar fișierele în `changed`). Test: `node test/release.test.mjs` (10 verificări noi).

**`info`: numele aplicației din `<title>`-ul documentului.** `name` din `app.json`/`fff-info` era primul `<title>` din fișier, inclusiv cel dintr-un șablon SVG/KML din script (`<title>' + xml(…) + '</title>`) când scriptul mare stă în `<head>` înaintea `<title>`-ului real: la 8 aplicații numele ajunsese un fragment de cod. Se ignoră acum conținutul `<script>`, `<style>` și comentariile.

## Novități în 1.8.0 (17 noiembrie 2026)

**Compatibilitate cu browsere mai vechi** — un strat nou, `compat` (`src/compat.js`), pus de `apply` în fiecare pagină ca `<script id="fff-compat">`, **primul** dintre scripturi, în ES5 pur, ca să poată vorbi și în browsere care nu pot rula restul kitului. Prag garantat (se schimbă într-un singur loc, `tools/compat/compat.config.json` din hub): **Chrome/Edge 55+ (Edge vechi 15+), Firefox 52+, Safari/iOS 10.1+**, sintaxă ES2017.

* **Rezerve de API definite doar dacă lipsesc**: `Object.entries/values/fromEntries/hasOwn`, `padStart/padEnd/trimStart/trimEnd`, `replaceAll`, `matchAll`, `at`, `flat/flatMap`, `findLast`, `Promise.finally/allSettled/any`, `structuredClone`, `queueMicrotask`, `requestIdleCallback`, `globalThis`, `crypto.randomUUID`, `AbortController`, `replaceChildren`, `toggleAttribute`, `Blob.arrayBuffer/text`, `toBlob`, `roundRect`, derulare cu opțiuni, `navigator.clipboard`, `IntersectionObserver`, `ResizeObserver` (lista completă și limitele: `SPEC.md` § FFF.compat).
* **`<dialog>` emulat** când elementul nu există (Firefox < 98, Safari/iOS < 15.4): `show/showModal/close`, `open`, `returnValue`, evenimentele `cancel`/`close`. Dialogurile kitului (`FFF.dialog`, „Transparență”, copia de siguranță) merg la fel.
* **`FFF.rx(sursă, flaguri[, rezervă])`** pentru expresii regulate pe care un motor vechi nu le poate scrie ca literal (`\p{L}`, lookbehind, steagul `s`): nativ când se poate, altfel rescris/emulat; **`FFF.imp(url)`** pentru `import()` dinamic (scriptul `<script type="module" id="fff-imp">`).
* **Avertisment în 8 limbi** când lipsește ceva de bază (nu un ecran gol): clasa `fff-too-old`. Aplicația își declară cerințele peste prag cu `FFF.compat.need('BigInt')`.
* **CSS de rezervă** pentru motoare fără `:where()`/`:not(listă)` (`html.fff-oldsel`), fără `gap` în flex (`html.fff-no-flexgap`), fără `<dialog>` (`html.fff-no-dialog`); declarații duble înaintea `calc(… env())`.
* **`build.mjs check`** cere, la kit ≥ 1.8.0, blocurile `fff-compat` și `fff-imp`; `apply` și `release` le pun singure. Kitul și toate aplicațiile din portofoliu sunt coborâte la ES2017 și verificate cu `tools/compat/` din hub (`audit.mjs --gate`, `smoke.mjs`, `lower.mjs`, `kit-sync.mjs`); ghidul autorilor: `docs/GHID-AUTORI.md` § 10, reperul complet: `docs/COMPATIBILITATE.md`.
* Test: `node test/legacy.test.mjs` — fără un browser vechi în mediul de test, simulează lipsa API-urilor și a sintaxei regex (ștergere înainte de scripturile paginii) și compară rezultatele rezervelor cu cele native.
* **`FFF.p2p`**: evenimentul `open` se emite **o singură dată** (la oaspete canalul vine deja deschis și browserul trimite apoi un al doilea `open`), iar mesajele care sosesc înaintea lui (Chrome le poate livra primele) se rețin — cel mult 64 — și se dau imediat după ce ascultătorii lui `open` s-au înregistrat; înainte, primul mesaj al celuilalt capăt se putea pierde. Codul de asociere are și varianta **necomprimată** (`compress:false`, bifa „cod compatibil” din dialog) pentru dispozitive fără `DecompressionStream` (detalii: `docs/p2p.md`).
* **`FFF.p2p`: primul mesaj al oaspetelui nu se mai pierde.** Chrome aruncă mesajele care ajung la gazdă înainte ca ea să vadă canalul deschis (~5–7 % din conexiuni, verificat cu `onmessage` brut). Gazda trimite acum `{"_fff":"ready"}` la `open`, iar `send()` la oaspete ține mesajele într-o coadă (≤ 64, în ordine) până aude de la gazdă; după 3 s le trimite oricum (gazdă cu kit vechi). Detalii în `docs/p2p.md`.
* **`FFF.view`: corecția `vh`/`vw` sub zoom nu mai creează `<style>`** — sub un `style-src` strict (doar hash-uri) elementul era blocat și raportat ca încălcare CSP; acum folosește o foaie construibilă (`adoptedStyleSheets`) sau, în browsere vechi, rescrie regulile pe loc prin CSSOM (detalii în secțiunea „FFF.view”; `test/view.test.mjs`, ambele căi, sub CSP strict).
* **`build.mjs check` și hash-urile de stil**: când `style-src` nu are `'unsafe-inline'`, orice alt `<style>` inline (al aplicației, al widgeturilor) trebuie acoperit de un hash în `style-src` — altfel eroare «stilul inline … hash lipsă sau învechit», pentru că browserul l-ar bloca și pagina ar rămâne fără aspect; `<noscript>` și textul din scripturi se ignoră (`test/build.test.mjs`). `pwa` păstrează, la reaplicare, hash-urile de stil **curente** (nu pe cele din prima aplicare) și decodează referințele numerice din `<meta>`/manifest (`&#39;`, `&#x27;`, `&#8217;`); `release` ridică și constantele de dată fără versiune pe aceeași linie (`APP_DATE = "…"`, `updated: '…'`).
* **CI**: workflow-ul reutilizabil `ci/fff-check.yml` rulează pe `ubuntu-26.04` cu Node.js 26 implicit (intrarea `node-version`; nu mai veche de 24); copia din hub trebuie să fie identică cu cea din kit (`test/ci.test.mjs`).

**Notă 1.7.0:** așezarea controalelor flotante a fost refăcută: bara de zoom `FFF.view` stă pe marginea din **dreapta**, la mijlocul înălțimii, iar panoul „Aa” (`FFF.a11y`) se așază deasupra butonului și o acoperă cât timp e deschis (`test/a11y.test.mjs`). Descrierea „bara pe stânga” din 1.6.0 de mai jos e depășită.

## Novități în 1.6.0 (15 noiembrie 2026)

**Modulul nou `a11y` (`FFF.a11y`)**: accesibilitate la fel în toate aplicațiile, după modelul din BRAZDA. Ordinea în build: `… exit, view, a11y, ux …`; se activează cu `--modules …,a11y`.

* **Butonul „Aa”** (jos, în dreapta) deschide panoul „Opțiuni de accesibilitate”: mărimea textului (A− / A+, 85–160 %), contrast ridicat, fără animații, text lizibil (spațiere mărită), linkuri subliniate + focus accentuat, citire cu voce (textul selectat sau cel vizibil pe ecran, în bucăți scurte, în limba paginii), resetare, închidere (și Esc). Textul în 8 limbi (fr/it/es/pt/hu/de: traduceri automate, neverificate nativ).
* **Săgeata „Înapoi sus”** apare după derulare; găsește singură zona derulabilă (pagina sau un panou mare al aplicației) și mută focusul pe `<main>`/`<h1>`.
* **„Sari la conținut”**: legătură vizibilă doar la focus, pusă numai dacă pagina are `<main>`/`[role=main]`/`<h1>` și nu are deja una.
* **Fereastra se potrivește mereu ecranului**: lățimea, înălțimea maximă și poziția panoului se recalculează din fereastra vizibilă (`visualViewport`) la redimensionare, rotire și tastatură; panoul se derulează în el însuși, iar zoom-ul paginii (`FFF.view`) e compensat (`--fff-zinv`), deci nu se mărește peste ecran. Butoanele își caută pe marginea din dreapta un loc în care nu acoperă niciun control (altfel rezervă o gutieră, `fff-apad`).
* **Mărimea textului** = proprietatea CSS `zoom` pe `<body>` (merge și în aplicațiile cu dimensiuni în px); fără `zoom`, se scalează fontul lui `<html>`. Interfața kitului stă direct sub `<html>`, deci nu e scalată. Setările: `fff.<slug>.a11y`; la prima vizită se respectă „mișcare redusă” și „contrast mai mare” din sistem.
* **Contrast ridicat**: negru/alb/cyan cu reguli de specificitate 0 (aplicația le poate bate); casetele colorate mici (pătrate de tablă, ștampile, bare de progres) își păstrează culoarea (`data-fff-keep`).
* Nu apare în iframe, în modul chioșc/încorporat (`?kiosk=1`, `?embed=1`, `?noa11y=1`) și în browsere automatizate (`navigator.webdriver`; se forțează cu `?fffa11y=1`). Se oprește cu `<meta name="fff-a11y" content="off">`. API: `FFF.a11y.{open, close, toggle, get, set, reset, speak, stop, up, refit, mount, show, hide, element}`; evenimentul `a11y` pe `FFF.bus`.

**`FFF.view`: bara de zoom cu lupă („−”, „+”) și „potrivire ecran” stă acum mereu pe marginea din STÂNGA** (dreapta e a panoului de accesibilitate); caută tot cea mai liberă înălțime, iar dacă nu există, rezervă gutiera din stânga. Bara e pusă sub `<html>`, nu sub `<body>`, ca zoom-ul textului să n-o scaleze.

Test: `node test/a11y.test.mjs` (46 de verificări: montare condiționată, setări, persistență, axe, potrivire pe 4 ecrane și sub zoom mare, săgeată, loc liber, „Sari la conținut”).

## Novități în 1.5.0

### FFF.ux (modulul `ux`) — confort la atingere și satisfacție la utilizare

- **Ținte de atingere ≥ 44 px** pe ecrane tactile (`pointer: coarse`): butoane, file, selecturi, câmpuri (CSS cu specificitate 0 pentru cele fără stil propriu, plus o trecere din JS pentru cele cu înălțime fixă în aplicație). Pe desktop nimic nu se schimbă.
- **Câmpuri cu text ≥ 16 px** pe ecrane tactile — iOS nu mai mărește pagina intempestiv la focus. Un câmp poate păstra mărimea proprie cu `data-fff-nouxfont`.
- `touch-action: manipulation` (fără întârzierea de 300 ms), apăsare vizibilă (`:active`), selecția de text dezactivată pe butoane, derulare lină (respectă „mișcare redusă”), cuvinte lungi rupte în loc să iasă din ecran.
- **Confirmare discretă** (toast, 8 limbi) la copiere în clipboard și la salvarea unui fișier (`<a download>`), **doar dacă aplicația nu și-a afișat deja propria confirmare** (nu apare dublura).
- **Tasta „/”** duce focusul în câmpul de căutare; **Esc** îl părăsește.
- Controalele vizibile mai mici de 44 px (inclusiv legăturile ne-inline) primesc `min-height`/`min-width` de 44 px (`data-fff-sz`), și peste stilul propriu fix al aplicației; se sar casetele/radio/range, legăturile din text, elementele ascunse vizual și celulele de tablă (≥ 8 frați identici, aproape pătrați). Dacă mărirea unui grup de frați ar lărgi pagina, grupul rămâne neatins (`data-fff-nosz`). Oprire pe element sau pe rădăcină: `data-fff-nosz`.
- Opriri: `<meta name="fff-ux" content="off">` sau `?noux=1`. Teste: `node test/ux.test.mjs`.

## Novități în 1.4.0

### FFF.view (modulul `view`) — antete de tabel fixe, zoom și zoom automat

* **Antete de tabel fixe la derulare** în toate aplicațiile: regulile CSS au specificitate 0 (`:where`), deci stilul propriu al aplicației are prioritate. Antetele pe mai multe rânduri se așază unul sub altul; un antet fără fundal primește fundalul părintelui ca să nu se vadă rândurile prin el. Dacă tabelul e într-un container care taie sau derulează pe orizontală (`overflow`), containerul primește `max-height: 85vh` și derulează pe verticală, ca antetul să rămână fix în el.
* **Bară de jos cu trei iconițe**: micșorează (−), mărește (+) și „zoom automat” (readuce la valoarea calculată). Se așază în colțul/centrul liber al marginii de jos, se estompează după câteva secunde, are etichete în 8 limbi și mărime constantă (contra-zoom). Alegerea utilizatorului se păstrează în `fff.<slug>.view`.
* **Zoom automat la încărcare**: `zoom` CSS pe `<html>`, calculat din mărimea textului de bază (țintă 18 px pe telefon, 19 px pe tabletă, 20 px pe ecran mare) și din lățimea ocupată de text (conținut îngust și centrat se lărgește la ecran), cu plafon la ~26 px de text și 2,2×. **Autoverificare**: dacă ar apărea derulare orizontală nouă (sau o pagină care încăpea pe verticală ar începe să se derulească), factorul se înjumătățește, iar în ultimă instanță rămâne 1. Pagina care are deja derulare orizontală sau e dominată de `<canvas>`/`<video>`/`<iframe>` nu primește zoom automat.
* **Unități de viewport sub zoom** (`vh`, `vw`, `vmin`, `vmax` și variantele `d`/`s`/`l`): `zoom` mărește tot, dar aceste unități rămân măsurate pe fereastra reală, deci un panou cu `height: calc(100vh - 60px)` ar depăși ecranul. Kitul înmulțește unitatea cu `--fff-zinv` (= 1/zoom) fără să creeze vreun element `<style>` (un `style-src` strict, doar pe hash-uri, îl blochează și îl raportează ca încălcare CSP): în browserele moderne copiază regulile într-o foaie **construibilă** (`adoptedStyleSheets`: Chrome 73+, Firefox 101+, Safari 16.4+), iar în cele mai vechi le rescrie **pe loc** prin CSSOM (`rule.style.setProperty`, permis de CSP; valoarea învelită e identică cu originalul la zoom 1, deci cascada rămâne neatinsă). Verificat în `test/view.test.mjs`, pe ambele căi, sub CSP strict.
* Bara și zoom-ul nu apar în iframe, cu `?kiosk=1`, `?embed=1`, `?noview=1`, în browsere automatizate (`navigator.webdriver`, ca testele să vadă pagina neschimbată) și în browsere fără `zoom` CSS. `<meta name="fff-view" content="off">` oprește totul, `sticky` păstrează doar antetele fixe, `noauto` păstrează bara fără zoom automat. API: `FFF.view.{zoomIn, zoomOut, reset, get, set, refit, hide, show, mount({force:true}), sticky}`.
* Butonul ✕ (`exit`) și bara de zoom își păstrează mărimea la orice zoom și nu se suprapun (fiecare își alege colțul liber).

## Novități în 1.3.0

### FFF.exit (modulul `exit`) — „cum închid aplicația?” pe telefon
Pe telefon aplicațiile se deschid în filă nouă și multe trec în plin ecran, deci nu mai e vizibilă nicio bară de browser. Modulul pune un buton mic ✕ (44 px, se estompează după câteva secunde) într-un **colț liber**: caută primul colț (dreapta-sus, stânga-sus, dreapta-jos, stânga-jos) în care nu e niciun element atins, și recalculează după rotire și la plin ecran. Atingerea cere confirmarea „Închizi aplicația?” (Închide / Rămâi). „Închide” iese din plin ecran, încearcă `window.close()` (merge pentru fila deschisă din hub), iar dacă fila rămâne deschisă (aplicație instalată, filă cu istoric) întoarce în hub: `history.back()` când s-a venit de acolo, altfel `https://chiuta.ro/` (schimbabil cu `<meta name="fff-hub" content="https://…">`).

* Apare doar pe ecrane tactile, în pagina de sus (nu în iframe), nu cu `?kiosk=1`, `?embed=1`, `?noexit=1` și nu în browsere automatizate (`navigator.webdriver`), ca testele care apasă la întâmplare să nu închidă pagina.
* Se oprește cu `<meta name="fff-exit" content="off">` sau din cod cu `FFF.exit.hide()`; `FFF.exit.mount({force:true})` îl arată și pe desktop; `FFF.exit.close()` face aceeași ieșire din orice buton al aplicației.
* Textele sunt în cele 8 limbi (`i18n/exit.json`) și urmăresc `lang`.
* Limită: dacă aplicația pune în plin ecran doar un element, butonul se mută în el, dar nu peste un `<video>`/`<canvas>`/`<iframe>` ca element plin-ecran; într-un PWA instalat fila nu poate fi închisă din script, deci „Închide” duce în hub.

## Novități în 1.2.1

* `core`: `navigator.clipboard.writeText` este învelit. Dacă API-ul respinge (pagina fără focus, permisiune refuzată), kitul încearcă `execCommand('copy')`; dacă nici asta nu merge, respingerea rămâne pentru apelant, iar o respingere neprinsă de nimeni este marcată ca tratată, ca pagina să nu producă o eroare JavaScript. Descoperit de testul de stres (500 de acțiuni aleatorii pe fiecare aplicație).

* `release`: ridicarea versiunii atinge acum și constantele din codul aplicației (`const VERSION = '…'`, `UPDATED = '…'`, „v…” în titlu), nu doar meta, `#app-version`, `sw.js`, README și teste. Comentariile și liniile despre versiunea kitului rămân neatinse. Descoperit când auditul a arătat 36 de aplicații cu versiunea veche afișată după rollout-ul 1.2.1.

## Novități în 1.2.0

Module noi (opt-in: `node build.mjs apply <dir> --modules core,store,dialog,label,bundle`; aplicațiile existente nu se schimbă până nu le adaugi): **`dialog`**, **`store`**; reguli noi în `check`; comenzile `release` / `release-all`; CI reutilizabil; `tools/portable-tests.mjs`; `tools/i18n-parity.mjs`.

### FFF.dialog (modulul `dialog`)

Dialoguri și notificări accesibile, în locul `alert/confirm/prompt` native. Toate sunt `<dialog>` modal nativ (`showModal`), cu `role="dialog"`, `aria-modal`, `aria-labelledby`/`aria-describedby`, Escape (via evenimentul `cancel`), capcană de focus (Tab/Shift+Tab) și restaurarea focusului la elementul care a deschis dialogul.

* `await FFF.dialog.confirm(mesaj, {title, yes, no, danger, focus})` → `true` / `false` (Escape = `false`; focusul inițial e pe „Anulează”, sau pe „Da” cu `focus:'yes'`; `title:false` = fără titlu).
* `await FFF.dialog.alert(mesaj, {title, ok})` → `undefined` la închidere.
* `await FFF.dialog.prompt(mesaj, valoareImplicită, {title, yes, no, placeholder, type, multiline, maxlength, required, validate})` → șir sau `null` (Escape/Anulează). `validate(v)` întoarce `true` sau un text de eroare, afișat în `role="alert"`.
* `FFF.dialog.choice(mesaj, [{label, value, primary, danger}], {title})` → `value` al butonului ales sau `null` (Escape); `FFF.dialog.show(mesaj, text, {title, ok})` afișează un text selectat, în citire (pentru copiere).
* `FFF.dialog.toast(text, {type:'info|success|warning|error', timeout, action})` și `FFF.dialog.notify(...)` (sinonim): regiune `aria-live` (politicoasă; `error`/`warning` → asertivă), maximum 4 simultane, cronometrul se oprește la hover/focus, `popover="manual"` (deasupra dialogurilor modale; sub un modal sunt vizibile, dar inerte). Regiunile se creează la nevoie și se scot la 1,5 s după ultimul toast, deci nu rămân în `outerHTML`.
* `FFF.dialog.closeAll()`, `FFF.dialog.isOpen()`.
* Texte în 8 limbi (`i18n/dialog.json`, în limba `FFF.lang()`); țintele au minimum 44 px pe `pointer:coarse`. Tema: `--fff-bg/fg/muted/line/btn/accent/accent-fg/font` plus `--fff-bad`, `--fff-ok` și, pentru toasturi, `--fff-toast-bg`, `--fff-toast-fg`, `--fff-toast-accent`.
* `FFF.bundle.confirm` (dialogurile de import/export) este acum un strat peste `FFF.dialog` când modulul e prezent; altfel rămâne implementarea veche.

**Migrare din `ffAsk` / `ffShow` / `ffPrompt`.** Modulul definește `window.ffAsk`, `window.ffShow`, `window.ffPrompt` ca aliasuri (doar dacă aplicația nu le definește deja): `ffAsk(mesaj, opț)` → `FFF.dialog.confirm`, `ffShow(mesaj, text, opț)` → `FFF.dialog.show`, `ffPrompt(mesaj, valoare, opț)` → `FFF.dialog.prompt`, toate întorc promisiuni, fără titlu implicit. Pași: (1) adaugă `dialog` la module; (2) șterge blocul propriu `ffdlg` (CSS + JS) din aplicație, ca aliasurile kitului să preia apelurile; (3) înlocuiește treptat `ffAsk(...)` cu `FFF.dialog.confirm(...)`; (4) regula `native-dialog` din `check` găsește apelurile `alert(`/`confirm(`/`prompt(` rămase.

### FFF.store (modulul `store`)

Stocare cu prefix de slug, JSON sigur: `FFF.store.get(k, implicit)`, `set(k, v)`, `remove(k)`, `keys()`, `has(k)`, `owns(numeComplet)`, `appPrefix` (`"<slug>."`), `lastError`.

* Cheile se scriu ca `<slug>.<k>`; citirea cade (rezervă) pe `fff.<slug>.<k>` (spațiul vechi al kitului, folosit de `srs`/`tts`), apoi pe memorie.
* Nu aruncă niciodată: cotă depășită, `localStorage` blocat, JSON circular/BigInt → `set` întoarce `false`, valoarea rămâne în memorie, `lastError = {op, key, quota, message}` și se emite `store:error` pe `FFF.bus`.
* Integrare: cheile `<slug>.*` sunt „cunoscute” pentru `FFF.bundle` (export/import/ștergere, fără avertismentul de chei nedeclarate), iar `FFF.store.freeze()` (restaurare) le blochează ca pe toate scrierile.
* **`FFF.store.migrate({'vechi':'nou', 'prefix_*':'nou.*'}, {wrap, dryRun, dropOld})`** → `{moved, same, conflicts, missing, errors, frozen}`. Idempotentă: copiază valoarea brută, verifică citirea înapoi, abia apoi șterge cheia veche; **nu suprascrie niciodată** o valoare nouă (identică → doar șterge vechea; diferită → `conflicts`, rămân ambele). La cotă depășită cheia veche rămâne. Nu atinge chei `fff.*`; nu face nimic cât timp stocarea e înghețată. Emite `store:migrated`.

**Rețetă de migrare într-o aplicație existentă** (cheile literale `count`, `note`, `theme_dark` → `<slug>.…`): (1) adaugă `store` (înaintea `bundle`) la module; (2) la pornire, înainte de prima citire: `FFF.store.migrate({count:'count', note:'note', theme_dark:'theme', 'save_*':'slot.*'});` (rulează la fiecare pornire, e ieftină și idempotentă); (3) înlocuiește `localStorage.getItem('count')` cu `FFF.store.get('count', 0)` etc.; (4) copiile de siguranță `.fff.json` vechi, cu nume vechi de chei, se importă tot; apelează `migrate` după import (ascultă `bundle:imported`). Dacă aplicația are date mari sau chei dinamice, păstrează cheile și doar prefixează-le (`storagePrefixes` în `fff.config.json` le acceptă pentru regula `unprefixed-storage`).

### Reguli noi în `build.mjs check`

Avertismente în `--lax` (implicit la `release --lax`), **erori** în modul strict (implicit). Sunt euristice (scanner de comentarii/șiruri, nu parser): chei sau apeluri construite dinamic nu se văd.

| regulă | ce caută |
|---|---|
| `unprefixed-storage` | chei literale `getItem/setItem/removeItem/localStorage['…']` și constante `…KEY = '…'` fără prefixul slugului (`<slug>`, `<slug>.`, `_`, `:`, `-`, `/` sau camelCase), fără `fff.`. Acceptate fără prefix: `lang`, `language`, `locale` (le citește `FFF.lang()`) și sondele `__t`. Prefixe suplimentare: `fff.config.json → storagePrefixes`. `sessionStorage` e ignorat. |
| `native-dialog` | apeluri directe `alert(`/`confirm(`/`prompt(` (și `window.…`) în JS inline și în atribute `on*`. Metodele (`x.confirm(…)`) și definițiile nu contează. |
| `cdn-without-sri` | `<script src>`, `<link rel=stylesheet|modulepreload|preload as=script|style>` și `createElement('script')` + `.src` către `http(s)://` extern (nu `localhost`) fără `integrity`. |
| `i18n-parity` | chei lipsă între limbi în dicționarele paginii (formate: limbă→chei, cheie→limbi, tablouri pe limbă, scripturi JSON, tabele `|`). Un dicționar completat la rulare (`T[l].x = …`) nu se vede: suprimă justificat. |

**Excepții** în `fff.config.json`: `{"exceptions":[{"rule":"native-dialog","reason":"min. 8 caractere"}], "storagePrefixes":["acordaj"]}` (regulile CSP existente se suprimă tot cu `cspExceptions`; ambele liste sunt citite). Scanarea de paritate i18n poate rula și singură: `node tools/i18n-parity.mjs --app <dir|fișier> [--used] [--json] [--max N]` (cod de ieșire 0 = paritate, 1 = lipsuri, 2 = utilizare; `--used` verifică și `data-i18n`).

### `release` și `release-all`

```
node build.mjs release <dir> [--bump patch|minor|none] [--to X.Y.Z] [--date AAAA-LL-ZZ] [--slug S] [--add-modules a,b] [--modules lista] [--lax] [--dry-run] [--no-tests] [--no-readme] [--json] [--init]
node build.mjs release-all <rădăcină> [aceleași opțiuni] [--only a,b] [--skip a,b] [--report raport.json]
```

Pași: (1) ridicarea versiunii (`--bump`, implicit `patch`; `none` = nu o schimbă) în toate locurile standard: `<meta application-version>` și `last-updated`, textul `#app-version`, `sw.js` (`VERSION="…"`), `README*.md` (linia „Versiune · Ultima actualizare”, 8 limbi), versiuni scrise în teste (rândurile despre versiunea kitului nu se ating); (2) `apply` kit **păstrând** slugul, modulele și `fff-disable` existente (`--add-modules` adaugă); (3) `fixcsp`; (4) `info` (`app.json`, `data-fff-hash`); (5) `check` (strict implicit, `--lax` pentru primul val). `--dry-run` lucrează pe o copie temporară și nu scrie nimic în aplicație. `release-all` descoperă `<rădăcină>/<depozit>/index.html` și `<rădăcină>/chiuta.github.io/apps/*/index.html` (nu și rădăcina hubului), continuă după erori și scrie un raport JSON. `release` nu rulează `git`.

### CI (GitHub Actions)

`ci/fff-check.yml` este un workflow reutilizabil (`on: workflow_call`): `check` strict, testele aplicației (Playwright, `tests/*.test.mjs`), derivă față de kit (`release --dry-run --bump none` nu trebuie să schimbe `index.html`/`app.json`) și axe (`ci/axe-check.mjs`: pagina și dialogul Transparență, luminos/întunecat, 1366 și 360 px). Intrări: `app-dir`, `kit-repo`, `kit-ref`, `lax`, `drift`, `run-tests`, `test-glob`, `axe`, `node-version`, `playwright-version`, `axe-version`. Permisiuni minime (`contents: read`), fără secrete, doar acțiuni `actions/*`.

Cum se adaugă: (1) o dată, în hub: `node fff-kit/tools/add-ci.mjs --hub <cale-hub>` copiază workflow-ul reutilizabil în `<hub>/.github/workflows/fff-check.yml` (de comis și publicat); (2) pentru depozitele aplicațiilor: `node fff-kit/tools/add-ci.mjs <rădăcină> [--lax] [--kit-ref REF] [--app-dir DIR] [--dry-run] [--force]` scrie `.github/workflows/fff-check.yml` (din `ci/caller.yml`) în fiecare depozit cu `.git`; omite aplicațiile din hub și nu suprascrie un fișier modificat fără `--force`. Nu rulează `git`: comiterea o faci tu. Workflow-ul nu a fost rulat pe GitHub în această etapă.

### `tools/portable-tests.mjs`

Face testele aplicațiilor portabile: `node tools/portable-tests.mjs <aplicație>… [--root <rădăcină>] [--write] [--no-versions] [--json] [--quiet]`. Implicit afișează doar diff-ul (nu scrie). Transformă: calea Chromium → `process.env.CHROMIUM_PATH || undefined`; calea Playwright → `createRequire(process.env.PW_ROOT || import.meta.url)`; calea axe → un helper `__fffAxe()` (`FFF_AXE`, `AXE_PATH`, `axe-core` instalat); versiunile și datele scrise în teste → citite din `app.json` (`__FFF_APP`). Idempotent (marcaj `[fff-portable]`); raportează căile absolute rămase și cazurile „manuale”. Atenție: înlocuiește orice literal egal cu versiunea aplicației din teste, deci verifică diff-ul; testele din subdirectoare nu sunt tratate.

## Teste

```
node fff-kit/test/all.mjs [--timeout=900] [--only=core,bundle] [--skip=ephem] [--list] [--fail-fast]   # TOATE testele autonome, pe rând
node fff-kit/test/core.test.mjs      # 35 verificări
node fff-kit/test/label.test.mjs     # 57 (inclusiv axe în dialog, luminos/întunecat, 360 px, dimensiuni minime 1.1.4)
node fff-kit/test/bundle.test.mjs    # 53 (export/import/ștergere, criptare, rollback, UI)
node fff-kit/test/build.test.mjs     # 79 (apply/idempotență/remove/check/info, politici CSP)
node fff-kit/test/dialog.test.mjs    # 62 (FFF.dialog: API, ARIA, focus, Escape, toast aria-live, axe, 360/1366 px)
node fff-kit/test/store.test.mjs     # 32 (FFF.store: prefix, JSON, cote, migrate idempotentă, freeze/bundle)
node fff-kit/test/rules.test.mjs     # 51 (native-dialog, unprefixed-storage, cdn-without-sri, i18n-parity)
node fff-kit/test/release.test.mjs   # 52 (release/release-all pe copii în /tmp)
node fff-kit/test/portable-tests.test.mjs # 26
node fff-kit/test/ci.test.mjs        # 37 (workflow, add-ci, derivă, axe-check)
node fff-kit/test/share.test.mjs         # kit 1.8.2: bara de distribuire strânsă implicit pe orice ecran (36)
node fff-kit/test/donate.test.mjs        # kit 1.8.2: «Buy Me a Coffee» după utilizare activă, fără suprapuneri (36)
node fff-kit/test/storage-guard.test.mjs # kit 1.8.1: stocare în memorie când localStorage/sessionStorage aruncă sau lipsesc (22)
node fff-kit/test/inline-safe.test.mjs   # kit 1.8.1: codul kitului fără <style>, <script>, <!-- (ștampilatoare cu regex peste tot documentul) (22)
node fff-kit/test/legacy.test.mjs    # kit 1.8.0: strat de compatibilitate (rezerve de API, regex fără \p/lookbehind, <dialog>, avertisment)
node fff-kit/test/hardening.test.mjs # kit 1.1.3: pagehide vs. restaurare, chei la import, rollback, parolă/iterații, export sensibil, anti-clickjacking, politici CSP, derivă, ICE/lockstep, tools/
# + qr, p2p, srs, tts, pii, search, ephem (*.test.mjs), ephem.browser.mjs, kit3-ui.mjs
node fff-kit/test/compat.mjs --inv shots_inv.json --work <dir> --out rezultate.json   # copii ale aplicațiilor existente (nu le modifică pe cele originale)
node fff-kit/test/quine.mjs --work <dir>   # aplicații care își salvează propria copie: fișierul salvat trebuie să rămână funcțional
```

`compat.mjs` aplică `core,label,bundle` (+ `info`) pe câte o copie a fiecărei aplicații și măsoară, cu rețeaua blocată, la 1280×800 și 360×740 după 3,5 s: erori de pagină/CSP noi, depășire orizontală nouă, violări axe noi, cereri de rețea noi, transformarea lui `#app-version` în buton și deschiderea dialogului (după deschiderea panoului „despre” unde elementul e ascuns), axe în dialog (luminos și întunecat), apoi export → ștergere → import cu verificarea valorilor și a faptului că o cheie străină rămâne neatinsă.

Testele folosesc Playwright cu Chromium (`/opt/pw-browsers/chromium`), rețea blocată; variabilele `FFF_TMP` (directorul temporar) și `FFF_AXE` (calea `axe.min.js`) sunt opționale.

## Unelte (`tools/`)

* `tools/fixcsp.py <dir>…` — recalculează hash-urile CSP (apelează `node build.mjs fixcsp`; fără implementare proprie). Necesită Node ≥ 18.
* `tools/ver.py [--apply]` — rescrie linia „Versiune · Ultima actualizare” din `README*.md` (8 limbi) pornind de la `<meta application-version / last-updated>`; fără `--apply` doar numără. `tools/lang.py [--apply]` — adaugă linia „Limbile interfeței”. Portabile: rădăcina e trei niveluri deasupra `tools/` (sau `FFF_ROOT=/cale`) și așteaptă `<rădăcină>/<depozit>/{README*.md,index.html}` plus `<rădăcină>/chiuta.github.io/apps/<aplicație>/…`; sar peste aplicațiile fără `index.html` sau fără README. Se rulează cu `python3 -I`.
* `tools/add-ci.mjs`, `tools/portable-tests.mjs`, `tools/i18n-parity.mjs` — vezi „Novități în 1.2.0”.
* `tools/gen-ephem.mjs`, `gen-stars.mjs` — generatoarele modulului `ephem` (vezi `docs/ephem.md`).

## Limite (pe scurt, pe cinstite)

* **Traduceri**: `ro` și `en` sunt scrise de autor; `fr, it, es, pt, hu, de` sunt traduse automat și **neverificate de vorbitori nativi** (inclusiv modulul `quality`: HU/DE traduse automat, neverificate nativ).
* **Modulul `quality`**: dialogul „Calitate și securitate” se deschide cu `FFF.quality.open()`, la adresa `#calitate` sau, pentru aplicațiile cu router propriu pe hash unde `#calitate` nu merge, cu `?calitate` ori `?calitate=1` în `location.search` (de ex. `index.html?calitate`). Schimbare fără ridicarea versiunii kitului (rămâne 1.8.3 + modul quality).
* **Analiza este statică**: `egress`, `permissions` și `storageKeys` provin din citirea codului, nu dintr-o garanție de rulare. Pot apărea false pozitive (cod mort din biblioteci) și false negative (URL-uri sau chei construite dinamic, cod încărcat din blob-uri). `--probe` ajută, dar acoperă doar ce se întâmplă în 3,5 s fără interacțiune. Verificarea tehnică de referință rămâne fila „Rețea” a browserului și CSP-ul din `<meta>`.
* **Doar `localStorage`**: IndexedDB, Cache Storage, cookie-urile și `sessionStorage` nu intră în copia de siguranță și nu sunt șterse; dialogul avertizează când aplicația folosește IndexedDB. Accesul direct la proprietăți (`localStorage.cheie = …`, `localStorage["cheie"]`) ocolește metodele observate și deci nu este indexat, iar înghețarea scrierilor din timpul restaurării nu îl poate opri.
* **Origine partajată**: pe `chiuta.github.io` toate aplicațiile împart același `localStorage`. Indexul este pe slug, dar o aplicație care enumeră și citește toate cheile (`Object.keys(localStorage)` + `getItem`) își „însușește” și cheile altora, iar „Șterge datele aplicației” le-ar șterge (cu confirmare și număr de chei afișat).
* **Aplicații care își salvează propria copie** (`document.documentElement.outerHTML` → descărcare): kitul nu le strică (blocul kit e static, dialogul nu rămâne în DOM), dar copia salvată conține un `data-fff-hash` care nu mai corespunde, iar datele din fișier nu sunt în `localStorage`, deci nu intră în `.fff.json`. Se marchează cu `"selfModifying": true` în `fff.config.json` (dialogul afișează avertismentul) sau, dacă e nevoie, cu `disable`.
* **Hash-ul nu e o semnătură**: dovedește doar că fișierul coincide cu valoarea declarată *în el însuși*; cine poate modifica fișierul poate modifica și hash-ul. Util pentru a verifica o descărcare față de valoarea publicată separat (de ex. în README sau pe pagina de pornire).
* **CSP**: hash-urile se calculează pe textul exact al scripturilor; fișierele cu CRLF în scripturi pot avea hash-uri diferite după normalizarea făcută de browser (build-ul avertizează).
* **Context sigur**: criptarea cere Web Crypto (`https:` sau fișier local); fără el, exportul/importul criptat dă o eroare tradusă. SHA-256 are rezervă în JS.
* **Teme**: dialogul preia culorile deschis/închis din fundalul paginii gazdă (altfel din `prefers-color-scheme`); variabilele `--fff-bg`, `--fff-fg`, `--fff-muted`, `--fff-line`, `--fff-btn`, `--fff-accent`, `--fff-accent-fg`, `--fff-font`, `--fff-bad`, `--fff-ok`, `--fff-toast-bg`, `--fff-toast-fg`, `--fff-toast-accent` pot fi setate de aplicație.

## Terți

Niciun cod de terți în kit. Testele folosesc Playwright și axe-core (MPL-2.0) doar local, ca instrumente de dezvoltare; nu sunt incluse în aplicații.
