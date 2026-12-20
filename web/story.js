// "The Army That Lost to Birds" — timed to voice.mp3 54.38s, 30fps, TOTAL 1632.
import { M, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1632, DECK = 0;
export const SHOTS = [
  { id:'hook',a:0,b:103,light:'warm' },{ id:'won',a:104,b:137,light:'warm' },
  { id:'march',a:138,b:307,light:'warm' },{ id:'damage',a:308,b:421,light:'warm' },
  { id:'farmers',a:422,b:542,light:'warm' },{ id:'arrive',a:543,b:671,light:'warm' },
  { id:'scatter',a:672,b:782,light:'warm' },{ id:'dam',a:783,b:879,light:'warm' },
  { id:'escape',a:880,b:936,light:'warm' },{ id:'truck',a:937,b:1025,light:'warm' },
  { id:'speed',a:1026,b:1099,light:'warm' },{ id:'bounce',a:1100,b:1171,light:'warm' },
  { id:'major',a:1172,b:1273,light:'golden' },{ id:'month',a:1274,b:1352,light:'golden' },
  { id:'withdrew',a:1353,b:1390,light:'golden' },{ id:'stayed',a:1391,b:1432,light:'golden' },
  { id:'fences',a:1433,b:1505,light:'warm' },{ id:'never',a:1506,b:1587,light:'golden' },
  { id:'twist',a:1588,b:1631,light:'golden' },
];
export const shotAt=(f)=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[SHOTS.length-1];
const TT=(f,S)=>clamp((f-S.a)/(S.b-S.a));
const rng=(seed)=>{let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);};

export const LIGHTS={
 warm:{az:58,el:40,sky:'#c8dcf4',ground:'#9a7c52',hemi:1.08,sun:'#ffe3b0',sunI:2.55,fog:'#e8dab2',fogNear:60,fogFar:560,skyTop:'#1f63c8',skyHor:'#e9dfba',sat:1.14,gain:'#fff6e8',vig:0.32,shadowExt:20},
 golden:{az:52,el:21,sky:'#b8b4dc',ground:'#7d5a38',hemi:0.95,sun:'#ffb46c',sunI:2.7,fog:'#f2c48e',fogNear:50,fogFar:500,skyTop:'#6472ba',skyHor:'#ffd09a',sunDisc:'#fff0c0',sunSize:0.004,sat:1.16,gain:'#fff0dc',vig:0.4,shadowExt:20},
};
export const lightFor=(S,f)=>({...LIGHTS[S.light],shadowExt:['march','scatter','never','fences'].includes(S.id)?34:18});

// ---------- subtitles (1-2 words, interpolated from phrases.json) ----------
const PHRASES=[[0,3.147,"Australia sent soldiers with machine guns to fight birds."],[3.478,4.27,"The birds won."],
[4.633,9.778,"In 1932, twenty thousand emus marched into the wheat farms of Western Australia."],
[10.278,13.47,"They ate the crops, trampled the fences, and let the rabbits in."],
[14.071,17.479,"The farmers were ex-soldiers, so they asked the government for machine guns."],
[18.111,21.827,"Canberra sent three men, two Lewis guns, and ten thousand bullets."],
[22.411,25.552,"On day one, the emus split into tiny groups and scattered."],
[26.112,29.04,"At the dam ambush, a gun jammed after a dozen shots."],
[29.335,30.704,"A thousand birds escaped."],
[31.254,33.673,"So the soldiers mounted a gun on a truck and chased them."],
[34.209,38.497,"But emus run fifty kilometres an hour, and the truck bounced too much to aim."],
[39.099,41.867,"The major said the birds faced machine guns like tanks."],
[42.478,46.028,"After a month and nearly ten thousand bullets, the army withdrew."],
[46.368,47.276,"The emus stayed."],[47.78,49.609,"The farmers won later, with fences."],
[50.225,52.605,"Australia never declared war on the emus."],[52.962,54.253,"But the emus won it anyway."]];
export const subtitleAt=(f)=>{
  const t=f/30;
  for(const [a,b,txt] of PHRASES){ if(t<a-0.03||t>b+0.25) continue;
    const words=txt.replace(/[.,]/g,'').split(' '), groups=[];
    for(let i=0;i<words.length;i+=2) groups.push(words.slice(i,i+2).join(' '));
    const total=groups.reduce((s,g)=>s+g.length+1,0); let acc=a;
    for(const g of groups){ const d=(b-a)*(g.length+1)/total; if(t<acc+d) return g; acc+=d; }
    return groups[groups.length-1];
  }
  return '';
};

