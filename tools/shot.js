// Screenshot of the app on a phone screen (390 x 844). Usage: node tools/shot.js <url> <out-dir>
// Opens every tab, the settings sheet and the add-expense sheet; prints page errors and sideways overflow.
const {chromium}=require('playwright');
(async()=>{const url=process.argv[2]||'http://localhost:8767/',out=process.argv[3]||'.';
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(url);await p.waitForTimeout(700);
  const act=a=>p.evaluate(a=>{const x=document.createElement('button');x.dataset.act=a;document.body.appendChild(x);x.click();x.remove()},a);
  const over=[];const shot=async n=>{await p.waitForTimeout(350);const w=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);if(w[0]>w[1]+1)over.push(n);await p.screenshot({path:`${out}/${n}.png`})};
  for(const t of ['home','in','out','debt','save']){await act('tab:'+t);await p.evaluate(()=>scrollTo(0,0));await shot('tab-'+t)}
  await act('tab:home');await act('settings');await shot('sheet-settings');await act('close');
  await act('add:out');await shot('sheet-add-out');await act('close');
  await act('report');await shot('report');
  console.log(JSON.stringify({errors:errs,overflow:over}));await b.close()})();
