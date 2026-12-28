/* Apex Post — deterministic driving and timekeeping. The renderer owns no rules. */
(function (root,factory){
  if(typeof module!=='undefined' && module.exports) module.exports=factory(require('./track.js'));
  else root.PostRace=factory(root.CapeTrack);
})(globalThis,function(T){
  'use strict';
  const {clamp,lerp,modAngle,at,nearest,signedDistance,halfRoad,count,splits,gates,spacing,hz}=T;
  const dt=1/hz;
  const empty=Object.freeze({gas:0,brake:0,steer:0});
  const pose=c=>({x:c.x,y:c.y,h:c.h,v:c.v});
  const approach=(a,b,k)=>a+(b-a)*(1-Math.exp(-k*dt));
  const sec=t=>t/hz;
  function spawn(s=0,lane=0){
    const q=at(s,lane);
    return {x:q.x,y:q.y,h:q.h,v:0,vx:0,vy:0,speed:0,steer:0,yaw:0,grip:1,slip:0,
      reverseDelay:0,braking:false,offTime:0,road:nearest(q.x,q.y)};
  }
  function create(opt={}){
    const car=spawn();
    return {phase:'driving',assist:opt.assist!==false,ticks:0,lap:1,lapStart:0,next:1,car,
      checks:[],laps:[],trace:[pose(car)],passTimes:[0],showGhost:opt.showGhost!==false,
      lastSplit:null,wrong:0,lost:0,hold:0,throttleHeld:false,release:false,warning:'',warningTicks:0,recoveries:0,
      offTicks:0,longestOff:0,wrongTicks:0,peak:0,misses:0,events:[]};
  }
  function drive(c,input=empty,assist=false){
    const gas=clamp(Number(input.gas)||0,0,1),brake=clamp(Number(input.brake)||0,0,1);
    const dir=clamp(Number(input.steer)||0,-1,1);
    c.steer=approach(c.steer,dir,Math.abs(dir)>0.02?16:21);
    const old=c.road, shoulder=clamp((old.off-halfRoad+2)/14,0,1);
    c.grip=approach(c.grip,1-0.57*shoulder,shoulder?11:4.7);
    c.offTime=old.off>halfRoad?c.offTime+1:0;
    const ch=Math.cos(c.h), sh=Math.sin(c.h);
    let fwd=c.vx*ch+c.vy*sh, side=-c.vx*sh+c.vy*ch;
    const abs=Math.abs(fwd);
    c.braking=brake>0.1&&fwd>4;
    c.reverseDelay=brake>0.2&&fwd<=4&&!gas?c.reverseDelay+1:0;
    const grip=c.grip;
    let engine=gas*184*(0.58+grip*0.42);
    if(fwd<0 && gas)engine+=gas*130;
    if(brake>0 && fwd>0) fwd=Math.max(0,fwd-brake*334*(0.55+grip*0.45)*dt);
    if(brake>0 && c.reverseDelay>=18)engine-=brake*103;
    const drag=16+0.14*abs+0.00103*abs*abs+shoulder*(41+abs*1.85);
    fwd=Math.sign(fwd)*Math.max(0,Math.abs(fwd)-dt*drag);
    fwd=clamp(fwd+engine*dt,-85,355);
    let target=c.steer;
    // Optional small correction only when tracking the road. No autopilot,
    // braking or restoring in the opposite direction of travel.
    const angle=modAngle(old.h-c.h);
    if(assist&&fwd>24&&Math.abs(angle)<0.85){
      const ahead=at(old.s+Math.min(78,28+fwd*0.18));
      const to=modAngle(Math.atan2(ahead.y-c.y,ahead.x-c.x)-c.h);
      target=clamp(target+clamp(to*0.64,-0.29,0.29)*(1-0.72*Math.abs(target)),-1,1);
    }
    const maxYaw=(3.64-1.52*clamp((abs-106)/226,0,1))*Math.tanh(abs/80)*grip;
    c.yaw=approach(c.yaw,target*maxYaw*Math.sign(fwd),11*grip+2.1);
    const rot=c.yaw*dt;
    c.h=modAngle(c.h+rot);
    // Lateral velocity lags behind heading, more so on gravel and in fast turns.
    side=(side-fwd*rot)*Math.exp(-(16-0.023*abs)*grip*dt);
    fwd*=Math.exp(-dt*Math.abs(side)*0.0036);
    c.slip=side;
    c.vx=fwd*Math.cos(c.h)-side*Math.sin(c.h);
    c.vy=fwd*Math.sin(c.h)+side*Math.cos(c.h);
    c.v=fwd;c.speed=Math.hypot(c.vx,c.vy);
    c.x+=c.vx*dt;c.y+=c.vy*dt;
    c.road=nearest(c.x,c.y,old.index);
  }
  function warn(r,key,ticks){
    r.warning=key;r.warningTicks=ticks;
  }
  function recover(r,reason='return'){
    if(r.phase!=='driving'||r.hold>0)return false;
    const s=(r.next-1)*spacing;
    r.car=spawn(s,0);r.hold=66;r.recoveries++;
    // Do not turn an indefinitely held accelerator into a self-driving race.
    // An up transition during the recovery delay also counts.
    r.release=r.throttleHeld;
    r.wrong=0;r.lost=0;
    if(reason==='miss')r.misses++;
    warn(r,reason,148);r.events.push([r.ticks,reason,r.lap,r.next]);
    return true;
  }
  function pass(r){
    const n=r.next++,lapTicks=r.ticks-r.lapStart;
    if(r.lap===1)r.passTimes.push(lapTicks);
    const seg=splits.indexOf(n);
    if(seg===-1)return;
    const from=seg===0?0:r.checks[seg-1].elapsed;
    const duration=lapTicks-from;
    const ref=r.laps[0]?.sectors[seg];
    const mark={index:seg,elapsed:lapTicks,duration,delta:ref?lapTicks-ref.elapsed:null,
      sectorDelta:ref?duration-ref.duration:null,lap:r.lap,at:r.ticks};
    r.checks.push(mark);
    r.lastSplit=mark;r.events.push([r.ticks,'sector',r.lap,seg+1]);
    if(n!==count)return;
    r.laps.push({ticks:lapTicks,sectors:r.checks.slice()});
    if(r.lap===1){
      r.lap=2;r.lapStart=r.ticks;r.next=1;r.checks=[];r.wrong=0;
    }else{
      r.phase='finished';
    }
  }
  function step(r,input=empty){
    if(r.phase!=='driving')return;
    r.ticks++;
    if(r.warningTicks>0)r.warningTicks--;else r.warning='';
    const c=r.car,prev={x:c.x,y:c.y};
    r.throttleHeld=Number(input.gas)>0.1;
    if(!r.throttleHeld)r.release=false;
    if(r.hold>0)r.hold--;
    else if(!r.release)drive(c,input,r.assist);
    if(r.lap===1)r.trace.push(pose(c));
    if(c.road.off>halfRoad)r.offTicks++;
    r.peak=Math.max(r.peak,c.speed);
    r.longestOff=Math.max(r.longestOff,c.offTime);
    if(r.hold>0)return;
    const along=c.vx*c.road.tx+c.vy*c.road.ty;
    r.wrong=along<-12?r.wrong+1:Math.max(0,r.wrong-3);
    if(r.wrong>21)r.wrongTicks++;
    // At most one gate can be advanced at a time. At 120 Hz a step is
    // much shorter than a gate interval. The finish is the last gate.
    if(T.crossing(prev,c,gates[r.next%count]))pass(r);
    if(r.phase==='finished')return;
    const diff=signedDistance(c.road.s,(r.next-1)*spacing);
    const skipped=diff>spacing*1.30;
    const far=c.road.off>halfRoad+30 || Math.abs(diff)>spacing*3.5;
    r.lost=skipped||far?r.lost+1:0;
    if(c.road.off>halfRoad+53 || r.lost>59){
      recover(r,skipped?'miss':'return');
    }else if(skipped){
      warn(r,'missing',54);
    }
  }
  function ghost(r,blend=0){
    if(r.lap!==2 || !r.showGhost)return null;
    const time=r.ticks-r.lapStart+blend;
    if(time>r.trace.length-1)return null;
    const i=Math.floor(time),a=r.trace[i],b=r.trace[i+1]||a,f=time-i;
    return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),h:a.h+modAngle(b.h-a.h)*f,v:lerp(a.v,b.v,f)};
  }
  function progress(r){
    if(r.phase==='finished')return 1;
    const n=r.next-1;
    return (n+clamp(signedDistance(r.car.road.s,n*spacing)/spacing,0,1))/count;
  }
  function delta(r) {
    if(r.lap!==2)return null;
    if(r.phase==='finished')return r.laps[1].ticks-r.laps[0].ticks;
    const ref=r.passTimes,n=r.next-1;
    const frac=clamp(progress(r)*count-n,0,1);
    return r.ticks-r.lapStart-lerp(ref[n],ref[n+1],frac);
  }
  function format(t,signed=false){
    if(t==null||!isFinite(t))return '—';
    const ms=Math.round(Math.abs(t)*1000/hz);
    const s=Math.floor(ms/1000)%60, m=Math.floor(ms/60000);
    const v=(signed&&m===0?String(s):(m+':'+String(s).padStart(2,'0')))+'.'+String(ms%1000).padStart(3,'0');
    return signed?(t>0?'+':t<0?'−':'±')+v:v;
  }
  function clock(rate=hz){
    let carry=0;
    return {advance(seconds,tick){
      if(!Number.isFinite(seconds)||seconds<0)throw new Error('invalid elapsed time');
      carry+=seconds*rate;
      const n=Math.floor(carry+1e-9);carry-=n;
      for(let i=0;i<n;i++)tick();
      return n;
    },clear(){carry=0},fraction(){return clamp(carry,0,1)}};
  }
  return {create,spawn,drive,step,format,recover,delta,pose,ghost,progress,clock,sec,dt};
});