// ---------- cameras ----------
const CAMS={
 hook:[{f:0,pos:[0.55,1.5,5.6],look:[0.05,1.22,-0.9],fov:42,roll:3},{f:103,pos:[0.35,1.42,5.0],look:[0.0,1.18,-0.9],fov:40,roll:2}],
 won:[{f:104,pos:[0.9,1.75,5.2],look:[0.05,1.42,-0.5],fov:38,roll:-2},{f:137,pos:[0.75,1.7,4.6],look:[0.05,1.42,-0.5],fov:36,roll:-3}],
 march:[{f:138,pos:[5.8,6.2,11.5],look:[-1,1,-12],fov:47,roll:2},{f:307,pos:[3.6,3.4,9.2],look:[-0.5,1.05,-6.5],fov:44,roll:1}],
 damage:[{f:308,pos:[3.2,1.85,6.0],look:[-0.4,1.0,-2.3],fov:43,roll:3},{f:421,pos:[2.5,1.7,5.2],look:[-0.6,0.98,-2.4],fov:41,roll:2}],
 farmers:[{f:422,pos:[2.2,1.65,4.7],look:[-0.4,1.28,-1.7],fov:40,roll:-2},{f:542,pos:[1.9,1.58,4.1],look:[-0.45,1.25,-1.75],fov:38,roll:-2}],
 arrive:[{f:543,pos:[-3.6,2.3,7.6],look:[0.4,1.15,-1.4],fov:43,roll:2},{f:620,pos:[-2.0,1.8,5.6],look:[0.8,1.05,-1.2],fov:40,roll:2},{f:671,pos:[-1.2,1.55,4.4],look:[1.1,1.05,-1.0],fov:37,roll:3}],
 scatter:[{f:672,pos:[-4.6,3.1,7.0],look:[0.6,1,-5.2],fov:46,roll:-3},{f:782,pos:[3.9,2.9,7.4],look:[0,1,-4.8],fov:44,roll:2}],
 dam:[{f:783,pos:[-3.4,1.9,5.6],look:[1.2,1.0,-3.2],fov:42,roll:3},{f:835,pos:[-1.9,1.45,3.4],look:[0.5,1.02,-1.6],fov:36,roll:4},{f:879,pos:[-1.7,1.4,3.1],look:[0.45,1.0,-1.6],fov:35,roll:4}],
 escape:[{f:880,pos:[-2.8,1.15,5.0],look:[1.2,1.1,-3],fov:44,roll:-4},{f:936,pos:[-1.8,1.25,4.6],look:[1.6,1.1,-3.4],fov:42,roll:-3}],
 truck:[{f:937,pos:[-4.8,2.0,8.8],look:[0.4,1.3,-1.3],fov:45,roll:2},{f:1025,pos:[5.8,1.9,9.0],look:[3.2,1.3,-1.5],fov:44,roll:2}],
 speed:[{f:1026,pos:[-3.6,0.95,4.6],look:[0.2,1.0,-1.4],fov:42,roll:-4},{f:1099,pos:[3.4,1.05,4.8],look:[0.6,1.05,-1.6],fov:41,roll:-3}],
 bounce:[{f:1100,pos:[-4.6,1.85,8.6],look:[0.5,1.4,-1.3],fov:45,roll:4},{f:1171,pos:[5.6,2.0,8.8],look:[3.1,1.4,-1.5],fov:44,roll:-4}],
 major:[{f:1172,pos:[2.9,1.75,6.2],look:[-0.2,1.3,-1.5],fov:41,roll:3},{f:1273,pos:[2.5,1.65,5.4],look:[-0.3,1.25,-1.6],fov:39,roll:2}],
 month:[{f:1274,pos:[-2.6,1.75,5.2],look:[0.35,1.0,-1.7],fov:42,roll:-2},{f:1352,pos:[-2.0,1.6,4.5],look:[0.3,0.95,-1.75],fov:40,roll:-2}],
 withdrew:[{f:1353,pos:[3.4,2.1,7.4],look:[-1.2,1.2,-3.6],fov:44,roll:2},{f:1390,pos:[3.0,2.0,7.0],look:[-1.8,1.2,-4.4],fov:43,roll:2}],
 stayed:[{f:1391,pos:[2.9,1.6,5.6],look:[-0.4,1.15,-2.0],fov:41,roll:-2},{f:1432,pos:[2.4,1.5,4.9],look:[-0.5,1.1,-2.1],fov:39,roll:-2}],
 fences:[{f:1433,pos:[-4.6,2.5,7.4],look:[0.8,1.0,-3.8],fov:45,roll:2},{f:1505,pos:[4.4,2.2,7.2],look:[0.2,1.0,-4.0],fov:43,roll:2}],
 never:[{f:1506,pos:[5.6,3.6,10.2],look:[-1.3,1.15,-6.5],fov:45,roll:1},{f:1587,pos:[4.4,2.9,9.0],look:[-1.1,1.1,-5.2],fov:43,roll:1}],
 twist:[{f:1588,pos:[0.85,1.78,5.4],look:[0.0,1.45,-0.55],fov:38,roll:2},{f:1631,pos:[0.65,1.72,4.5],look:[0.0,1.45,-0.55],fov:35,roll:4}],
};
const KICKS=[{f:118,a:.04},{f:845,a:.05},{f:900,a:.03},{f:1130,a:.04},{f:1600,a:.035}];
export const camAt=(f)=>{const S=shotAt(f);const c=camFromKeys(CAMS[S.id],f,{kicks:KICKS});
  c.flash=(f>=138&&f<144)?(1-(f-138)/6)*0.7:(f>=1433&&f<1439)?(1-(f-1433)/6)*0.7:0;
  c.shadowAt=CAMS[S.id][0].look; return c;};
