// Optional independent UI test. The game itself has no package dependencies.
// PW_CORE points to an installed playwright-core, CHROME_BIN to Chromium.
// Node.js 24 and Playwright's bundled Chromium work as well.
'use strict';
const {chromium}=require(process.env.PW_CORE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const game=key=>pathToFileURL(path.join(root,key,'index.html')).href;
const capture=process.env.POST_SCREENSHOTS;
const errors=[],external=[];
let passes=0;
function pass(id,info){console.log('PASS '+id+' | '+info);passes++}
async function shot(p,key){
  if(!capture)return;
  if(!fs.statSync(capture).isDirectory())throw Error('Screenshot directory does not exist');
  await p.screenshot({path:path.join(capture,key+'.png')});
}
async function start(b,width,height,touch=false,stepped=true,dir='reference'){
  const page=await b.newPage({viewport:{width,height},hasTouch:touch,deviceScaleFactor:1});
  page.setDefaultTimeout(5500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,160))});
  await page.route(/^https?:/,route=>{external.push('HTTP');return route.abort()});
  // Advance rendering time without changing the game, car, gates, clock or input handler.
  if(stepped)await page.addInitScript(()=>{
    let now=1000,callbacks=new Map(),id=0;
    window.requestAnimationFrame=fn=>{callbacks.set(++id,fn);return id};
    window.cancelAnimationFrame=n=>callbacks.delete(n);
    window.frameTicks=n=>{
      do{
        const k=Math.min(n,60);n-=k;now+=k*1000/120;
        const frame=callbacks;callbacks=new Map();frame.forEach(fn=>fn(now));
      }while(n>0);
    };
  });
  await page.goto(game(dir),{waitUntil:'load'});
  if(stepped)await step(page,0);
  return page;
}
const step=(p,k)=>p.evaluate(n=>window.frameTicks(n),k);
const label=(p,id)=>p.locator('#'+id).textContent();
const state=p=>p.locator('body').getAttribute('data-page');
const click=(p,id)=>p.locator('#'+id).click({force:true});
const press=(p,code)=>p.keyboard.press(code);
const assertClean=()=>{
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
};
async function begin(p){
  await step(p,0);await step(p,252);assert.equal(await state(p),'race');
}
async function race(p,inputs,loss=false){
  const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  let last=0,frames=0;
  for(const [n,mask] of inputs){
    for(let i=0;i<4;i++)if((last^mask)&(1<<i)){
      if(mask&(1<<i))await p.keyboard.down(keys[i]);else await p.keyboard.up(keys[i]);
    }
    last=mask;await step(p,n);frames+=n;
    if(loss){
      if(frames===7008){
        assert.ok(await p.locator('#exchange').isVisible());
        assert.match(await label(p,'exchange'),/累计 −2\.983s\s+本段 \+0\.183s/);
        const colors=await p.locator('#exchange .change').evaluateAll(xs=>xs.map(x=>getComputedStyle(x).color));
        assert.equal(colors.length,2);assert.notEqual(colors[0],colors[1]);
        await shot(p,'split-loss');
      }
      continue;
    }
    if(frames===2400)await shot(p,'steering');
    if(frames===4272)await shot(p,'ghost');
    if(frames===5056)await shot(p,'second-lap');
  }
  for(const key of keys)await p.keyboard.up(key);
  return frames;
}
async function run(b){
  const page=await start(b,1280,780);
  assert.equal(await state(page),'home');await shot(page,'home');
  await click(page,'how');assert.equal(await state(page),'guide');
  await click(page,'lang');assert.equal(await label(page,'title'),'Driving guide');await shot(page,'guide-en');
  await click(page,'lang');await click(page,'exit');assert.equal(await state(page),'home');
  await click(page,'sound');assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
  await press(page,'m');assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
  pass('R09 menu','offline launch, guide, EN / ZH, sound on and off');
  await press(page,'Enter');assert.equal(await state(page),'count');
  await begin(page);await step(page,240);assert.equal(await label(page,'timer'),'0:00.000');
  await page.keyboard.down('s');await step(page,130);
  assert.match(await label(page,'signal'),/逆行/);assert.equal(await label(page,'gear'),'R');
  assert.match(await label(page,'lap'),/^1/);await shot(page,'wrong-way');
  await press(page,'p');assert.equal(await state(page),'pause');
  await page.keyboard.up('s');const saved=await label(page,'timer');
  await step(page,904);assert.equal(await label(page,'timer'),saved);
  await press(page,'Escape');await step(page,0);await step(page,12);
  assert.notEqual(await label(page,'timer'),saved);await press(page,'r');await step(page,1);
  assert.match(await label(page,'signal'),/复位/);await press(page,'n');
  assert.equal(await label(page,'timer'),'0:00.000');await begin(page);
  pass('R04/R05/R08 controls','reverse warning, pause 904 ticks, resume, recover, restart');
  await page.keyboard.down('ArrowUp');await step(page,600);
  assert.match(await label(page,'signal'),/打滑/);await shot(page,'gravel');
  await step(page,150);assert.match(await label(page,'signal'),/松开油门/);
  assert.equal(await label(page,'speed'),'0');
  await page.keyboard.up('ArrowUp');await step(page,24);await page.keyboard.down('KeyW');
  await step(page,40);assert.ok(Number(await label(page,'speed'))>0);await page.keyboard.up('KeyW');
  pass('R03/R05 off road','gravel message, stuck gas blocked, release re-arms throttle');
  await press(page,'n');await begin(page);
  // Never click the demo button: drive a second recorded line through real keyboard events.
  const keys=require('./inputs.json').wide;
  const count=await race(page,keys.inputs);
  assert.equal(count,keys.expected.frames);assert.equal(await state(page),'done');
  const total=await label(page,'finishTime');assert.equal(total,'1:02.417');
  assert.equal(await page.locator('#reports tr').count(),5);
  assert.equal(await page.evaluate(()=>localStorage.getItem('ApexPost.bestTicks.1')),'7490');
  await shot(page,'score');
  await click(page,'go');assert.equal(await state(page),'count');
  assert.equal(await label(page,'timer'),'0:00.000');
  await press(page,'Escape');await click(page,'exit');await page.reload();await step(page,0);
  assert.match(await label(page,'best'),/1:02.417/);
  pass('R06/R07/R08 keyboard race',''+count+' ticks, 2 laps, '+total+', 5 result rows, best survives reload');
  await click(page,'demo');await step(page,0);await step(page,90);
  await step(page,4013);assert.match(await label(page,'lap'),/^2/);
  await step(page,115);await shot(page,'demo-ghost');
  await step(page,3149);assert.equal(await state(page),'done');
  assert.equal(await label(page,'finishTime'),'1:00.642');
  assert.equal(await page.evaluate(()=>localStorage.getItem('ApexPost.bestTicks.1')),'7490');
  pass('R07/R09 demo','faster demo left player record untouched');
  await click(page,'go');await begin(page);
  const mixed=require('./inputs.json').mixed;
  assert.equal(await race(page,mixed.inputs,true),8459);
  assert.equal(await state(page),'done');
  assert.match(await label(page,'verdict'),/鱼钩回头弯.*\+2\.542s/);
  assert.match(await label(page,'stats'),/复位 1/);
  assert.equal(await label(page,'finishTime'),'1:10.492');
  assert.equal(await page.evaluate(()=>localStorage.getItem('ApexPost.bestTicks.1')),'7490');
  await shot(page,'lost-turn');
  pass('R06 mixed pace','S3 total -2.983 s but sector +0.183 s; S4 +2.542 s; previous best kept');
  await page.close();
  const phone=await start(b,390,844,true);
  await shot(phone,'portrait-menu');await click(phone,'start');await begin(phone);
  const cdp=await phone.context().newCDPSession(phone);
  async function touch(events,targets){
    const points=[];
    for(const [i,x] of targets.entries()){
      const q=await phone.locator('#'+x).boundingBox();assert.ok(q);
      points.push({x:q.x+q.width/2,y:q.y+q.height/2,id:i+1});
    }
    await cdp.send('Input.dispatchTouchEvent',{type:events,touchPoints:points});
  }
  await touch('touchStart',['gas']);await step(phone,134);
  assert.ok(Number(await label(phone,'speed'))>35);
  await touch('touchStart',['gas','left']);await step(phone,20);
  assert.equal(await phone.locator('#pads .down').count(),2);await shot(phone,'portrait');
  await touch('touchEnd',[]);await step(phone,5);
  assert.equal(await phone.locator('#pads .down').count(),0);
  await click(phone,'pause');await phone.setViewportSize({width:844,height:390});
  await step(phone,0);await shot(phone,'compact-pause');await click(phone,'go');
  await step(phone,0);await step(phone,12);await shot(phone,'landscape');
  await touch('touchStart',['stop']);await step(phone,6);assert.equal(await label(phone,'gear'),'B');
  await touch('touchEnd',[]);await click(phone,'rescue');await step(phone,2);
  assert.match(await label(phone,'signal'),/复位/);
  await phone.evaluate(()=>window.dispatchEvent(new Event('blur')));assert.equal(await state(phone),'pause');
  pass('R09 touch','390x844 multi-touch, release, 844x390 brake, reset, focus pause');
  await phone.close();
  const base=await start(b,1024,684,false,false,'starter');
  await base.keyboard.down('ArrowUp');await base.waitForFunction(()=>document.querySelector('#bits').textContent==='0001');
  await base.keyboard.up('ArrowUp');await base.waitForFunction(()=>document.querySelector('#bits').textContent==='0000');
  await shot(base,'starter');await base.close();
  pass('R01 starter','offline route and genuine key-down/key-up');
  if(process.argv.includes('--realtime')){
    const live=await start(b,1280,780,false,false);
    const t=Date.now();await click(live,'demo');
    await live.waitForSelector('body[data-page="done"]',{timeout:92000});
    const d=Date.now()-t;assert.ok(d>=61000);
    assert.equal(await label(live,'finishTime'),'1:00.642');
    pass('R06/R07 real clock','wall '+d+' ms, simulation 7277 ticks, 1:00.642');
    await live.close();
  }
  assertClean();pass('R09 offline','no HTTP requests and no page errors');
}
(async()=>{
  const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined});
  try{
    console.log('APEX POST UI | Node '+process.version+' | Chromium '+b.version()+' | '+process.platform+' '+process.arch);
    await run(b);console.log('RESULT '+passes+' passed, 0 failed');
  }finally{await b.close()}
})().catch(e=>{console.error('FAIL after '+passes+' passes',e);if(errors.length)console.error(errors);process.exitCode=1});
