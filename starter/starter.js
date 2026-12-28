/* 起始工程。按键、路径、固定步循环和绘图示例已接通。 */
(() => {
  'use strict';
  const T=window.CapeTrack,canvas=document.getElementById('plan'),c=canvas.getContext('2d');
  const map={ArrowUp:1,KeyW:1,ArrowDown:2,KeyS:2,ArrowLeft:4,KeyA:4,ArrowRight:8,KeyD:8};
  const held=new Set();
  let mask=0,elapsed=0,frameTime=0,dirty=true;
  function sync(){
    mask=0;for(const code of held)mask|=map[code];
    document.getElementById('bits').textContent=mask.toString(2).padStart(4,'0');
  }
  function input(bits){
    return {gas:bits&1,brake:(bits>>1)&1,steer:((bits>>3)&1)-((bits>>2)&1)};
  }
  function create(){
    const {x,y,h}=T.at(0);
    return {car:{x,y,h,v:0},next:1,lap:1,ticks:0};
  }
  let race=create();
  function step(state,buttons,dt){
    // TODO R02/R03. 根据 buttons 和 dt 更新速度、朝向、位置。使用 T.nearest 查询道路。
    // TODO R04/R06. 用 T.crossing 检查下一道门，记录圈速、分段和终点。
    // TODO R07. 保存并回放第一圈的位置和朝向，不让车影参加判定。
    // 完成上述逻辑后可令 dirty=true 触发重绘。
  }
  function recover(state){
    // TODO R05. 车辆返回最后一处有效位置，时间继续走，不能跳过检查点。
  }
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code in map){e.preventDefault();held.add(e.code);sync()}
    if(!e.repeat&&e.code==='KeyN'){race=create();dirty=true}
    if(!e.repeat&&e.code==='KeyR'){recover(race);dirty=true}
  });
  addEventListener('keyup',e=>{held.delete(e.code);sync()});
  addEventListener('blur',()=>{held.clear();sync();frameTime=elapsed=0});
  function draw(){
    const scale=canvas.width/T.width;
    c.setTransform(scale,0,0,scale,0,0);
    c.fillStyle='#156a73';c.fillRect(0,0,T.width,T.height+10);
    c.beginPath();T.points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
    c.closePath();c.lineJoin='round';
    for(const [width,color] of [[T.halfRoad*2+9,'#fff8df'],[T.halfRoad*2,'#294757']]){
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    for(const [i,p] of T.gates.entries()){
      c.save();c.translate(p.x,p.y);c.rotate(p.h);
      const marker=T.splits.indexOf(i);
      c.fillStyle=i===0?'#fffdf0':marker>=0?'#ffd348':'#b7d9cd66';
      const w=(i===0||marker>=0)?10:3;
      c.fillRect(-w/2,-T.halfRoad,w,T.halfRoad*2);
      if(i%3===0&&marker<0&&i!==0){
        c.strokeStyle='#bce3d3';c.lineWidth=7;c.beginPath();c.moveTo(5,-15);c.lineTo(21,0);c.lineTo(5,15);c.stroke();
      }
      c.restore();
      if(marker>=0){
        c.fillStyle='#ffcb48';c.beginPath();c.arc(p.x,p.y,36,0,Math.PI*2);c.fill();
        c.textAlign='center';c.fillStyle='#1d3b4a';c.font='900 44px Arial';c.fillText(marker+1,p.x,p.y+16);
      }
    }
    const p=race.car;c.save();c.translate(p.x,p.y);c.rotate(p.h);
    c.fillStyle='#ff5234';c.fillRect(-30,-17,60,34);c.fillStyle='#fff5dc';c.fillRect(6,-13,9,26);
    c.restore();
    // TODO R08/R09. 显示圈数、分段、警告、暂停、重开和结算界面。
    dirty=false;
  }
  function frame(ms){
    elapsed+=frameTime?Math.max(0,(ms-frameTime)*.001):0;
    frameTime=ms;
    while(elapsed>=1/T.hz){step(race,input(mask),1/T.hz);elapsed-=1/T.hz}
    if(dirty)draw();
    requestAnimationFrame(frame);
  }
  document.getElementById('readout').textContent='L = '+T.length.toFixed(2)+'  /  '+T.hz+' Hz';
  sync();draw();requestAnimationFrame(frame);
})();