export const dofAt=(f)=>{const S=shotAt(f),C=camAt(f);
  const hero={hook:[-0.2,1.3,-0.6],won:[0.1,1.45,-0.4],damage:[-0.7,1,-2.3],farmers:[-0.4,1.35,-1.6],arrive:[0.6,1.1,-1.1],dam:[0.15,1.05,-1.2],speed:[0.2,1,-1.5],major:[-0.3,1.3,-1.4],twist:[0.05,1.48,-0.5]}[S.id];
  if(hero){const d=Math.hypot(C.pos[0]-hero[0],C.pos[1]-hero[1],C.pos[2]-hero[2]);return{focus:d,cinf:S.id==='twist'||S.id==='won'?13:9};}
  return{focus:14,cinf:2.5};};

// ---------- emu flock choreography ----------
const R0=rng(77); const SEED=Array.from({length:30},()=>({u:R0(),v:R0(),w:R0(),s:0.88+R0()*0.24,ph:R0()*6.28}));
const E=(x,z,ry,o={})=>({x,z,ry,run:o.run??-1,head:o.head??0,s:o.s??1,hero:!!o.hero,ph:o.ph??0,blink:o.blink??0});
function flock(f,S,n,fn){const t=TT(f,S);return SEED.slice(0,n).map((sd,i)=>fn(sd,i,t));}
export const worldAt=(f)=>{
  const S=shotAt(f),t=TT(f,S);let emus=[],truck={vis:false,x:0,z:-1,ry:0,bounce:0},guns=[],rabbits=[];
  let fenceBroken=0,fenceNew=0,shells=0,crates=0,muzzle=0;
  const G=(x,y,z,ry,o={})=>({vis:true,x,y,z,ry,pitch:o.pitch??0,jam:!!o.jam,muzzle:o.muzzle??0,tilt:o.tilt??0});
  switch(S.id){
    case 'hook': emus=[E(1.45,-1.15,-1.0,{hero:1,s:1.02,ph:f*0.05}),E(-2.6,-3.4,-0.5,{head:.4}),E(2.9,-4.2,-0.9,{}),E(-4.2,-5.5,-0.3,{head:.7}),E(4.4,-6,-0.7,{})];
      guns=[G(-0.28,0.62,-0.45,1.3)]; break;
    case 'won': emus=[E(0.15,-0.5,-0.28,{hero:1,s:1.1,blink:blinkAt(f,5)}),E(-2.2,-3.6,-0.6,{}),E(2.6,-4.4,-0.9,{head:.5})];
      guns=[G(-1.7,0.62,-2.6,0.9)]; break;
    case 'march': emus=flock(f,S,26,(sd,i,tt)=>{const zz=lerp(-27+sd.v*8,-4.5+sd.v*5.5,M.smooth(tt));const xx=(sd.u-0.5)*22+Math.sin(f*0.04+sd.ph)*0.3;
      return E(xx,zz,(sd.w-0.5)*0.35,{run:f*0.32+sd.ph,s:sd.s,hero:i<3});}); fenceBroken=t*0.4; break;
    case 'damage': fenceBroken=0.35+t*0.65;
      emus=[E(-0.4,-2.2,-0.85,{hero:1,s:1.05,head:0.42+0.22*Math.sin(f*0.09)}),E(1.5,-3.1,-0.25,{head:.85}),E(-2.9,-3.8,-0.8,{head:.6}),E(3.4,-4.6,-0.5,{head:.9}),E(-4.6,-5.4,-0.6,{})];
      rabbits=[0,1,2,3].map(i=>{const tt=clamp(t*1.25-i*0.09);return{x:lerp(-4.5+i*0.9,-1.2+i*1.15,M.smooth(tt)),z:lerp(-4.6,-1.1+i*0.35,M.smooth(tt)),hop:Math.abs(Math.sin(f*0.42+i*1.7)),ry:2.6};}); break;
    case 'farmers': emus=[E(3.6,-5.2,-0.6,{head:.8}),E(5.2,-6.4,-0.3,{head:.5}),E(-4.8,-6,-0.8,{})]; fenceBroken=1; break;
    case 'arrive': crates=1; guns=[G(1.05,0.62,-0.95,0.55),G(-0.15,0.62,-1.7,0.35)];
      emus=[E(4.8,-6.8,-0.6,{head:.6}),E(-5.4,-7.4,-0.8,{})]; break;
    case 'scatter': fenceBroken=1; muzzle=(f%9<2)?1:0; guns=[G(-3.4,0.62,-0.8,3.0,{muzzle})];
      emus=flock(f,S,24,(sd,i,tt)=>{const grp=i%4,ang=[-0.9,-0.35,0.4,0.95][grp];
        const d=M.easeOut(tt)*(9+sd.v*9);const x0=(sd.u-0.5)*6.4,z0=-4.9-sd.v*3.0;
        return E(x0+Math.sin(ang)*d,z0-Math.cos(ang)*d*0.75,Math.PI-ang,{run:f*0.55+sd.ph,s:sd.s,hero:i<2});}); break;
    case 'dam': {const jam=f>838; guns=[G(0.32,0.66,-1.1,2.85,{jam,muzzle:(!jam&&f%7<2)?1:0,tilt:jam?0.12:0})];
      emus=[E(2.6,-4.3,-0.7,{head:.7}),E(4.2,-5.4,-0.4,{head:.85}),E(1.4,-6.0,-0.9,{head:.55}),E(5.6,-6.8,-0.6,{})]; break;}
    case 'escape': emus=flock(f,S,18,(sd,i,tt)=>{const x=lerp(-13-sd.u*6,13+sd.u*4,clamp(tt*1.25-sd.v*0.22));
      return E(x,-1.8-sd.v*5.2,Math.PI/2+0.12,{run:f*0.6+sd.ph,s:sd.s*(i<3?1.15:1),hero:i<3});});
      guns=[G(-3.6,0.62,-5.4,1.2)]; break;
    case 'truck': case 'bounce': {const bx=lerp(-6.5,5.5,M.smooth(t));const rough=S.id==='bounce';
      truck={vis:true,x:bx,z:-0.9,ry:Math.PI/2,bounce:rough?Math.abs(Math.sin(f*0.55))*0.22:Math.abs(Math.sin(f*0.4))*0.05,tilt:rough?Math.sin(f*0.5)*0.09:Math.sin(f*0.35)*0.02};
      guns=[G(bx-0.55,1.62+truck.bounce,-0.9,Math.PI/2,{tilt:rough?Math.sin(f*0.62)*0.22:0,muzzle:(f%11<2)?1:0})];
      emus=flock(f,S,9,(sd,i,tt)=>E(bx+3.3+i*0.95+sd.u*1.2,-2.0-sd.v*2.6,Math.PI/2+0.15,{run:f*0.62+sd.ph,s:sd.s,hero:i<2})); break;}
    case 'speed': emus=[E(0.1,-1.5,Math.PI/2,{hero:1,s:1.16,run:f*0.66}),E(-2.4,-3.3,Math.PI/2,{run:f*0.66+2}),E(2.9,-3.9,Math.PI/2,{run:f*0.66+4}),E(-4.8,-5,Math.PI/2,{run:f*0.66+1})]; break;
    case 'major': emus=[E(1.05,-1.85,-0.55,{hero:1,s:1.1,ph:f*0.04}),E(-3.4,-4.6,-0.7,{head:.7}),E(4.2,-5.4,-0.4,{})];
      guns=[G(-1.9,0.62,-2.2,2.6)]; break;
    case 'month': shells=t; crates=1; guns=[G(1.7,0.62,-1.6,0.7)];
      emus=[E(4.6,-6.2,-0.6,{head:.8}),E(-5,-6.8,-0.8,{head:.5})]; break;
    case 'withdrew': {const bx=lerp(2.5,-11,M.smooth(t));truck={vis:true,x:bx,z:-2.6,ry:-Math.PI/2,bounce:Math.abs(Math.sin(f*0.4))*0.05};
      guns=[G(bx+0.55,1.62,-2.6,-Math.PI/2)];
      emus=[E(1.8,-3.4,-0.85,{hero:1}),E(3.4,-4.4,-0.6,{head:.5}),E(-0.4,-4.8,-1.0,{})]; break;}
    case 'stayed': emus=[E(-0.5,-2.1,-0.35,{hero:1,s:1.1,head:.25}),E(1.4,-3.2,-0.7,{head:.8}),E(-2.6,-3.8,-0.25,{head:.6}),E(3.2,-4.6,-0.55,{})]; break;
    case 'fences': fenceNew=t; fenceBroken=0;
      emus=[E(2.2,-6.4,-0.45,{head:.6}),E(4.0,-7.3,-0.7,{}),E(-1.8,-7.0,-0.3,{head:.85}),E(6.0,-8.2,-0.55,{})]; break;
    case 'never': fenceNew=1;
      emus=[E(1.6,-3.2,-0.5,{hero:1,s:1.05}),E(-2.8,-5.2,-0.7,{head:.7}),E(4.4,-6.0,-0.4,{head:.5}),E(-5.2,-7,-0.6,{})];
      guns=[G(-1.5,0.62,-2.4,2.7)]; break;
    case 'twist': fenceNew=1; emus=[E(0.05,-0.55,0.55,{hero:1,s:1.14,blink:blinkAt(f,9),ph:f*0.03}),E(-2.7,-4.2,-0.6,{head:.7}),E(3.0,-4.8,-0.45,{})]; break;
  }
  return {emus,truck,guns,rabbits,fenceBroken,fenceNew,shells,crates,wind:f*0.045};
};

