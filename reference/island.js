/* Apex Post / Cape Loom. All illustration is generated from geometric primitives.
   Static details are rasterized once. Physics, vehicles and motion are separate. */
(function(){
  'use strict';
  const T=window.CapeTrack,P=window.PostRace;
  const TAU=Math.PI*2,navy='#163648',blue='#184e67',red='#ef4a32',paper='#fff6d8',sun='#ffc443';
  const sea='#168d9b',field='#91c467';
  let seed=55;
  function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const range=(a,b)=>a+(b-a)*rng();
  const pick=colors=>colors[Math.floor(rng()*colors.length)];
  function begin(c,x,y,h=0,k=1){c.save();c.translate(x,y);if(h)c.rotate(h);if(k!==1)c.scale(k,k)}
  function box(c,x,y,w,h,fill,rad=0){
    c.fillStyle=fill;
    if(!rad){c.fillRect(x,y,w,h);return}
    c.beginPath();c.roundRect(x,y,w,h,rad);c.fill();
  }
  function oval(c,x,y,rx,ry,col,rot=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill();
  }
  function stroke(c,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function path(c,coords,fill,line,width=1){
    c.beginPath();c.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(line)stroke(c,line,width);
  }
  const line=(c,arr,col,w)=>path(c,arr,null,col,w);
  function label(c,str,x,y,size,color,align='center',weight=900){
    c.textAlign=align;c.font=weight+' '+size+'px "Arial Black",Arial,sans-serif';
    c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y);
  }
  function ring(c,x,y,r,col,w){
    c.beginPath();c.arc(x,y,r,0,TAU);stroke(c,col,w);
  }
  function sail(c,x,y,h,k){
    begin(c,x,y,h,k);
    path(c,[-4,-34,13,7,9,25,-9,25,-13,7], '#00677e66');
    path(c,[0,-36,12,-11,10,22,0,29,-10,22,-12,-11],paper,blue,1.8);
    path(c,[0,-27,9,0,6,21,-7,21,-9,0],pick([red,sun,'#226a8e']));
    box(c,-6,-13,12,29,paper,3);
    box(c,-5,-8,10,8,navy,2);
    path(c,[0,-20,4,14,24,11], '#d24130',navy,1.2);
    path(c,[0,-24,-2,12,-22,18],paper,blue,1.2);
    line(c,[0,-23,0,16],navy,1.6);c.restore();
  }
  function dock(c,x,y,h,n){
    begin(c,x,y,h);
    box(c,-13,7,41,n*12+6,'#00576a85',3);
    box(c,-21,0,42,n*12,'#92583d');
    for(let i=0;i<n;i++){
      box(c,-20,i*12,40,11,pick(['#df975a','#edb470','#e8a56b']));
      box(c,-16,i*12+5,14,1,'#a8603b65');
      if(i%3===1)for(let a of [-20,20]){
        oval(c,a,i*12+7,5,5,'#80472c');oval(c,a,i*12+5,4,4,paper);
      }
    }
    for(let a of [-16,14])box(c,a,0,2,n*12,'#fff5d98c');
    c.restore();
  }
  function rock(c,x,y,k){
    begin(c,x,y,range(-0.3,0.3),k);
    oval(c,3,5,18,12,'#08767b88');ring(c,0,0,16,'#eafde766',1.4);
    path(c,[-15,0,-9,-10,4,-14,14,-6,15,9,-1,12,-14,9],'#587579');
    path(c,[-15,0,-9,-10,4,-14,14,-6,8,1,-3,6,-13,5],'#8f9f91');
    path(c,[-15,0,-9,-10,4,-14,-4,-3],'#d4d6b7');c.restore();
  }
  function cottage(c,x,y,h,k,color){
    begin(c,x,y,h,k);
    box(c,-24,-13,74,51,'#2e594a70',4);
    box(c,-33,-22,66,51,'#a87c51',2);
    box(c,-33,-5,66,32,paper);
    for(let i=-26;i<32;i+=15) box(c,i,17,7,8,blue,1);
    box(c,-37,-27,74,46,'#934735',2);
    box(c,-37,-28,74,43,color,2);
    box(c,-36,-27,72,20,'#fff2bf57',1);
    for(let i=-32;i<37;i+=7)box(c,i,-27,1,40,'#7623162c');
    box(c,-37,-9,74,3,'#fff2bc');
    path(c,[-37,-28,-21,-8,-37,15],'#fffbe654');
    path(c,[37,-28,21,-8,37,15],'#581b313b');
    box(c,11,-22,9,13,'#642f3c6b');box(c,9,-25,9,9,paper,1);
    box(c,11,-23,5,5,'#644e39');
    c.restore();
  }
  function pine(c,x,y,k){
    begin(c,x,y,0,k);
    oval(c,10,12,17,27,'#224d4280',-0.8);
    box(c,-3,1,7,19,'#745538');
    const dark=pick(['#155a4b','#286454','#15594f']),lit=pick(['#44955f','#6ba74d','#58a450']);
    for(let i=0;i<3;i++){
      const w=23-4*i,b=14-11*i;
      path(c,[-w,b,0,b-29,w,b,0,b+4],dark);
      path(c,[-w,b,0,b-29,0,b+4],lit);
      path(c,[-w,b,0,b-29,-8,b-6],'#b2d26088');
    }
    c.restore();
  }
  function shrub(c,x,y,k){
    begin(c,x,y,0,k);
    oval(c,5,6,18,13,'#2457417a');
    for(let [u,v,r] of [[0,2,13],[10,0,8],[-10,-2,9],[1,-8,11]]){
      oval(c,u,v,r,r,'#427e48');
      oval(c,u-2,v-3,r*.88,r*.86,'#65a94f');
      oval(c,u-4,v-5,r*.58,r*.61,'#a1c849');
    }
    c.restore();
  }
  function beacon(c,x,y,k=1.25){
    begin(c,x,y,0,k);
    path(c,[-27,11,68,58,105,35,93,9,18,-21],'#29514361');
    oval(c,0,0,50,43,'#53685a');oval(c,0,-5,49,42,'#d0bb8c');
    oval(c,0,-6,43,37,'#f6dfaa');
    for(let i=0;i<12;i++){
      const t=i*TAU/12;
      oval(c,Math.cos(t)*41,-6+Math.sin(t)*34,2.5,2.5,'#795344');
    }
    oval(c,0,-10,26,23,'#9c3f2c');
    path(c,[-26,-10,-17,-77,17,-77,26,-10],paper);
    for(let i of [0,28]){
      const w=21+i/8;
      path(c,[-w,-57+i,-w-2,-42+i,0,-35+i,w+2,-42+i,w,-57+i,0,-50+i],red);
    }
    path(c,[0,-10,0,-75,17,-77,26,-10,9,-3],'#6c4d4842');
    box(c,-6,-22,10,19,navy,4);box(c,-5,-65,7,11,blue,3);
    oval(c,0,-75,25,14,navy);oval(c,0,-79,24,12,paper);
    box(c,-14,-100,28,21,navy,3);
    box(c,-11,-99,11,18,sun);box(c,3,-99,7,18,'#fff4a2');
    oval(c,0,-102,21,10,navy);
    path(c,[-21,-103,0,-122,21,-103,9,-98,-11,-98],red);
    line(c,[0,-120,0,-138],navy,2);path(c,[0,-139,-21,-132,0,-128],sun);
    c.restore();
  }
  function tent(c,x,y,h,k){
    begin(c,x,y,h,k);
    oval(c,10,9,26,25,'#35594f6b');
    for(let i=0;i<10;i++){
      const a=TAU*i/10;
      c.beginPath();c.moveTo(0,0);c.arc(0,0,24,a,a+TAU/10);c.closePath();
      c.fillStyle=i%2?red:paper;c.fill();
    }
    oval(c,0,0,4,4,sun);c.restore();
  }
  function grandstand(c,x,y,h,n){
    begin(c,x,y,h);
    box(c,-n/2+8,-28,n,70,'#34574e66',2);
    box(c,-n/2,-35,n,70,'#2c514e',2);
    for(let j=-25;j<34;j+=12){
      box(c,-n/2+2,j-3,n-4,9,'#d9b575');
      for(let i=-n/2+7;i<n/2-5;i+=9)if(rng()>.2){
        oval(c,i,j+2,4,4,pick([red,paper,sun,blue,'#36b8b9']));
        oval(c,i-1,j-1,3,3,pick([navy,'#8a4b36','#ffdf9c']));
      }
    }
    box(c,-n/2,-36,n,12,paper);
    for(let i=-n/2;i<n/2-5;i+=21)box(c,i,-36,10,12,red);
    c.restore();
  }
  // The two coves are deliberately asymmetric. Both use the same shore treatment.
  const coast='M106 536 Q99 391 208 280 T521 139 Q709 135 803 330 Q917 558 986 285 Q1045 42 1354 65 Q1600 36 1837 72 Q2076 97 2062 335 Q2081 509 1878 601 Q1714 681 1890 731 Q2153 807 2132 1062 Q2173 1369 1883 1434 Q1630 1512 1343 1466 Q1139 1447 945 1480 Q685 1514 414 1434 Q172 1350 255 1136 Q309 1041 211 911 Q62 731 106 536 Z';
  const pond='M1032 872 Q1109 724 1267 720 Q1458 733 1451 908 Q1398 1060 1199 1033 Q1012 1017 1032 872 Z';
  const pad=210, cw=T.width+2*pad,ch=T.height+2*pad;
  function world(scale){
    seed=20261228;
    const sheet=document.createElement('canvas');
    sheet.width=Math.round(cw*scale);sheet.height=Math.round(ch*scale);
    const c=sheet.getContext('2d',{alpha:false});
    c.scale(scale,scale);c.translate(pad,pad);
    c.lineJoin='round';c.lineCap='round';
    const coastPath=new Path2D(coast),lake=new Path2D(pond);
    box(c,-pad,-pad,cw,ch,sea);
    function contour(p,color,w){c.lineWidth=w;c.strokeStyle=color;c.stroke(p)}
    for(const [w,col] of [[278,'#189caa'],[213,'#1faab0'],[136,'#37bdba'],[86,'#60d5c6'],[64,'#dbf6da'],[54,'#fad48d'],[20,'#fff1bd']]) contour(coastPath,col,w);
    for(let i=0;i<2400;i++){
      let x=range(-pad,cw),y=range(-pad,ch);
      line(c,[x,y,x+range(2,25),y],pick(['#e0ffff3b','#3488a32b','#96f6eb6b']),range(1,4));
    }
    c.save();c.translate(4,12);c.fillStyle='#ae6d4b';c.fill(coastPath);c.restore();
    contour(coastPath,'#d3965a',8);c.fillStyle=field;c.fill(coastPath);
    c.save();c.clip(coastPath);
    contour(coastPath,'#cbdc78',25);
    for(let i=0;i<125;i++)oval(c,range(0,2240),range(0,1560),range(20,115),range(20,90),pick(['#6eb35d4f','#729f533c','#bfd56073']),range(0,6));
    for(let i=0;i<15500;i++){
      const x=range(15,2220),y=range(20,1520);
      oval(c,x,y,range(1,4),range(.7,2),pick(['#faed8c52','#20834d48','#80a44469']));
    }
    for(let i=0;i<730;i++){
      const x=range(30,2110),y=range(100,1480);
      line(c,[x-4,y-5,x-1,y,x,y-6,x+2,y,x+5,y-4],'#4990528a',1.6);
    }
    c.restore();
    contour(lake,'#bfd769',48);contour(lake,'#fbd488',26);contour(lake,'#f8f7cb',10);
    c.fillStyle='#49c9c2';c.fill(lake);
    c.save();c.clip(lake);contour(lake,'#72dfce',27);
    oval(c,1235,886,181,111,'#24aeaf',-.25);
    for(let i=0;i<130;i++){
      let x=range(1010,1470),y=range(740,1020);
      box(c,x,y,range(4,32),2,'#c7ffff7a',1);
    }
    c.restore();
    const shore=[[871,268,-.6],[1944,592,.33],[350,1461,.4],[2109,477,-.3],[2180,861,.6],[107,884,.4],[1139,1508,-.45],[177,226,.4],[612,58,.5],[1126,67,.4],[354,1010,0]];
    for(let [x,y] of shore)for(let i=0;i<5;i++)rock(c,x+range(-39,39),y+range(-28,28),range(.38,1.36));
    for(const a of [[1635,1433,-.28,10],[157,756,1.3,10],[2035,257,-1.3,8],[1219,712,.12,9],[735,1458,.29,9]])dock(c,...a);
    for(const a of [[1578,1550,-1.2,1.45],[35,647,.35,1.1],[895,128,.4,1.3],[2090,545,-.85,1.45],[2155,364,-.72,1],[299,75,-.45,1],[1267,899,.28,1.42],[646,1549,.15,1.1],[2040,1432,.72,1.3]])sail(c,...a);
    for(let i=0;i<16;i++){
      const x=198+127*i,y=1537+Math.sin(i*1.9)*33;
      oval(c,x,y,6,6,red);oval(c,x-1,y-2,5,3,paper);ring(c,x,y,9,'#a6f3cb8f',1.5);
    }
    const town=[[480,495,.18,1.2,red],[619,526,.28,1,'#1f7993'],[424,655,-.2,1.26,sun],[673,693,-.12,.97,red],[1348,405,-.12,1.32,red],[1461,383,.09,1.2,sun],[1378,536,.12,1,'#2689a2'],[1760,1063,.24,1.16,'#218b9b'],[1651,1020,.26,1.25,red],[1734,1168,.13,1,red]];
    const park=[[1596,405,78,93],[520,571,231,218],[1380,468,160,188],[1698,1082,185,122],[1202,1180,412,64],[1241,866,241,195]];
    function busy(x,y){return park.some(([a,b,w,h])=>((a-x)/w)**2+((b-y)/h)**2<1)}
    const forest=[];
    for(let i=0;i<1060;i++){
      const x=range(50,2160),y=range(90,1475),k=range(.52,1.33);
      if(!c.isPointInPath(coastPath,(x+pad)*scale,(y+pad)*scale)||busy(x,y))continue;
      const q=T.nearest(x,y);
      if(q.off>87+19*k)forest.push([x,y,k,rng()<.73?pine:shrub]);
    }
    for(const [x,y,k,draw] of forest.sort((a,b)=>a[1]-b[1]))draw(c,x,y,k);
    const streets=[
      [412,351,539,615,434,782],[344,643,539,615,714,570],
      [1310,302,1404,461,1302,652],[1205,477,1404,461,1556,428],
      [1630,889,1708,1096,1885,1144],[1528,1051,1708,1096,1674,1244]
    ];
    for(let a of streets){line(c,a,'#9eae5a',32);line(c,a,'#efd394',24);line(c,a,'#fff4b875',13)}
    for(let a of town)cottage(c,...a);
    for(let a of [[470,587],[445,788],[553,742],[707,628],[381,523],[589,454],[1293,479],[1447,516],[1379,585],[1472,445],[1633,1117],[1797,986],[1804,1178],[1107,807],[1541,1111]])shrub(c,a[0],a[1],1);
    beacon(c,544,666);
    beacon(c,1613,417,.88);
    // Parcels, sorting shed, paddock and striped spectator canopies.
    box(c,858,1116,662,109,'#cfb77a',24);
    box(c,868,1124,642,95,'#dfd7aa',18);
    grandstand(c,986,1176,0,191);
    for(const x of [1130,1196,1262,1328])tent(c,x,1166,x*.08,1.06);
    cottage(c,1425,1169,0,1.62,red);
    for(let x=1120;x<1345;x+=25){
      box(c,x,1196,14,12,'#ae7740',2);box(c,x,1193,14,10,sun,1);
      box(c,x+5,1193,3,10,paper);
    }
    for(let a of [[979,779,0,1.13],[952,853,.4,1],[1511,867,.17,1.08],[360,577,.14,.83],[468,725,.36,1]])tent(c,...a);
    road(c);
    return {sheet,scale};
  }
  function road(c){
    const center=new Path2D();
    T.points.forEach((p,i)=>i?center.lineTo(p.x,p.y):center.moveTo(p.x,p.y));center.closePath();
    function roadLine(w,col,dash=[]){
      c.setLineDash(dash);c.lineWidth=w;c.strokeStyle=col;c.stroke(center);c.setLineDash([]);
    }
    c.lineJoin='round';c.lineCap='round';
    roadLine(159,'#83a458');roadLine(151,'#d1bd78');roadLine(142,'#e4d397');
    roadLine(133,'#384755');roadLine(128,'#f1e9c9');roadLine(123,'#4f6068');
    roadLine(110,'#52626a');
    // Faint rubber lines are offset, not lane boundaries.
    for(let d of [-33,-28,28,33,-7,7]){
      const run=new Path2D();
      T.points.forEach((p,i)=>{
        const q=T.at(p.s,d+Math.sin(p.s/117)*5);if(i)run.lineTo(q.x,q.y);else run.moveTo(q.x,q.y)
      });
      run.closePath();c.lineWidth=3;c.strokeStyle='#1a2f391e';c.stroke(run);
    }
    for(let i=0;i<24100;i++){
      const p=T.at(rng()*T.length,range(-60,60));
      box(c,p.x,p.y,range(.6,2.4),range(.6,1.5),pick(['#172e382f','#e2f1ed2a']));
    }
    c.lineCap='butt';
    roadLine(1.45,'#f8f3db77',[15,18]);
    function segment(s,n,d,w,col){
      const pts=[];
      for(let i=0;i<=4;i++){const a=T.at(s+n*i/4,d);pts.push(a.x,a.y)}
      line(c,pts,col,w);
    }
    for(let s=0,i=0;s<T.length;s+=14,i++){
      const change=T.modAngle(T.at(s+51).h-T.at(s-39).h);
      if(Math.abs(change)<.235)continue;
      const sign=Math.sign(change);
      segment(s,14.45,sign*61,10,i%2===0?paper:red);
      segment(s,14.45,-sign*64,4,i%2===0?paper:'#c9382d');
      if(i%5===0){
        const a=T.at(s,-sign*78);
        begin(c,a.x,a.y,a.h);
        box(c,-14,-6,32,15,'#2230384f',2);
        box(c,-16,-8,32,14,navy,1);
        for(let j=-10;j<=6;j+=8)path(c,[j,-6,j+4,-6,j+8,-1,j+4,4,j,4,j+4,-1],sun);
        c.restore();
      }
    }
    c.lineCap='round';
    for(let i=0;i<T.count;i+=3){
      if(i===0||T.splits.some(x=>Math.abs(x-i)<1.1))continue;
      const p=T.at(i*T.spacing);
      begin(c,p.x,p.y,p.h);
      for(let z of [-8,4])line(c,[z,-10,z+7,0,z,10],'#fff3c987',4);
      c.restore();
    }
    for(let i=0;i<4;i++)timing(c,i);
    // Red and cream crash pads with mail-office stripes.
    for(let i=0;i<19;i++){
      const p=T.at(75+i*29,-74);
      begin(c,p.x,p.y,p.h);
      box(c,-14,-5,30,12,'#203b42',1);box(c,-14,-7,29,10,i%2?red:paper,1);
      c.restore();
    }
    for(let [s,side,n] of [[255,1,'APEX  POST'],[2398,-1,'CAPE  LOOM'],[3138,1,'APEX  POST'],[5114,1,'AIR MAIL']]){
      const p=T.at(s,side*78);
      begin(c,p.x,p.y,p.h+(Math.cos(p.h)<0?Math.PI:0));
      box(c,-52,-9,104,21,navy,2);box(c,-51,-10,102,18,paper,1);
      label(c,n,0,0,12,red);c.restore();
    }
  }
  function timing(c,i){
    const p=T.gates[T.splits[i]%T.count],flag=i===3;
    begin(c,p.x,p.y,p.h);
    if(flag){
      for(let x=-3;x<=3;x++)if(x)for(const y of [-36,36]){
        const z=x*57;
        line(c,[z-14,y-15,z+15,y-15,z+15,y+15,z-14,y+15],'#f7ecd69c',2);
      }
      for(let j=-8;j<8;j++)for(let k=-1;k<2;k++)box(c,k*8-4,j*8,8.2,8.2,(k+j)%2?paper:'#1a3442');
    }else{
      box(c,-3,-60,6,120,'#fff9dcbe');
      for(let k=-6;k<6;k++)box(c,-2,k*10,4,5,sun);
    }
    for(let d of [-1,1]){
      begin(c,0,d*77,Math.cos(p.h)<0?Math.PI:0);
      box(c,-19,-10,48,29,'#193f4a73',4);
      box(c,-22,-13,44,26,navy,3);
      box(c,-20,-11,40,22,flag?red:sun,2);
      label(c,flag?'POST':'S'+(i+1),0,1,flag?12:15,flag?paper:navy);
      c.restore();
    }
    c.restore();
  }
  function car(c,p,ghost=false,k=1){
    begin(c,p.x,p.y,p.h,k);
    const col=ghost?'#4ff5f7':red,edge=ghost?'#a7ffff':'#a32622',lit=ghost?'#d6fffa':paper;
    if(!ghost)box(c,-19,-9,47,25,'#12273bb5',6);
    if(ghost)c.globalAlpha=.74;
    if(p.braking){
      const grad=c.createLinearGradient(-36,0,-18,0);
      grad.addColorStop(0,'#ff432900');grad.addColorStop(1,'#ff3d19bb');
      box(c,-37,-9,19,18,grad);
    }
    for(let i of [-1,1])for(let j of [-1,1]){
      begin(c,i*14,j*10,i<0?0:(p.steer||0)*.32);
      box(c,-5,-2.5,10,5,navy,1.6);c.restore();
    }
    box(c,-23,-11.5,46,23,navy,6);
    box(c,-22,-10.7,44,21.4,edge,5);
    box(c,-21,-10.5,42,19,col,4);
    box(c,-21,-4.9,42,9.8,lit);
    box(c,-21,-1.3,42,2.6,col);
    // Front hood, windscreen, roof and a postcard emblem.
    path(c,[7,-9,13,-7,13,7,7,9,-14,8,-16,6,-16,-6,-14,-8],navy);
    path(c,[6,-8,11,-6,11,6,6,8],'#67b6cd');
    path(c,[7,-8,11,-6,11,1,7,-3],'#c6ede1');
    box(c,-15,-6,4,12,'#43879f',1);
    box(c,-10,-8,16,16,col,2.5);
    box(c,-8,-5,12,10,lit,1);
    line(c,[-7,-4,-2,1,3,-4],edge,1.2);
    for(let j of [-1,1]){
      box(c,16,j*7-2.5,4.5,5,'#fffcd3',1.9);
      box(c,-22,j*7-2.5,3,5,p.braking?'#fff788':'#ff9b3a',1);
      box(c,5,j*12-1.5,4,3,lit,1);
    }
    box(c,21,-4,1.4,8,navy);
    box(c,-22.5,-5,1,10,paper);
    if(ghost){c.globalAlpha=.86;c.beginPath();c.roundRect(-23,-12,46,24,5);stroke(c,'#94ffff',1.6)}
    c.restore();
  }
  function seaLife(c,tm){
    c.lineCap='round';
    for(let [x,y,k] of [[1192,919,1],[1450,1510,1.2],[1875,692,1.35],[866,224,1.1],[38,545,1],[1461,9,.9],[177,1130,1]]){
      for(let j=0;j<6;j++){
        let t=tm*.54+j*109+x,u=x+Math.sin(j*7)*73,v=y+j*9-28;
        c.globalAlpha=.43+.35*Math.sin(t*2.7);
        line(c,[u,v,u+k*(9+5*Math.cos(t)),v],'#e6ffef',2.7);
      }
    }
    c.globalAlpha=1;
    for(let j=0;j<6;j++){
      const x=(440+tm*32+j*411)%2500-100, y=133+(j*633)%1310+42*Math.sin(tm*.48+j);
      for(let i=0;i<3;i++){
        let u=x-i*21,v=y+Math.sin(j+i*2)*21,g=Math.sin(tm*4+i)*3;
        line(c,[u+15,v+19-g,u+24,v+25,u+33,v+19-g],'#1945594f',2.5);
        line(c,[u-9,v-4-g,u,v,u+9,v-4-g],'#fffbea',2.5);
      }
    }
  }
  function create(canvas){
    const c=canvas.getContext('2d',{alpha:false}),high=innerWidth>=820;
    const art=world(high?1.65:1.22);
    let w=0,h=0,dpr=1,cam=null;
    const skid=[],dust=[];
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function resize(){
      w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(1.8,window.devicePixelRatio||1);
      canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
      cam=null;
    }
    resize();
    function update(r){
      const p=r.car;
      if(r.ticks%4===0){
        if((Math.abs(p.slip)>42||p.braking)&&p.speed>57&&p.road.off<T.halfRoad){
          skid.push({x:p.x,y:p.y,h:p.h,a:r.ticks});
        }
        if(p.road.off>T.halfRoad&&p.speed>20&&!reduce){
          dust.push({x:p.x-10*Math.cos(p.h)+range(-7,7),y:p.y-10*Math.sin(p.h)+range(-7,7),a:r.ticks});
        }
      }
      while(skid.length&&(skid.length>130||skid[0].a<r.ticks-1050))skid.shift();
      while(dust.length&&dust[0].a<r.ticks-45)dust.shift();
    }
    function base(x,y,k,tm,ax=w/2,ay=h/2){
      c.setTransform(dpr,0,0,dpr,0,0);
      box(c,0,0,w,h,sea);
      c.translate(ax,ay);c.scale(k,k);c.translate(-x,-y);
      c.lineJoin='round';c.lineCap='round';
      c.drawImage(art.sheet,-pad,-pad,cw,ch);
      if(!reduce)seaLife(c,tm);
    }
    function overview(tm,home=true){
      const small=(w<740||h>w*.93)&&!(h<=550&&w>h);
      const ax=home?(small?w*.5:w*.676):w*.5;
      const ay=home?(small?h*.253:h*.511):h*.5;
      const k=home?(small?Math.min(w*.98/T.width,h*.48/T.height):Math.min(w*.601/T.width,h*.855/T.height)):Math.min(w/T.width,h/T.height)*.92;
      base(1100,776,k,tm,ax,ay);
      const f=T.at(0),r=4/k;
      ring(c,f.x,f.y,r*(1.6+((reduce?1:tm)%2)),paper,2/k);
      oval(c,f.x,f.y,r*1.16,r*1.16,red);ring(c,f.x,f.y,r*1.16,paper,2/k);
      for(let i=0;i<3;i++){
        let p=T.gates[T.splits[i]];
        oval(c,p.x,p.y,r*2.35,r*2.35,navy);ring(c,p.x,p.y,r*2.35,paper,1.6/k);
        label(c,i+1,p.x,p.y+.5/k,11/k,paper);
      }
      if(!reduce){
        let p=T.at(tm*177);car(c,p,false,Math.max(1.7,.8/k));
      }
      c.setTransform(dpr,0,0,dpr,0,0);
    }
    function race(r,tm,dt,guide,mask){
      const p=r.car,q=p.road,sp=p.speed;
      let k=T.clamp(Math.min(w/690,h/460),.74,1.75)*(1.12-.24*Math.min(1,sp/320));
      const lead=Math.min(123,Math.min(w,h)*.22/k);
      let dx=(q.tx*.33+Math.cos(p.h)*.67),dy=(q.ty*.33+Math.sin(p.h)*.67);
      const look=lead*(.45+.55*Math.min(sp/310,1))*(p.v<0?-.5:1);
      if(!cam||r.hold>0)cam={x:dx*look,y:dy*look,k};
      const a=1-Math.exp(-Math.min(dt,.12)*6);
      cam.x=T.lerp(cam.x,dx*look,a);cam.y=T.lerp(cam.y,dy*look,a);cam.k=T.lerp(cam.k,k,a);
      k=cam.k;
      base(p.x+cam.x,p.y+cam.y,k,tm,w/2,h*((('ontouchstart'in window)||w<780)?.46:.5));
      for(const b of skid){
        begin(c,b.x,b.y,b.h);c.globalAlpha=(1-(r.ticks-b.a)/1050)*.25;
        box(c,-18,-11,13,2.5,'#091924');box(c,-18,8,13,2.5,'#091924');c.restore();
      }
      if(guide){
        for(let i=0;i<8;i++){
          const s=q.s+50+i*34,guidePt=T.at(s);
          const color=Math.abs(T.turnAhead(s-55))>.48&&sp>192?'#ffce47':'#a7f5ce';
          begin(c,guidePt.x,guidePt.y,guidePt.h);
          c.globalAlpha=.9-.076*i;
          line(c,[-3,-5,3,0,-3,5],color,3);
          c.restore();
        }
      }
      for(let b of dust){
        const t=(r.ticks-b.a)/45;
        c.globalAlpha=.8*(1-t);oval(c,b.x,b.y-t*8,3+t*10,3+t*8,'#fbe1a1');
      }
      c.globalAlpha=1;
      const g=P.ghost(r);
      if(g){
        car(c,g,true);
        begin(c,g.x,g.y);
        path(c,[-5,-25,5,-25,0,-19],'#8efffc',navy,.8);
        c.restore();
      }
      car(c,p);
      if(r.hold>0||(!r.ticks&&mask===0)){
        ring(c,p.x,p.y,33+Math.sin(tm*5)*2,'#fff9dc',2);
      }
      c.setTransform(dpr,0,0,dpr,0,0);
    }
    function clear(){dust.length=0;skid.length=0;cam=null}
    return {resize,clear,update,overview,race};
  }
  window.PostIsland={create};
})();
