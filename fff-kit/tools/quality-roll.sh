#!/bin/bash
# Usage: quality-roll.sh <app-dir> <slug>   (cere: node, google-chrome, lighthouse în $LH, kit în $KIT)
set -e
D="$1"; S="$2"; KIT="${KIT:-/home/claude/hub/fff-kit}"; LH="${LH:-/home/claude/lh/node_modules/lighthouse/cli/index.js}"
M=$(node -e "const m=require('fs').readFileSync('$D/index.html','utf8').match(/fff:kit:start v=1 modules=([^ -]*)/);console.log(m?m[1]:'core,label,bundle')")
case ",$M," in *,quality,*) ;; *) M="$M,quality";; esac
node $KIT/build.mjs apply "$D" --slug "$S" --modules "$M" >/dev/null
P=$((20000+RANDOM%20000)); (cd "$D" && exec python3 -m http.server $P </dev/null >/dev/null 2>&1 9>&- & echo $! >/tmp/srv$P.pid); sleep 1
trap 'kill $(cat /tmp/srv$P.pid) 2>/dev/null' EXIT
CHROME_PATH=/usr/bin/google-chrome node $LH http://localhost:$P/ --chrome-flags="--headless=new --no-sandbox" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=/tmp/lh-$S.json --quiet >/dev/null 2>&1 || true
kill $(cat /tmp/srv$P.pid) 2>/dev/null || true
node -e "
const fs=require('fs'),d='$D',c=d+'/fff.config.json';let cfg={};try{cfg=JSON.parse(fs.readFileSync(c,'utf8'))}catch(e){}
const j=JSON.parse(fs.readFileSync('/tmp/lh-$S.json','utf8')),g=k=>Math.round(j.categories[k].score*100);
cfg.quality={scores:{perf:g('performance'),a11y:g('accessibility'),bp:g('best-practices'),seo:g('seo')},date:new Date().toISOString().slice(0,10),tool:'Lighthouse '+j.lighthouseVersion,note:'emulare mobil, rețea 4G încetinită, server local fără compresie'};
fs.writeFileSync(c,JSON.stringify(cfg,null,1)+'\n');
const bad=Object.values(j.audits).filter(a=>a.score!==null&&a.score<1&&a.scoreDisplayMode==='binary').map(a=>a.id);
console.log('$S',JSON.stringify(cfg.quality.scores),'FAIL:',bad.join(','))"
node $KIT/build.mjs info "$D" --slug "$S" >/dev/null 2>&1 || true
node $KIT/build.mjs check "$D" --lax 2>&1 | tail -2