// ---------- actors ----------
const R=(T,who,o,pos,extra={})=>({key:who+JSON.stringify(o),draw:(p)=>T.romanFront(p,who,o),x:pos[0],y:pos[1],z:pos[2],ground:0,...extra});
export const actorsAt=(f,T)=>{
  const S=shotAt(f),t=TT(f,S),out=[];
  const man=(who,seed,o,pos,extra)=>out.push(R(T,who,{seed,blink:blinkAt(f,seed),...idle(f,seed),...o},pos,extra));
  switch(S.id){
    case 'hook': man('soldier',3,{expr:'stern',L:'reach',R:'reach',lift:0.25,look:0.5},[-0.95,0,-0.75]); break;
    case 'won': man('soldier',3,{expr:'shock',L:'cheek',R:'cheek',look:-0.3},[-1.85,0,-2.9]); break;
    case 'damage': man('farmer',7,{expr:'shock',L:'cheek',R:'point',look:0.6},[1.25,0,-1.7]); break;
    case 'farmers': man('farmer',7,{expr:'stern',L:'point',R:'hang',look:-0.5},[-1.15,0,-1.8]);
      man('farmerB',8,{expr:'nervous',L:'hang',R:'up',look:0.2,bob:Math.abs(Math.sin(f*0.3))*0.02},[0.55,0,-2.05]); break;
    case 'arrive': man('soldier',3,{expr:'stern',L:'hip',R:'hang',look:0.3},[-1.5,0,-1.15]);
      man('soldierB',4,{expr:'grin',L:'hang',R:'thumb',look:-0.2},[0.35,0,-2.35]);
      man('major',5,{expr:'stern',L:'cross',R:'cross',look:0},[2.75,0,-2.35]); break;
    case 'scatter': man('soldier',3,{expr:'stern',L:'reach',R:'reach',lift:0.25,look:0.4},[-4.05,0,-0.95]); break;
    case 'dam': man('soldier',3,{expr:f>838?'shock':'stern',L:'reach',R:f>838?'temple':'reach',lift:0.3,look:0.4,swirl:q((f*0.35)%6.28,1)},[-0.3,0,-1.3]); break;
    case 'escape': man('soldier',3,{expr:'shock',L:'cheek',R:'cheek'},[-4.3,0,-5.6]); man('soldierB',4,{expr:'shock',L:'up',R:'up'},[-3.1,0,-6.0]); break;
    case 'truck': case 'bounce': {const W=worldAt(f);const rough=S.id==='bounce';
      man('soldierB',4,{expr:rough?'shock':'stern',L:'reach',R:'reach',lift:0.55,look:0.7,tilt:rough?q(Math.sin(f*0.55)*7,1):0,bob:W.truck.bounce*0.55},[W.truck.x-0.95,W.truck.bounce+0.62,-0.9],{blob:false});
      man('soldier',3,{expr:'grin',L:'hang',R:'hang',look:0.5,bob:W.truck.bounce*0.4},[W.truck.x+0.75,W.truck.bounce+0.35,-0.55],{blob:false}); break;}
    case 'major': man('major',5,{expr:'stern',L:'hip',R:'point',look:0.6},[-1.15,0,-1.6]);
      man('soldier',3,{expr:'nervous',L:'hang',R:'hang',look:0.5},[-2.35,0,-2.3]); break;
    case 'month': man('soldier',3,{expr:'snore',blink:1,L:'hang',R:'hang',tilt:3},[-1.3,0,-1.9]);
      man('soldierB',4,{expr:'squint',L:'belly',R:'belly',look:0.3},[0.15,0,-2.2]);
      man('major',5,{expr:'stubborn',L:'cross',R:'cross'},[2.6,0,-2.0]); break;
    case 'withdrew': {const W=worldAt(f);
      man('soldier',3,{expr:'squint',L:'hang',R:'hang',bob:W.truck.bounce*0.4},[W.truck.x-0.75,W.truck.bounce+0.35,-2.25],{blob:false}); break;}
    case 'fences': man('farmer',7,{expr:'grin',L:'lift',R:'lift',lift:0.4+0.35*Math.sin(f*0.5),bob:Math.abs(Math.sin(f*0.5))*0.015},[-0.95,0,-3.15]);
      man('farmerB',8,{expr:'smile',L:'reach',R:'reach',lift:0.2},[0.95,0,-3.4]); break;
    case 'never': man('soldier',3,{expr:'squint',L:'hip',R:'hang',look:0.5},[-2.15,0,-2.7]);
      man('farmer',7,{expr:'smile',L:'hang',R:'wave',wv:q(Math.sin(f*0.4),1)},[-3.5,0,-3.4]); break;
  }
  return out;
};
export const fxAt=(f,T)=>{
  const S=shotAt(f),out=[];
  const dust=(x,y,z,s,k)=>out.push({key:'dust'+q(k,2),draw:(p)=>T.fxDust(p,k,'#e8d2a0'),x,y,z,s,blob:false,shadow:false,order:5});
  if(['march','escape','truck','speed'].includes(S.id))
    for(let i=0;i<5;i++){const k=q(((f*0.03)+i*0.21)%1,2);dust(-5+i*2.6+Math.sin(i*7)*1.2,0.28,-3.6-i*0.9,0.45+i*0.12,k);}
  if(S.id==='dam'&&f>838&&f<872){const k=q((f-838)/34,2);
    out.push({key:'creak'+k,draw:(p)=>{p.g.translate(150,400);T.fxCreak(p,k);},x:0.35,y:1.35,z:-1.0,s:0.5,blob:false,shadow:false,order:6});}
  return out;
};
