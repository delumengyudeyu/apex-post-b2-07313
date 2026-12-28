/* Apex Post — offline browser application. Play and demo share the exact same step. */
(function(){
  'use strict';
  const T=window.CapeTrack,P=window.PostRace,K=window.PostReplay;
  const $=id=>document.getElementById(id);
  const island=PostIsland.create($('scene'));
  const btns=[...document.querySelectorAll('[data-key]')];
  const hud=$('hud'),mini=$('mini').getContext('2d');
  const opts={assist:true,guide:true,ghost:true};
  const keymap={ArrowUp:1,KeyW:1,ArrowDown:2,KeyS:2,ArrowLeft:4,KeyA:4,ArrowRight:8,KeyD:8};
  const held=new Set(),fingers=new Map();
  const language={
    name:['弯心邮车','APEX POST'],route:['海岬岛','Cape Loom'],mode:['2 圈计时赛','2 laps'],gates:['4 个赛段','4 sectors'],
    pitch:['第一圈留下车影，第二圈超越自己。','Race your own shadow on lap two.'],
    start:['开始竞速','START RACE'],demo:['观看示范','Watch demo'],how:['驾驶指南','Driving guide'],
    demoBadge:['示范回放','DEMO REPLAY'],keys:['↑ 加速　↓ 制动　← → 转向　R 复位　P 暂停','↑ Gas   ↓ Brake   ← → Steer   R Reset   P Pause'],
    tip1:['↑ / W 加速，↓ / S 制动，停稳后按住可倒车。用 ← → 或 A D 转向。触屏可同时按方向和踏板。','Use ↑ / W for gas and ↓ / S to brake, then hold to reverse. Steer with ← → or A D. On touchscreens, combine a pedal and steering.'],
    tip2:['按箭头依次跑完两圈。黄色路线提示前方急弯，提前松油门或刹车，出弯再加速。驶离路面会打滑。','Follow the arrows for two laps. Yellow chevrons warn of a tight turn at speed. Brake early and accelerate out. Gravel reduces grip.'],
    tip3:['第二圈追赶蓝色车影。过线显示累计差和本段差，负数表示更快。轻转向辅助只微调车头，仍需自己入弯。','On lap two, chase the cyan ghost. Splits compare elapsed and sector times. Negative means faster. Steering assist only nudges your line.'],
    tip4:['R 回到上一检查点，计时继续。漏点或远离道路会自动复位，松开油门再加速。P / Esc 暂停，N 重新开始，G 切换车影，M 切换声音。','R returns to the last gate while time runs. Missing gates or leaving the route triggers recovery. Release gas to restart. P / Esc pauses, N restarts, G toggles the ghost, M toggles sound.'],
    guide:['路线提示','Guide'],assist:['转向辅助','Assist'],ghost:['首圈车影','Ghost'],stop:['刹车','Brake'],gas:['油门','Gas'],rescue:['复位','Reset'],
    seg:['赛段','Sector'],l1:['第一圈','Lap 1'],l2:['第二圈','Lap 2'],split:['本段差','Change'],exit:['回到首页','Home'],
    pause:['暂停','Pause'],paused:['已暂停','Paused'],resume:['继续驾驶','Resume'],restart:['从头开始','Restart'],
    done:['两圈送达！','Post delivered!'],demoDone:['示范跑完了','Demo complete'],again:['再跑一次','Race again'],watch:['重看示范','Replay'],
    pb:['个人新纪录','New best'],best:['最佳','Best'],lap:['圈速','Lap'],lapNum:['圈','LAP'],sound:['声音','Sound'],reset:['复位中 · 计时继续','Recovering · clock running'],
    off:['路肩打滑 · 松油门','Gravel · ease off'],return:['已回到检查点','Back on course'],miss:['漏过检查点 · 已复位','Gate missed · reset'],missing:['漏过检查点','Gate missed'],
    release:['松开油门，再加速','Release gas, then accelerate'],wrong:['逆行 · 请调头','Wrong way · turn around'],launch:['按 ↑ 或 W 加速','Press ↑ or W for gas'],touchLaunch:['按住右下油门加速','Hold gas to drive'],
    fast:['直道加速','Straight'],easy:['缓弯','Bend'],hard:['急弯','Tight turn'],slow:['减速入弯','Brake early'],grip:['抓地','Grip'],dirt:['越界','Off road'],
    delta:['累计','Total'],gap:['本段','Sector'],total:['合计','Total'],lost:['损失最多','Most time lost'],gain:['进步最大','Best gain'],
    same:['各段与第一圈持平。','Same time in every sector.'],sync:['与首圈车影持平','Level with ghost'],record:['首圈车影','Lap 1 ghost'],ended:['车影已完赛','Ghost finished'],
    demoHint:['按键示范 · 不计纪录','Demo · unranked'],count:['复位','Recoveries'],lt:['左转','Steer left'],rt:['右转','Steer right'],
    lap2:['进入第二圈','Lap two'],peak:['极速','Peak'],replayPaused:['示范暂停','Demo paused']
  };
  let lang=0,state='home',r=null,demo=false,read=null,mode='',mask=0,sound=false,best=null,won=false;
  let ticking=P.clock(),countdown=0,idle=0,lastTime=0,clockArt=0,hudTick=-1,lastPhase='',lastStep=0;
  const tr=word=>language[word][lang],seg=i=>T.sectors[i][lang];
  const fmt=P.format, signed=n=>fmt(n,true)+'s';
  const speed=v=>Math.round(v*.47);
  const memoryKey='ApexPost.bestTicks.1';
  try{const n=Number(localStorage.getItem(memoryKey));if(Number.isInteger(n)&&n>0)best=n}catch{}
  function txt(id,value){const el=$(id);if(el.textContent!==String(value))el.textContent=value}
  function show(id,on){$(id).hidden=!on}
  function badge(n){return n>0?'#ffad88':n<0?'#80f6cf':'#fff8dc'}
  function tag(id,label){$(id).title=label;$(id).setAttribute('aria-label',label)}
  function announce(s){txt('voice',s)}
  function paintLabels(){
    document.documentElement.lang=lang?'en':'zh-CN';
    for(const el of document.querySelectorAll('[data-t]'))el.textContent=tr(el.dataset.t);
    txt('lang',lang?'中':'EN');tag('lang',lang?'简体中文':'English');tag('sound',tr('sound')+' M');tag('pause',tr('pause')+' P');
    tag('left',tr('lt'));tag('right',tr('rt'));
    if(best!==null){txt('best',tr('best')+' · '+fmt(best));show('best',true)}
    renderOptions();
    if(state==='guide'||state==='pause'||state==='done')panel();
    if(r)updateHUD(true);
  }
  function renderOptions(){
    for(const b of document.querySelectorAll('[data-option]')){
      const on=!!opts[b.dataset.option];b.setAttribute('aria-pressed',String(on));
      b.querySelector('b').textContent=on?'ON':'OFF';
      b.disabled=demo&&state==='pause'&&b.dataset.option==='assist';
    }
  }
  // A single speed-controlled motor sound; no recordings or music.
  let ac,osc,amp,filter;
  function mute(){if(ac)amp.gain.setTargetAtTime(0,ac.currentTime,.02)}
  function audioSwitch(){
    try{
      if(!ac){
        ac=new AudioContext();osc=ac.createOscillator();amp=ac.createGain();filter=ac.createBiquadFilter();
        osc.type='triangle';filter.type='lowpass';filter.frequency.value=270;osc.frequency.value=45;
        amp.gain.value=0;osc.connect(filter).connect(amp).connect(ac.destination);osc.start();
      }
      sound=!sound;if(sound)ac.resume().catch(()=>{});else mute();
      $('sound').setAttribute('aria-pressed',String(sound));
    }catch{$('sound').disabled=true}
  }
  function motor(){
    if(!ac||!sound)return;
    if(state!=='race'||r.phase!=='driving'||r.release){mute();return}
    const v=r.car.speed,now=ac.currentTime;
    osc.frequency.setTargetAtTime(43+v*.47+(mask&1?12:0),now,.043);
    amp.gain.setTargetAtTime(.017+v*.00015,now,.05);
  }
  function activePage(next){
    state=next;document.body.dataset.page=state;
    const modal=['guide','pause','done'].includes(state);
    show('curtain',modal);show('home',state==='home');
    show('hud',state==='race'||state==='count');
    show('pause',state==='race'||state==='count');
    $('lang').hidden=state==='race'||state==='count';
    if(modal)panel();
    if(state!=='race')mute();
    hudTick=-1;lastTime=0;
    if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur();
  }
  function wipeInput(){
    held.clear();fingers.clear();mask=0;
    for(const b of btns)b.classList.remove('down');
  }
  function press(){
    let flags=0;
    for(const down of held)flags|=keymap[down];
    for(const m of fingers.values())flags|=m;
    mask=flags;
    for(const b of btns)b.classList.toggle('down',!!(flags&Number(b.dataset.key)));
  }
  function start(isDemo=false){
    delete $('exchange').dataset.split;
    wipeInput();island.clear();ticking.clear();idle=0;
    demo=isDemo;won=false;r=P.create({assist:demo||opts.assist,showGhost:opts.ghost});
    read=demo?K.reader():null;countdown=demo?90:252;
    $('pads').classList.toggle('locked',demo);
    show('demoFlag',demo);activePage('count');updateHUD(true);
  }
  function home(){
    r=null;demo=false;won=false;island.clear();wipeInput();
    activePage('home');paintLabels();island.overview(clockArt);
  }
  function pause(){
    if(state!=='race'&&state!=='count')return;
    mode=state;wipeInput();activePage('pause');
  }
  function resume(){
    if(state!=='pause')return;
    idle=0;
    wipeInput();activePage(mode);updateHUD(true);
  }
  function result(){
    const [a,b]=r.laps;
    txt('finishTime',fmt(r.ticks));
    txt('record',demo?tr('demoHint'):won?tr('pb'):tr('best')+' '+fmt(best));
    const root=$('reports');root.replaceChildren();
    let worst=null;
    for(let i=0;i<5;i++){
      const row=document.createElement('tr'),sum=i===4;
      const x=sum?a.ticks:a.sectors[i].duration,y=sum?b.ticks:b.sectors[i].duration,d=y-x;
      if(!sum&&(!worst||d>worst.d))worst={i,d};
      const names=[sum?tr('total'):seg(i),fmt(x),fmt(y),signed(d)];
      names.forEach((name,j)=>{
        const td=document.createElement(j?'td':'th');td.textContent=name;
        if(j===3)td.style.color=d>0?'#b63229':d<0?'#0b705d':'#4f6059';row.append(td);
      });
      root.append(row);
    }
    if(worst.d<=0)worst=b.sectors.reduce((p,v,i)=>v.sectorDelta<p.d?{i,d:v.sectorDelta}:p,worst);
    txt('verdict',worst.d===0?tr('same'):tr(worst.d>0?'lost':'gain')+' · '+seg(worst.i)+'  '+signed(worst.d));
    txt('stats',tr('dirt')+' '+(r.offTicks/T.hz).toFixed(2)+'s   ·   '+tr('count')+' '+r.recoveries+'   ·   '+tr('peak')+' '+speed(r.peak)+' km/h');
  }
  function panel(){
    const done=state==='done',guide=state==='guide';
    show('tips',guide);show('options',!done);show('result',done);
    txt('title',tr(done?(demo?'demoDone':'done'):guide?'how':demo?'replayPaused':'paused'));
    txt('go',tr(done?(demo?'start':'again'):guide?'start':'resume'));
    txt('another',tr(done||guide?'watch':'restart'));
    if(done)result();else renderOptions();
    $('panel').scrollTop=0;
  }
  function finish(){
    if(!demo&&(best==null||r.ticks<best)){
      best=r.ticks;won=true;
      try{localStorage.setItem(memoryKey,String(best))}catch{}
    }
    wipeInput();activePage('done');announce(tr('done')+' '+fmt(r.ticks));
  }
  function button(id,cb){
    $(id).addEventListener('click',e=>{e.currentTarget.blur();cb()});
  }
  button('start',()=>start(false));button('demo',()=>start(true));
  button('how',()=>activePage('guide'));button('exit',home);
  button('pause',pause);button('rescue',()=>{if(r&&!demo&&state==='race')P.recover(r)});
  button('go',()=>state==='pause'?resume():start(false));
  button('another',()=>start(state==='pause'?demo:true));
  button('lang',()=>{lang=1-lang;paintLabels()});button('sound',audioSwitch);
  function toggle(key){
    opts[key]=!opts[key];
    if(r){
      r.showGhost=opts.ghost;
      if(!demo)r.assist=opts.assist;
    }
    renderOptions();hudTick=-1;
  }
  for(const b of document.querySelectorAll('[data-option]'))b.onclick=()=>toggle(b.dataset.option);
  for(const b of btns){
    b.addEventListener('contextmenu',e=>e.preventDefault());
    b.addEventListener('pointerdown',e=>{
      if(demo||(state!=='race'&&state!=='count'))return;
      e.preventDefault();b.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId,Number(b.dataset.key));press();
    });
    const release=e=>{if(fingers.delete(e.pointerId))press()};
    for(const event of ['pointercancel','pointerup','lostpointercapture'])b.addEventListener(event,release);
  }
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    const k=e.code;
    if(e.target instanceof HTMLButtonElement&&(k==='Space'||k==='Enter'))return;
    if(k in keymap){
      if(!demo&&(state==='race'||state==='count')){
        e.preventDefault();
        if(!e.repeat){held.add(k);press()}
      }
      return;
    }
    if(e.repeat)return;
    if(k==='KeyM'){audioSwitch();return}
    if(k==='KeyG'){toggle('ghost');return}
    if(k==='Escape'||k==='KeyP'){
      if(state==='pause')resume();
      else if(state==='race'||state==='count')pause();
      else if(k==='Escape'&&state!=='home')home();
      return;
    }
    if(k==='Enter'||k==='Space'){
      e.preventDefault();
      if(state==='home'||state==='guide'||state==='done')start(false);
      else if(state==='pause')resume();
      return;
    }
    if(k==='KeyR'&&state==='race'&&!demo)P.recover(r);
    if(k==='KeyN'&&r)start(state==='done'?false:demo);
  });
  window.addEventListener('keyup',e=>{if(held.delete(e.code))press()});
  window.addEventListener('blur',()=>{wipeInput();pause()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){wipeInput();pause()}});
  window.addEventListener('resize',()=>{island.resize();lastTime=0;hudTick=-1;draw(0)});
  const route=new Path2D();
  for(let i=0;i<T.points.length;i+=4){
    let p=T.points[i];if(i)route.lineTo(p.x,p.y);else route.moveTo(p.x,p.y);
  }
  route.closePath();
  function minimap(){
    const c=mini;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,434,294);
    c.setTransform(.198,0,0,.198,-1,-3);
    c.lineJoin=c.lineCap='round';
    c.strokeStyle='#75959f';c.lineWidth=38;c.stroke(route);
    c.beginPath();c.moveTo(T.gates[0].x,T.gates[0].y);
    const up=P.progress(r)*T.points.length;
    for(let i=1;i<up;i+=3)c.lineTo(T.points[i].x,T.points[i].y);
    c.lineWidth=32;c.strokeStyle='#ffce56';c.stroke();
    function dot(p,color,sz){
      c.beginPath();c.arc(p.x,p.y,sz,0,Math.PI*2);c.fillStyle=color;c.fill();
      c.strokeStyle='#122f41';c.lineWidth=10;c.stroke();
    }
    for(let i=0;i<4;i++)dot(T.gates[T.splits[i]%T.count],i===r.checks.length?'#ffcc35':'#f4ebc8',i===r.checks.length?46:27);
    const g=P.ghost(r);if(g)dot(g,'#5afce9',56);
    c.save();c.translate(r.car.x,r.car.y);c.rotate(r.car.h);
    c.beginPath();c.moveTo(94,0);c.lineTo(-57,-60);c.lineTo(-30,0);c.lineTo(-57,60);c.closePath();
    c.strokeStyle='#fff8dc';c.lineWidth=23;c.stroke();c.fillStyle='#ee4a32';c.fill();c.restore();
  }
  function updateHUD(force=false){
    if(!r||!force&&hudTick===r.ticks&&lastPhase===state&&state!=='count')return;
    hudTick=r.ticks;lastPhase=state;
    const c=r.car,v=speed(c.speed),n=r.checks.length;
    txt('lap',lang?'LAP '+r.lap+'/2':r.lap+' / 2 圈');txt('sector',seg(Math.min(3,n)));
    txt('timer',fmt(r.ticks-r.lapStart));txt('total','Σ '+fmt(r.ticks));
    txt('gear',c.v<-.5?'R':c.braking?'B':'D');txt('speed',v);
    txt('grip',tr('grip')+' '+Math.round(c.grip*100)+'%');
    const power=document.querySelector('.power i');
    power.style.background=c.grip<.83?'#ff944a':'#85eacd';
    power.style.width=Math.min(100,c.speed/3.55)+'%';
    document.querySelector('#trackbar span').style.width=P.progress(r)*100+'%';
    const bend=T.turnAhead(c.road.s),abs=Math.abs(bend),danger=abs>.48&&c.speed>192;
    $('pace').classList.toggle('warn',danger);
    txt('bend',abs<.19?'↑':abs>.49?(bend<0?'↶':'↷'):(bend<0?'↖':'↗'));
    txt('direction',tr(danger?'slow':abs<.19?'fast':abs>.49?'hard':'easy'));
    show('pace',opts.guide);
    show('diff',r.lap===2);
    if(r.lap===2){
      const d=P.delta(r),end=r.ticks-r.lapStart>r.laps[0].ticks;
      txt('diff',(end?tr('ended'):tr('delta'))+' '+signed(d));
      $('diff').style.color=badge(d);
    }
    let status='',kind='warn';
    if(state==='count'){status=String(Math.ceil(countdown/(demo?30:84)));kind='start'}
    else if(r.release)status=tr('release');
    else if(r.hold)status=tr('reset');
    else if(r.wrong>21)status=tr('wrong');
    else if(r.warningTicks>0)status=tr(r.warning);
    else if(c.road.off>T.halfRoad)status=tr('off');
    else if(!demo&&!r.ticks){status=tr(getComputedStyle($('pads')).display==='none'?'launch':'touchLaunch');kind='tip'}
    else if(r.ticks<63){status='GO!';kind='start'}
    show('signal',!!status);
    if(status){
      if($('signal').textContent!==status)announce(status);
      txt('signal',status);$('signal').dataset.style=kind;
    }
    const s=r.lastSplit,valid=s&&r.ticks-s.at<(s.index===3?239:186)&&!status;
    show('exchange',!!valid);
    if(valid){
      const label=s.index===3?tr('lap2')+' · '+fmt(s.elapsed):'S'+(s.index+1)+' · '+seg(s.index)+'  '+fmt(s.elapsed);
      const box=$('exchange'),key=[s.at,s.index,s.duration,s.delta,lang].join('/');
      if(box.dataset.split!==key){
        box.dataset.split=key;
        const mark=document.createElement('span');mark.className='mark';mark.textContent=label;
        box.replaceChildren(mark);
        if(s.delta!=null)for(const [name,n] of [['delta',s.delta],['gap',s.sectorDelta]]){
          const part=document.createElement('span');part.className='change';
          part.textContent=tr(name)+' '+signed(n);part.style.color=badge(n);
          box.append('  ',part);
        }
      }
    }
    minimap();
  }
  function step(){
    if(state==='count'){
      countdown--;
      if(countdown<=0){state='race';document.body.dataset.page=state;announce('GO!')}
      return;
    }
    if(state!=='race'||!demo&&r.ticks===0&&!r.hold&&!mask)return;
    const flags=demo?read():mask;
    idle=(!demo&&!flags&&r.car.speed<.2)?idle+1:0;
    if(idle>=60*T.hz){idle=0;pause();return}
    P.step(r,K.controls(flags));
    island.update(r);
    if(r.phase==='finished')finish();
  }
  function draw(dt){
    if(!r){island.overview(clockArt);return}
    island.race(r,clockArt,dt,opts.guide,mask);updateHUD();
  }
  function frame(now){
    const dt=lastTime?Math.max(0,(now-lastTime)/1000):0;
    lastTime=now;
    if(state==='home'||state==='guide'){
      clockArt+=dt;
      if(now-lastStep>=1000/30||!lastStep){draw(dt);lastStep=now}
    }else if(state==='race'||state==='count'){
      if(dt>1.5){pause();requestAnimationFrame(frame);return}
      clockArt+=dt;
      ticking.advance(dt,step);draw(dt);motor();
    }
    requestAnimationFrame(frame);
  }
  paintLabels();draw(0);requestAnimationFrame(frame);
})();
