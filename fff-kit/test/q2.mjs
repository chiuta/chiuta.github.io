import {createRequire} from 'module';const r=createRequire('/home/claude/hub/fff-kit/test/');
let pw;try{pw=r('playwright')}catch(e){pw=await import('playwright')}
const b=await (pw.chromium||pw.default.chromium).launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('file:///home/claude/w/Undava/index.html#calitate');await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>document.querySelector('dialog.fff-dlg')?.innerText.slice(0,1500)));console.log('ERR',errs);await b.close();
