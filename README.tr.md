# chiuta.ro: „sınırsız” uygulamaların merkezi

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · **Türkçe** · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Bu merkez, **161 tek dosyalı uygulamayı** (tek HTML sayfaları, çoğunlukla çevrimdışı) ve 4 yerel programı (OSATURA, VERIGA, TEZAUR, LegatorOCR), bunların ortak kiti `fff-kit`'i, birbirlerine sunucusuz sonuç aktarmalarını sağlayan `.fff.json` zarfını ve her şeyi dürüst tutan araçları bir araya getirir: katalog, denetim, kaynak sağlığı. Hesap yok, telemetri yok, reklam yok; MIT lisansı; arayüz 8 dilde (ro, en, fr, it, es, pt, de, hu).

*Kısaca İngilizce:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Burada neler var

| Yol | Nedir |
|---|---|
| `index.html` | katalog (kartlar, künyeler, evrensel arama, takımyıldızı, „Ne yapman gerektiğini söyle” planlayıcısı) |
| `demo/` | sessiz demo videoları (gerçek ekran kayıtları); **27 dilde altyazı ve transkript** (yapay zekâyla çevrilmiştir, ana dili konuşanlarca gözden geçirilmemiştir; görüntüdeki arayüz uygulamaların dillerinde kalır); `tools/demo-web/subs-extra.mjs` ve `demo-i18n.mjs` bunları `data/demo-i18n/` içinden yeniden üretir |
| `transparenta.html` | denetim sonuçları, **portföy sağlığı**, **ölçülmüş denetim** (uygulama başına puan), dış kaynakların sağlığı; 8 dil |
| `fff-kit/` | ortak kit (CSP, „Şeffaflık” iletişim kutusu, yedekleme, i18n, p2p, sync, bridge…) ve `build.mjs` |
| `tools/` | katalog eşitleme, ortak `fff-*.js` motorları, zarf enjektörü, denetim (`audit-run.mjs`), saldırgan test bataryası (`audit-adversarial.mjs`), sağlık panosu (`portfolio-health.mjs`), kaynak yenileme (`refresh/`) |
| `data/` | `catalog-meta.json` (künyeler, ilişkiler, kapsam, durum), `score-legacy.json` (kullanımdan kaldırılmış elle puanın arşivi), `flows.json` (akışlar), `sources.json` + `source-health.json` (dış kaynaklar), `transparenta.json` (denetim + sağlık) |
| `docs/` | zarf şartnamesi, keşif, akışlar, gök–zaman takımı, alan adları, **yazar kılavuzu**, **geriye dönük değerlendirme**, **saldırgan denetim** |
| `tests/` | merkezin testleri (Node + Chromium, ağ engelli) |
| `ROADMAP.md` | sırada ne var |

## Belgeler

- [Yazar kılavuzu](docs/GHID-AUTORI.md): bir uygulama nasıl bağlanır (zarf, kanıtlar, kapsam, ilişkiler, kaynaklar, ortak motorlar, zorunlu testler, puan).
- [FFF zarfı](docs/FFF-ENVELOPE.md) · [Keşif](docs/DESCOPERIRE.md) · [Akışlar](docs/FLUXURI.md) · [Gök–zaman takımı](docs/SUITA-CER-TIMP.md) · [Alan adları](docs/DOMENII.md) · [Yazarın kararları](docs/DECIZII-AUTOR.md) · [Eski tarayıcılarla uyumluluk](docs/COMPATIBILITATE.md)
- [0–8. aşamaların geriye dönük değerlendirmesi](docs/RETROSPECTIVA.md): neyin kullanıldığı, neyin kullanılmadığı, neyin çıkarılması önerildiği (ölçülmüş verilere göre).
- [Otomatik çevirilerin gözden geçirilmesi](docs/TRADUCERI-REVIZIE.md): mekanik denetimin neyi kontrol ettiği (`tools/traduceri-control.mjs`), neyin düzeltildiği, hangi dosyaların ana dili konuşanları beklediği · [nasıl düzeltilir ve „<ad> tarafından gözden geçirildi” diye işaretlenir](docs/TRADUCERI-CONTRIBUTIE.md).
- [Kasım 2026 saldırgan denetimi](docs/AUDIT-ADVERSARIAL-2026-11.md): nelerin doğrulandığı (150 uygulama × 8 dil, düşmanca depolama, küçük ekranlar, CSP, simüle edilmiş eski motor), sınıflara göre nelerin bulunduğu, öğretici örnekler, sınırlar ve nasıl tekrarlanacağı (`tools/audit-adversarial.mjs`).

## Sık kullanılan komutlar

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

CI: `hub-test.yml` (katalog, şeffaflık, çevrimdışı, belgeler), `refresh-test.yml` (ayrıştırıcılar ve eşikler), `refresh.yml` (kaynakların dönemsel yenilenmesi; ağ yalnızca burada kullanılır), `fff-check.yml` (uygulama depoları tarafından çağrılan yeniden kullanılabilir workflow).

## İlkeler

Çevrimdışı ve hesapsız · clean-room · veriler kullanıcıya aittir · her içe aktarmadan önce onay · kullanıcıya karşı dürüstlük (sınırlar künyede yazılıdır) · sekiz dil aynı düzeyde · MIT; yalnızca Buy Me a Coffee.

Yazar: Alexandru-Ionuț Chiuță (Alexio), bağımsız kişisel projeler; herhangi bir kurumun hizmeti değildir.
