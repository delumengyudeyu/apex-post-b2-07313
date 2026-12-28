// Run with Node.js, no installation or network required.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const T=require('../reference/track.js'),P=require('../reference/physics.js'),K=require('../reference/replay.js');
const inputs=require('./inputs.json');
const {format}=P;
let passed=0;
function test(name,fn){
  try{const info=fn();console.log('PASS '+name+(info?' | '+info:''));passed++}
  catch(e){console.error('FAIL '+name);throw e}
}
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<=tol,a+' vs '+b);
function advance(r,frames,stream){
  for(let i=0;i<frames;i++)P.step(r,K.controls(typeof stream==='function'?stream():stream));
}
function measure(r){
  return {frames:r.ticks,laps:r.laps.map(l=>l.ticks),sectors:r.laps.map(l=>l.sectors.map(s=>s.duration)),off:r.offTicks,resets:r.recoveries};
}
function checkFixture(key,show=true){
  const row=inputs[key],steps=row.inputs||K.tape;
  for(const [n,mask] of steps){
    assert.ok(Number.isInteger(n)&&n>=1);assert.ok(Number.isInteger(mask)&&mask>=0&&mask<16);
  }
  assert.equal(steps.reduce((sum,s)=>sum+s[0],0),row.expected.frames);
  const r=P.create({showGhost:show}),read=K.reader(steps);
  let visits=0;
  for(let i=0;i<row.expected.frames;i++){
    assert.equal(r.phase,'driving');
    const last=r.next,lap=r.lap;
    advance(r,1,read);
    if(last!==r.next||lap!==r.lap){
      visits++;
      if(lap===r.lap)assert.equal(r.next,last+1);
      else {assert.equal(last,80);assert.equal(lap,1);assert.equal(r.next,1)}
    }
  }
  assert.equal(visits,160);assert.equal(r.phase,'finished');assert.equal(P.progress(r),1);
  assert.deepEqual(measure(r),row.expected);
  return r;
}
console.log('APEX POST | Node '+process.version+' | '+process.platform+' '+process.arch+' | simulation '+T.hz+' Hz');
test('R01 starter route parity and closed geometry',()=>{
  const bytes=s=>fs.readFileSync(path.join(__dirname,'..',s,'track.js'));
  assert.deepEqual(bytes('reference'),bytes('starter'));
  assert.equal(T.count,80);assert.deepEqual(T.splits,[19,39,60,80]);assert.equal(T.hz,120);
  near(T.at(T.length).x,T.at(0).x);near(T.at(T.length).y,T.at(0).y);
  for(let k=0;k<160;k++){
    const q=T.at(k*T.length/160);
    near(T.nearest(q.x,q.y).off,0,1e-5);
    near(Math.hypot(q.tx,q.ty),1);near(q.nx*q.tx+q.ny*q.ty,0);
  }
  return T.length.toFixed(3)+' world units, 80 gates, 4 sectors';
});
test('R02 acceleration, steering and steering release',()=>{
  const c=P.spawn();for(let i=0;i<120;i++)P.drive(c,{gas:1});
  assert.ok(c.v>140&&c.v<160);const start=c.v;
  for(let i=0;i<16;i++)P.drive(c,{steer:1});
  assert.ok(c.h>.07&&c.steer>.75&&c.slip<0);
  for(let i=0;i<36;i++)P.drive(c,{});
  assert.ok(Math.abs(c.steer)<.01);
  const d=P.spawn();for(let i=0;i<135;i++)P.drive(d,{gas:1,steer:i>118?-1:0});
  assert.ok(d.h<-.07&&d.slip>0);
  return '1 s to '+start.toFixed(3)+' units/s';
});
test('R02 controlled stop at matched speed',()=>{
  function trial(brake){
    const c=P.spawn(180),x=c.x;c.v=c.vx=c.speed=210;
    let n=0;while(c.v>.5&&n<1200){P.drive(c,{brake});n++}
    assert.ok(c.v>=0&&c.v<=.5&&n<1200);return c.x-x;
  }
  const a=trial(1),b=trial(0);assert.ok(a>45&&a<65&&a<b*.22);
  return 'brake '+a.toFixed(3)+' vs coast '+b.toFixed(3);
});
test('R03 gravel slows car, grip returns gradually',()=>{
  function trial(lane){
    const c=P.spawn(187,lane);c.v=c.speed=c.vx=210;
    for(let i=0;i<72;i++)P.drive(c,{gas:1});return c;
  }
  const clean=trial(0),off=trial(80);
  assert.ok(off.grip<.55&&off.v<.60*clean.v&&clean.grip>.99);
  const v=off.v,g=off.grip;
  off.y=1320;off.road=T.nearest(off.x,off.y);
  for(let i=0;i<24;i++)P.drive(off,{gas:1});const mid=off.grip;
  assert.ok(mid>g+.1&&mid<.95);
  for(let i=0;i<112;i++)P.drive(off,{gas:1});
  assert.ok(off.grip>.98&&off.v>v);
  return 'road '+clean.v.toFixed(2)+', gravel '+v.toFixed(2)+', grip '+[g,mid,off.grip].map(x=>x.toFixed(3)).join(' -> ');
});
test('R04 reverse finish crossing and wrong-way warning',()=>{
  const a=T.at(1),b=T.at(-1),g=T.gates[0];
  assert.equal(T.crossing(a,b,g),false);assert.equal(T.crossing(b,a,g),true);
  assert.equal(T.crossing(T.at(-2,92),T.at(2,92),g),false);
  const r=P.create();advance(r,130,2);
  assert.ok(r.wrong>21&&r.car.x<T.gates[0].x&&r.car.v<0);
  assert.equal(r.laps.length,0);assert.equal(r.next,1);
  // Even with the final gate armed, a reverse crossing is not a finish.
  const x=P.create();x.next=80;x.car=P.spawn(.2);x.car.v=x.car.vx=-74;
  advance(x,1,0);assert.equal(x.next,80);assert.equal(x.laps.length,0);assert.ok(x.car.x<T.gates[0].x);
  return 'next '+r.next+', laps 0, warning '+r.wrongTicks+' ticks';
});
test('R04 skip via hairpin under real controls',()=>{
  const r=P.create();advance(r,2950,K.reader());
  assert.equal(r.next,63);advance(r,116,9);assert.equal(r.warning,'missing');
  const skipped=r.next;advance(r,59,9);
  assert.equal(r.misses,1);assert.equal(r.next,skipped);assert.equal(r.laps.length,0);
  assert.equal(r.recoveries,1);assert.equal(r.hold,66);
  const last=T.gates[r.next-1];near(r.car.x,last.x);near(r.car.y,last.y);
  assert.equal(r.checks.length,3);
  return 'required gate '+skipped+', returned to '+(skipped-1)+' at tick '+r.ticks;
});
test('R04 crossing start after omitted gate does not end lap',()=>{
  for(const n of [1,20,40,61,79]){
    const r=P.create();r.next=n;r.car=P.spawn(-.4);r.car.v=r.car.vx=120;
    advance(r,1,1);assert.ok(r.car.x>T.gates[0].x);
    assert.equal(r.laps.length,0);assert.equal(r.next,n);assert.equal(r.phase,'driving');
  }
  return 'missing 1, 20, 40, 61, 79';
});
test('R05 throttle alone cannot loop through auto-resets',()=>{
  const r=P.create();advance(r,18000,1);
  assert.ok(r.release&&r.recoveries===1);assert.equal(r.lap,1);assert.equal(r.next,13);
  assert.equal(r.car.speed,0);advance(r,1,0);advance(r,24,1);
  assert.ok(!r.release&&r.car.speed>0);return '150 s held, 0 laps, released and relaunched';
});
test('R05 manual recovery charges time and preserves progress',()=>{
  const r=P.create();advance(r,1480,K.reader());const g=r.next-1;
  const checks=JSON.stringify(r.checks),q=T.gates[g],lap=r.lap;
  assert.ok(P.recover(r));assert.equal(P.recover(r),false);advance(r,66,0);
  assert.equal(r.ticks,1546);assert.equal(r.lap,lap);assert.equal(r.next,g+1);assert.equal(r.hold,0);
  assert.equal(JSON.stringify(r.checks),checks);near(r.car.x,q.x);near(r.car.y,q.y);
  return '66 ticks = 0.550 s; gate '+g;
});
let normal;
for(const name of ['promo','wide','mixed'])test('R06 two laps from fixed keys / '+name,()=>{
  const r=checkFixture(name);
  if(name==='promo')normal=r;
  const a=r.laps[0],b=r.laps[1];assert.equal(a.ticks+b.ticks,r.ticks);
  for(const [l,lap] of r.laps.entries()){
    let sum=0;assert.equal(lap.sectors.length,4);
    for(let j=0;j<4;j++){
      const s=lap.sectors[j];assert.ok(s.duration>0);sum+=s.duration;
      assert.equal(s.elapsed,sum);assert.equal(s.lap,l+1);
      assert.equal(s.delta,l?sum-a.sectors[j].elapsed:null);
      assert.equal(s.sectorDelta,l?s.duration-a.sectors[j].duration:null);
    }
    assert.equal(sum,lap.ticks);
  }
  assert.equal(P.delta(r),b.ticks-a.ticks);
  return [format(a.ticks),format(b.ticks),format(r.ticks)].join(' / ')+' | off '+r.offTicks+' ticks, recoveries '+r.recoveries;
});
test('R07 recorded first-lap pose and non-contact ghost',()=>{
  const a=P.create(),b=P.create({showGhost:false}),next=K.reader();
  let checks=0;
  const positions=[P.pose(a.car)];
  while(a.phase==='driving'&&a.ticks<=normal.ticks){
    const m=next(),lap=a.lap;advance(a,1,m);advance(b,1,m);
    if(lap===1)positions.push(P.pose(a.car));
    assert.equal(P.ghost(b),null);
    if(a.lap===1){assert.equal(P.ghost(a),null);continue}
    const k=a.ticks-a.lapStart,g=P.ghost(a),ref=positions[k];assert.ok(g);
    near(g.x,ref.x);near(g.y,ref.y);near(T.modAngle(g.h-ref.h),0);
    near(a.car.x,b.car.x);near(a.car.y,b.car.y);near(a.car.h,b.car.h);near(a.car.v,b.car.v);
    assert.equal(a.next,b.next);checks++;
  }
  assert.deepEqual(measure(a),measure(b));assert.equal(checks,3265);
  assert.equal(a.trace.length,positions.length);
  const c=P.create();advance(c,4013,K.reader());advance(c,4014,0);
  assert.equal(P.ghost(c),null);assert.equal(c.lap,2);
  return checks+' matching poses; identical scores with ghost off';
});
test('R08 fixed-step accumulator across render rates',()=>{
  const totals=[];
  for(const fps of [30,60,90,120,144]){
    const r=P.create(),read=K.reader(),clock=P.clock();
    for(let f=0;f<fps*63&&r.phase==='driving';f++)clock.advance(1/fps,()=>{if(r.phase==='driving')advance(r,1,read)});
    assert.deepEqual(measure(r),measure(normal));totals.push(fps+'='+r.ticks);
    clock.clear();assert.equal(clock.fraction(),0);
  }
  return totals.join(' ');
});
test('R08 finish freezes and restart clears',()=>{
  let before=JSON.stringify(measure(normal));advance(normal,240,9);
  assert.equal(P.recover(normal),false);
  assert.equal(JSON.stringify(measure(normal)),before);
  const clean=P.create();
  assert.deepEqual([clean.lap,clean.next,clean.ticks,clean.checks.length,clean.laps.length,clean.recoveries,clean.trace.length,clean.offTicks,clean.lastSplit,clean.car.speed],[1,1,0,0,0,0,1,0,null,0]);
  assert.equal(P.ghost(clean),null);assert.equal(P.progress(clean),0);
  return 'frozen '+format(normal.ticks)+', restart '+format(clean.ticks);
});
console.log('RESULT '+passed+' passed, 0 failed');
