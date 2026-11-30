# chiuta.ro: o hub das aplicações «sem fronteiras»

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

O hub reúne **161 aplicações single-file** (páginas HTML únicas, na maioria offline) e 4 programas nativos (OSATURA, VERIGA, TEZAUR, LegatorOCR), o seu kit comum `fff-kit`, o envelope `.fff.json` pelo qual trocam resultados entre si sem servidor, e as ferramentas que mantêm tudo honesto: o catálogo, a auditoria, a saúde das fontes. Sem conta, sem telemetria, sem anúncios; licença MIT; interface em 8 idiomas (ro, en, fr, it, es, pt, de, hu).

*Em resumo, em inglês:* um hub para 161 aplicações single-file sem rastreamento comercial («trade-free», um único ficheiro HTML cada, na maioria offline) mais 4 programas nativos, o seu kit comum (`fff-kit`), o envelope `.fff.json` que lhes permite passar resultados entre si sem servidor, e as ferramentas que mantêm o portefólio honesto (sincronização do catálogo, auditoria medida reproduzível, monitorização da saúde das fontes). Toda a documentação é primeiro em romeno; a interface de cada aplicação está em 8 idiomas.

## O que encontras aqui

| Caminho | O que é |
|---|---|
| `index.html` | o catálogo (cartões, fichas, pesquisa universal, constelação, planeador «Diz-me o que tens para fazer») |
| `demo/` | pequenos vídeos de demonstração sem som (gravações reais do ecrã) com **legendas e transcrições em 27 idiomas** (traduzidas com IA, sem revisão nativa; a interface visível na imagem permanece nos idiomas da aplicação); `tools/demo-web/subs-extra.mjs` e `demo-i18n.mjs` regeneram-nos a partir de `data/demo-i18n/` |
| `transparenta.html` | os resultados das auditorias, **a saúde do portefólio**, **a auditoria medida** (pontuação por aplicação), a saúde das fontes externas; 8 idiomas |
| `fff-kit/` | o kit comum (CSP, a caixa «Transparência», cópia de segurança, i18n, p2p, sync, bridge…) e `build.mjs` |
| `tools/` | a sincronização do catálogo, os motores comuns `fff-*.js`, o injetor de envelope, a auditoria (`audit-run.mjs`), a bateria adversarial (`audit-adversarial.mjs`), o quadro de saúde (`portfolio-health.mjs`), a atualização das fontes (`refresh/`) |
| `data/` | `catalog-meta.json` (fichas, relações, cobertura, estado), `score-legacy.json` (arquivo da pontuação manual descontinuada), `flows.json` (fluxos), `sources.json` + `source-health.json` (fontes externas), `transparenta.json` (auditoria + saúde) |
| `docs/` | a especificação do envelope, descoberta, fluxos, a suíte céu–tempo, domínios, **o guia dos autores**, **a retrospetiva**, **a auditoria adversarial** |
| `tests/` | os testes do hub (Node + Chromium, rede bloqueada) |
| `ROADMAP.md` | o que se segue |

## Documentação

- [O guia dos autores](docs/GHID-AUTORI.md): como ligar uma aplicação (envelope, provas, cobertura, relações, fontes, motores comuns, testes obrigatórios, pontuação).
- [O envelope FFF](docs/FFF-ENVELOPE.md) · [Descoberta](docs/DESCOPERIRE.md) · [Fluxos](docs/FLUXURI.md) · [A suíte céu–tempo](docs/SUITA-CER-TIMP.md) · [Domínios](docs/DOMENII.md) · [Decisões do autor](docs/DECIZII-AUTOR.md) · [Compatibilidade com navegadores antigos](docs/COMPATIBILITATE.md)
- [A retrospetiva das etapas 0–8](docs/RETROSPECTIVA.md): o que foi usado, o que não foi, o que se propõe retirar (julgado com dados medidos).
- [A revisão das traduções automáticas](docs/TRADUCERI-REVIZIE.md): o que verifica o controlo mecânico (`tools/traduceri-control.mjs`), o que foi corrigido, que ficheiros aguardam falantes nativos · [como corrigir e marcar «revisto por <nome>»](docs/TRADUCERI-CONTRIBUTIE.md).
- [A auditoria adversarial de novembro de 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): o que foi verificado (150 aplicações × 8 idiomas, armazenamento hostil, ecrãs pequenos, CSP, motor antigo simulado), o que se encontrou por classes, os casos instrutivos, os limites e como se repete (`tools/audit-adversarial.mjs`).

## Comandos habituais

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

CI: `hub-test.yml` (catálogo, transparência, offline, documentos), `refresh-test.yml` (analisadores e limiares), `refresh.yml` (atualização periódica das fontes; a rede só é usada aqui), `fff-check.yml` (workflow reutilizável chamado pelos repositórios das aplicações).

## Princípios

Offline e sem conta · clean-room · os dados continuam a ser do utilizador · confirmação antes de qualquer importação · honestidade para com o utilizador (limites escritos na ficha) · oito idiomas ao mesmo nível · MIT; apenas Buy Me a Coffee.

Autor: Alexandru-Ionuț Chiuță (Alexio), projetos pessoais independentes, não serviços de qualquer instituição.
