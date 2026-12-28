/* Apex Post — Cape Loom. Original closed route, in world pixels.
   Browser scripts and Node use the same data and arc-length table. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CapeTrack = api;
})(globalThis, function () {
  'use strict';
  const width = 2220, height = 1550, halfRoad = 62, hz = 120;
  // From the start, head east along the southern sea wall.
  const knots = [
    [915,1320],[1240,1320],[1610,1320],[1848,1290],[1974,1182],[1985,988],
    [1886,876],[1678,797],[1588,694],[1630,560],[1838,465],[1924,348],
    [1856,230],[1637,202],[1270,218],[1130,310],[1068,500],[980,614],
    [827,596],[688,376],[548,279],[370,303],[236,462],[237,677],
    [334,831],[536,898],[745,902],[845,981],[796,1096],[500,1115],
    [370,1181],[404,1281],[574,1320]
  ];
  const count = 80;
  const splits = [19,39,60,count];
  const sectors = [
    ['堤岸直道','Breakwater'], ['灯塔弯','Beacon bend'],
    ['林间双弯','Pine esses'], ['鱼钩回头弯','Fishhook']
  ];
  const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
  const wrap = (v,lim) => (v%lim+lim)%lim;
  const modAngle = a => Math.atan2(Math.sin(a),Math.cos(a));
  const lerp = (a,b,f) => a + (b-a)*f;
  const dense = [];
  let length=0;
  // Periodic Catmull–Rom, then resampled by distance. The last point duplicates
  // the start only while measuring the final segment.
  for (let i=0; i<=knots.length*64; i++) {
    const k=Math.floor(i/64), t=(i%64)/64;
    const pt = j=>knots[wrap(k+j,knots.length)];
    function scalar(d) {
      const a=pt(-1)[d], b=pt(0)[d], c=pt(1)[d], e=pt(2)[d];
      return b+0.5*t*((c-a)+t*((2*a-5*b+4*c-e)+t*(3*(b-c)+e-a)));
    }
    const x=scalar(0), y=scalar(1), prev=dense[dense.length-1];
    if(prev) length+=Math.hypot(x-prev.x,y-prev.y);
    dense.push({x,y,s:length});
  }
  const size=Math.ceil(length/6);
  const ds=length/size;
  const points=[];
  for(let i=0,j=0;i<size;i++) {
    const s=i*ds;
    while(dense[j+1].s < s) j++;
    const a=dense[j], b=dense[j+1], f=(s-a.s)/(b.s-a.s);
    points.push({x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),s});
  }
  points.forEach((p,i)=>{
    const a=points[wrap(i-1,size)], b=points[(i+1)%size];
    p.h=Math.atan2(b.y-a.y,b.x-a.x);
    p.tx=Math.cos(p.h); p.ty=Math.sin(p.h);
    p.nx=-p.ty; p.ny=p.tx;
    p.dx=b.x-p.x; p.dy=b.y-p.y;
    p.inv=1/(p.dx*p.dx+p.dy*p.dy);
  });
  const spacing=length/count;
  function at(distance,lane=0) {
    const s=wrap(distance,length), t=s/ds, i=Math.min(size-1,Math.floor(t));
    const p=points[i], q=points[(i+1)%size], f=t-i;
    const h=p.h+modAngle(q.h-p.h)*f;
    const tx=Math.cos(h), ty=Math.sin(h);
    return {x:p.x+p.dx*f-ty*lane,y:p.y+p.dy*f+tx*lane,
      h,s,tx,ty,nx:-ty,ny:tx};
  }
  // The same polyline drives the visible road, wheel contact and timing gates.
  function nearest(x,y,hint=-1) {
    let best=Infinity, index=0, u=0, sx=0, sy=0;
    function visit(i){
      const a=points[i], vx=x-a.x,vy=y-a.y;
      const f=clamp((vx*a.dx+vy*a.dy)*a.inv,0,1);
      const rx=vx-a.dx*f, ry=vy-a.dy*f, d=rx*rx+ry*ry;
      if(d<best){index=i;best=d;u=f;sx=rx;sy=ry}
    }
    if(hint>=0) for(let j=-15;j<=15;j++) visit(wrap(hint+j,size));
    if(hint<0 || best>halfRoad*halfRoad) for(let i=0;i<size;i++) visit(i);
    const r=at((index+u)*ds);
    r.index=index;r.off=Math.sqrt(best);r.lane=sx*r.nx+sy*r.ny;
    return r;
  }
  const gates=Array.from({length:count},(_,i)=>at(i*spacing));
  function crossing(a,b,g,limit=halfRoad+27) {
    const d0=(a.x-g.x)*g.tx+(a.y-g.y)*g.ty, d1=(b.x-g.x)*g.tx+(b.y-g.y)*g.ty;
    if(d0>=0 || d1<0 || d1-d0<1e-8) return false;
    const f=-d0/(d1-d0);
    return Math.abs((lerp(a.x,b.x,f)-g.x)*g.nx+(lerp(a.y,b.y,f)-g.y)*g.ny)<=limit;
  }
  function signedDistance(to,from) {return wrap(to-from+length/2,length)-length/2}
  function turnAhead(s){
    let max=0;
    for(let i=0;i<6;i++){
      const c=modAngle(at(s+60+i*42).h-at(s+i*42).h);
      if(Math.abs(c)>Math.abs(max))max=c;
    }
    return max;
  }
  return {width,height,hz,halfRoad,knots,points,length,spacing,count,gates,splits,sectors,at,nearest,
    modAngle,clamp,lerp,wrap,crossing,signedDistance,turnAhead};
});
