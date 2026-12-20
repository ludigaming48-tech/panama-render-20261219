import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt, subtitleAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const rngL = P.rng;
// local painted textures
const mkCv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;};
const wheatCv=mkCv(256,256,(g)=>{g.clearRect(0,0,256,256);const r=rngL(5);
  for(let i=0;i<32;i++){const x=8+r()*240,h=120+r()*125,lean=(r()-0.5)*36,hue=38+r()*10;
    g.strokeStyle=`hsl(${hue},48%,${30+r()*14}%)`;g.lineWidth=2.6;g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x+lean*0.3,256-h*0.6,x+lean,256-h);g.stroke();
    for(let k=0;k<7;k++){const yy=256-h+k*7,xx=x+lean*(1-k*0.06);g.fillStyle=`hsl(${hue+4},54%,${40+r()*14}%)`;
      g.beginPath();g.ellipse(xx-6,yy,4.5,9,-0.6,0,7);g.fill();g.beginPath();g.ellipse(xx+6,yy,4.5,9,0.6,0,7);g.fill();}
    g.strokeStyle=`hsla(${hue},70%,60%,.8)`;g.lineWidth=1.4;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x+lean,256-h);g.lineTo(x+lean+(k-1.5)*9,256-h-34-r()*16);g.stroke();}}});
const featherCv=mkCv(512,512,(g)=>{g.fillStyle='#8a7358';g.fillRect(0,0,512,512);const r=rngL(9);
  for(let i=0;i<2600;i++){const x=r()*512,y=r()*512,l=16+r()*30,a=1.25+(r()-0.5)*0.7;
    g.strokeStyle=`hsla(${28+r()*14},${24+r()*20}%,${26+r()*34}%,.85)`;g.lineWidth=2.4+r()*2.4;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
  for(let i=0;i<500;i++){const x=r()*512,y=r()*512;g.strokeStyle=`hsla(42,34%,${52+r()*20}%,.7)`;g.lineWidth=1.8;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y+18+r()*16);g.stroke();}});
const crackedCv=mkCv(512,512,(g)=>{g.fillStyle='#b28a58';g.fillRect(0,0,512,512);const r=rngL(13);
  for(let i=0;i<900;i++){g.fillStyle=`hsla(${30+r()*14},${38+r()*26}%,${30+r()*30}%,.55)`;
    g.beginPath();g.ellipse(r()*512,r()*512,3+r()*22,2+r()*12,r()*3,0,7);g.fill();}
  g.strokeStyle='rgba(70,44,22,.75)';for(let i=0;i<46;i++){g.lineWidth=1.5+r()*2.5;let x=r()*512,y=r()*512;g.beginPath();g.moveTo(x,y);
    for(let k=0;k<6;k++){x+=(r()-0.5)*90;y+=(r()-0.5)*90;g.lineTo(x,y);}g.stroke();}
  for(let i=0;i<700;i++){g.fillStyle=`hsla(40,45%,${55+r()*25}%,.8)`;g.fillRect(r()*512,r()*512,2.5,2.5);}});
const roadCv=mkCv(512,512,(g)=>{g.fillStyle='#9a7044';g.fillRect(0,0,512,512);const r=rngL(17);
  for(let i=0;i<1200;i++){g.fillStyle=`hsla(${28+r()*16},40%,${28+r()*34}%,.5)`;g.beginPath();g.ellipse(r()*512,r()*512,2+r()*16,2+r()*8,r()*3,0,7);g.fill();}
  for(const xx of [120,392]){g.fillStyle='rgba(84,56,30,.5)';g.fillRect(xx-38,0,76,512);
    
    g.fillStyle='rgba(190,150,100,.5)';g.fillRect(xx-44,0,8,512);g.fillRect(xx+36,0,8,512);}});
const corrCv=mkCv(256,256,(g)=>{const r=rngL(21);for(let x=0;x<256;x+=32){const gr=g.createLinearGradient(x,0,x+32,0);
    gr.addColorStop(0,'#7d8894');gr.addColorStop(0.35,'#c3ccd4');gr.addColorStop(0.6,'#98a4ae');gr.addColorStop(1,'#6d7884');
    g.fillStyle=gr;g.fillRect(x,0,32,256);}
  for(let i=0;i<160;i++){g.fillStyle=`hsla(24,55%,${30+r()*22}%,${0.25+r()*0.5})`;g.beginPath();g.ellipse(r()*256,r()*256,2+r()*9,4+r()*22,0,0,7);g.fill();}
  g.fillStyle='rgba(40,36,32,.8)';for(let x=16;x<256;x+=32)for(let y=24;y<256;y+=64){g.beginPath();g.arc(x,y,3,0,7);g.fill();}});
const tarpCv=mkCv(256,256,(g)=>{g.fillStyle='#7a7a52';g.fillRect(0,0,256,256);const r=rngL(25);
  for(let i=0;i<500;i++){g.fillStyle=`hsla(${52+r()*20},${18+r()*20}%,${28+r()*26}%,.5)`;g.fillRect(r()*256,r()*256,3+r()*20,2+r()*8);}
  g.strokeStyle='rgba(50,50,32,.8)';g.lineWidth=3;for(let x=0;x<=256;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,256);g.stroke();}});
const signCv=mkCv(512,160,(g)=>{g.fillStyle='#e8dcc0';g.fillRect(0,0,512,160);const r=rngL(29);
  for(let i=0;i<200;i++){g.fillStyle=`hsla(36,40%,${55+r()*30}%,.5)`;g.fillRect(r()*512,r()*160,4+r()*22,3);}
  g.strokeStyle='#4a3820';g.lineWidth=10;g.strokeRect(6,6,500,148);
  g.fillStyle='#3d2c16';g.font='900 62px Georgia,serif';g.textAlign='center';g.fillText('CAMPION',256,74);
  g.font='700 34px Georgia,serif';g.fillText('WHEAT FARM · 1932',256,126);});
const crateCv=mkCv(256,256,(g)=>{g.fillStyle='#8a683e';g.fillRect(0,0,256,256);const r=rngL(33);
  for(let y=0;y<256;y+=52){g.fillStyle=`hsl(32,42%,${34+r()*12}%)`;g.fillRect(0,y,256,50);
    for(let k=0;k<12;k++){g.strokeStyle='rgba(70,44,20,.55)';g.lineWidth=1.6;g.beginPath();const yy=y+4+r()*44;g.moveTo(0,yy);g.bezierCurveTo(80,yy+r()*5-2,170,yy+r()*5-2,256,yy);g.stroke();}}
  g.strokeStyle='#4a3016';g.lineWidth=16;g.strokeRect(8,8,240,240);
  g.fillStyle='#33240f';g.font='900 40px Arial';g.textAlign='center';g.fillText('.303',128,112);g.font='900 30px Arial';g.fillText('AMMUNITION',128,158);});
const WM={
 ground:texM(crackedCv,26,26), road:texM(roadCv,1,14), feather:texM(featherCv,2,1), featherD:texM(featherCv,1,1,'#b8a894'),
 corr:texM(corrCv,3,2), tarp:texM(tarpCv,2,1), crate:texM(crateCv,1,1),
 wheat:new THREE.MeshBasicMaterial({map:P.tex(wheatCv),alphaTest:0.45,side:THREE.DoubleSide,color:'#cdb284',fog:true}),
 sign:new THREE.MeshToonMaterial({gradientMap:grad,map:P.tex(signCv)}),
};
WM.sign.map.wrapS=WM.sign.map.wrapT=THREE.ClampToEdgeWrapping;
const solid=(c)=>toon({color:c});
const MAT={trunk:solid('#7a6a58'),gumLeaf:solid('#7d8f4c'),gumLeaf2:solid('#8fa356'),hill:texM(crackedCv,7,3,'#c8a878'),hillFar:texM(crackedCv,7,3,'#d8bc8c'),
 iron:solid('#565d64'),ironL:solid('#828b94'),brass:solid('#c9a84a'),woodDark:solid('#5d4026'),woodMid:solid('#7d5a34'),
 truckBody:solid('#4e5a42'),truckDark:solid('#39422f'),tire:solid('#26221f'),hub:solid('#8a7a52'),glass:solid('#2c3e4a'),
 cream:solid('#e6d7b4'),redBrown:solid('#8a4a34'),water:solid('#4d86a0'),emuLeg:solid('#8a7a68'),beak:solid('#4a4038'),
 eyeW:solid('#ffffff'),eyeB:solid('#17120e'),rabbit:solid('#a89880'),rabbitD:solid('#7d6f5c'),shell:solid('#c9a84a')};

// ground + road + wheat stubble patches
const ground=add(new THREE.PlaneGeometry(340,340),WM.ground,0,0,-30,world,{cast:false});ground.rotation.x=-Math.PI/2;
const road=add(new THREE.PlaneGeometry(4.4,90),WM.road,0,0.02,0,world,{cast:false});road.rotation.x=-Math.PI/2;road.rotation.z=Math.PI/2;
// wheat tufts: instanced crossed planes, dense layers
{
  const p1=new THREE.PlaneGeometry(1.15,1.05);p1.translate(0,0.5,0);
  const p2=p1.clone();p2.rotateY(Math.PI/2);
  const p3=p1.clone();p3.rotateY(Math.PI/4);
  const geos=[p1,p2,p3];
  // merge manually via groups of instanced meshes (3 draws)
  const r=rngL(41),spots=[];
  for(let i=0;i<760;i++){const x=(r()-0.5)*95,z=-44+r()*52;
    if(Math.abs(z+0.9)<2.6&&Math.abs(x)<26)continue;          // road clear
    if(Math.hypot(x-8.5,z+10)<5.2)continue;                    // dam clear
    if(Math.abs(x+10)<5&&Math.abs(z+17)<4.5)continue;         // farmhouse
    spots.push([x,z,0.75+r()*0.75,r()*3.14]);}
  for(let i=0;i<130;i++){const x=(r()<0.5?-1:1)*(4.2+r()*20),z=4.2+r()*5.5;spots.push([x,z,0.7+r()*0.55,r()*3.14]);}
  for(let i=0;i<240;i++){const x=(r()-0.5)*30,z=-4.2+r()*6.4;if(Math.abs(z+0.9)<2.2)continue;spots.push([x,z,0.65+r()*0.6,r()*3.14]);}
  const dummy=new THREE.Object3D();
  for(const g of geos){const im=new THREE.InstancedMesh(g,WM.wheat,spots.length);
    spots.forEach(([x,z,s,ry],i)=>{dummy.position.set(x,0,z);dummy.rotation.set(0,ry,0);dummy.scale.setScalar(s);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);});
    im.castShadow=false;im.receiveShadow=false;im.userData.ndSkip=true;world.add(im);}
}
// hills + gum trees
{const r=rngL(51);
 for(let i=0;i<12;i++){const a=-0.4+i*0.24+(r()-0.5)*0.1,d=95+r()*70;
   const h=add(new THREE.SphereGeometry(26+r()*26,18,10),i%2?MAT.hill:MAT.hillFar,Math.sin(a)*d,-9-r()*5,-Math.cos(a)*d-14,world,{cast:false});h.scale.y=0.42+r()*0.22;}
}
const gumTree=(x,z,s=1)=>{const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);world.add(g);const r=rngL((x*13+z*7)|0);
  const tr=add(new THREE.CylinderGeometry(0.16,0.34,4.6,8),MAT.trunk,0,2.3,0,g);tr.rotation.z=(r()-0.5)*0.16;
  for(let i=0;i<3;i++){const b=add(new THREE.CylinderGeometry(0.07,0.13,2.6,7),MAT.trunk,(r()-0.5)*1.6,4.6+r()*0.8,(r()-0.5)*1.6,g);
    b.rotation.set((r()-0.5)*1.1,0,(r()-0.5)*1.3);}
  for(let i=0;i<10;i++){const c=add(new THREE.SphereGeometry(0.75+r()*0.85,9,7),i%2?MAT.gumLeaf:MAT.gumLeaf2,(r()-0.5)*4.0,5.2+r()*2.0,(r()-0.5)*4.0,g);c.scale.y=0.55;}
  return g;};
[[-15,-9,1.15],[14.5,-7,1.0],[-19,-20,1.3],[19,-17,1.2],[-8,-27,1.25],[9,-28,1.1],[-26,-12,1.35],[26,-24,1.3],[-13,4.5,0.95],[15,5,1.05]].forEach(([x,z,s])=>gumTree(x,z,s));
// farmhouse with corrugated roof, verandah, water tank
{
  const g=new THREE.Group();g.position.set(-10,0,-17);g.rotation.y=0.32;world.add(g);
  add(tbox(7.5,3.4,5.6,2.4),M.plaster,0,1.7,0,g);
  for(const sd of[-1,1]){const rf=add(tbox(8.3,0.14,3.6,1.6),WM.corr,0,4.15,sd*1.42,g);rf.rotation.x=sd*0.52;}
  add(tbox(8.3,0.2,0.5,1.6),WM.corr,0,4.95,0,g);
  const ver=add(tbox(7.9,0.12,1.9,1.6),WM.corr,0,2.95,3.55,g);ver.rotation.x=0.16;
  for(let i=-3;i<=3;i++)add(new THREE.CylinderGeometry(0.06,0.06,2.85,6),MAT.woodDark,i*1.18,1.42,4.35,g);
  add(box(1.05,2.2,0.1),M.door,-0.6,1.1,2.84,g);add(box(0.09,0.09,0.09),MAT.brass,-0.18,1.1,2.92,g);
  for(const x of[-2.5,1.7]){add(box(1.15,1.25,0.1),MAT.glass,x,1.95,2.84,g);add(box(1.3,0.1,0.14),MAT.cream,x,2.62,2.86,g);add(box(0.08,1.25,0.12),MAT.cream,x,1.95,2.87,g);}
  add(tbox(0.7,2.2,0.7,1.2),M.stone,2.9,4.6,-0.8,g);
  const tank=add(new THREE.CylinderGeometry(1.15,1.15,2.1,16),WM.corr,5.1,1.55,1.6,g);
  add(new THREE.ConeGeometry(1.3,0.55,16),WM.corr,5.1,2.88,1.6,g);
  for(const[a,b]of[[-0.8,-0.8],[0.8,-0.8],[-0.8,0.8],[0.8,0.8]])add(new THREE.CylinderGeometry(0.06,0.06,0.6,6),MAT.woodDark,5.1+a,0.3,1.6+b,g);
  // crates, barrels, sacks by the verandah
  add(tbox(0.85,0.85,0.85,0.85),WM.crate,-3.4,0.43,3.6,g);add(tbox(0.8,0.8,0.8,0.8),WM.crate,-3.35,1.26,3.55,g).rotation.y=0.4;
  for(let i=0;i<3;i++){const b=add(new THREE.CylinderGeometry(0.34,0.34,0.95,12),i?MAT.redBrown:MAT.ironL,3.3+i*0.78,0.48,3.7,g);
    add(new THREE.TorusGeometry(0.345,0.025,6,18),MAT.iron,b.position.x,0.75,3.7,g).rotation.x=Math.PI/2;}
  for(let i=0;i<4;i++){const sk=add(new THREE.SphereGeometry(0.42,10,8),WM.tarp,1.9+(i%2)*0.75,0.34+((i/2)|0)*0.55,3.75,g);sk.scale.y=0.78;}
}
// windmill
const windmill=new THREE.Group();windmill.position.set(11.5,0,-19);world.add(windmill);
let windFan;
{for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const leg=add(new THREE.CylinderGeometry(0.06,0.08,8.6,6),MAT.ironL,a*0.75,4.3,b*0.75,windmill);
   leg.rotation.z=-a*0.085;leg.rotation.x=b*0.085;}
 for(let i=0;i<4;i++){const y=1.6+i*1.9,w=1.55-i*0.22;
   add(box(w*2,0.07,0.07),MAT.ironL,0,y,w,windmill);add(box(w*2,0.07,0.07),MAT.ironL,0,y,-w,windmill);
   add(box(0.07,0.07,w*2),MAT.ironL,w,y,0,windmill);add(box(0.07,0.07,w*2),MAT.ironL,-w,y,0,windmill);}
 windFan=new THREE.Group();windFan.position.set(0,8.9,0.55);windmill.add(windFan);
 for(let i=0;i<14;i++){const bl=add(box(0.34,1.55,0.04),WM.corr,0,0.95,0,windFan);const holder=new THREE.Group();holder.rotation.z=i/14*Math.PI*2;windFan.add(holder);holder.add(bl);bl.position.set(0.14,0.95,0);bl.rotation.y=0.5;}
 add(new THREE.SphereGeometry(0.24,10,8),MAT.iron,0,0,0.12,windFan);
 const tail=add(box(0.05,0.95,1.5),WM.corr,0,8.9,-1.5,windmill);
 add(new THREE.CylinderGeometry(0.05,0.05,1.7,6),MAT.ironL,0,8.9,-0.75,windmill).rotation.x=Math.PI/2;
 const trough=add(tbox(2.6,0.5,0.9,1.2),MAT.ironL,0,0.25,2.6,windmill);
 const tw=add(new THREE.PlaneGeometry(2.4,0.7),MAT.water,0,0.48,2.6,windmill,{cast:false});tw.rotation.x=-Math.PI/2;
}
// dam pond with earthen bank + reeds
{
  const bank=add(new THREE.TorusGeometry(4.6,0.85,10,36),texM(crackedCv,8,2),8.5,0.12,-10.5,world);bank.rotation.x=Math.PI/2;bank.scale.set(1.25,1,0.55);
  const pond=add(new THREE.CircleGeometry(4.55,36),MAT.water,8.5,0.3,-10.5,world,{cast:false});pond.rotation.x=-Math.PI/2;pond.scale.set(1.25,1,1);
  const r=rngL(61);
  for(let i=0;i<42;i++){const a=r()*6.28,x=8.5+Math.cos(a)*5.6,z=-10.5+Math.sin(a)*4.5;
    const reed=add(new THREE.ConeGeometry(0.09,1.1+r()*0.8,5),MAT.gumLeaf,x,0.6,z,world);reed.rotation.z=(r()-0.5)*0.3;}
}
// fences: old line (breakable section) + new long fence (builds)
const fenceOld=new THREE.Group();world.add(fenceOld);
const brokenSeg=new THREE.Group();world.add(brokenSeg);
const fenceNewG=new THREE.Group();world.add(fenceNewG);const newPosts=[];
{
  const post=(parent,x,z,tilt=0)=>{const p=add(tbox(0.16,1.35,0.16,0.8),MAT.woodDark,x,0.67,z,parent);p.rotation.z=tilt;return p;};
  for(let x=-20;x<=20;x+=2.5){if(x>-3.5&&x<2.5)continue;post(fenceOld,x,-4.6,(rngL(x*7|0)()-0.5)*0.07);}
  for(const y of[0.55,1.05]){add(tbox(16.5,0.09,0.05,2),MAT.woodMid,-11.8,y,-4.6,fenceOld);add(tbox(17.5,0.09,0.05,2),MAT.woodMid,11.3,y,-4.6,fenceOld);}
  // broken middle segment, pivots down
  brokenSeg.position.set(-3.4,0,-4.6);
  for(let i=0;i<3;i++)post(brokenSeg,0.6+i*2.2,0,(i-1)*0.12);
  for(const y of[0.55,1.05])add(tbox(5.6,0.09,0.05,2),MAT.woodMid,2.8,y,0,brokenSeg);
  // new fence: taller, straight, stretching away diagonal
  for(let i=0;i<17;i++){const x=-11+i*1.9,z=-5.6-i*0.55;
    const p=add(tbox(0.17,1.65,0.17,0.8),MAT.woodMid,x,0.82,z,fenceNewG);newPosts.push(p);}
  for(const y of[0.5,1.0,1.45]){const rail=add(tbox(31.5,0.09,0.05,2),MAT.woodMid,4.2,y,-10.0,fenceNewG);rail.rotation.y=Math.atan2(0.55*16,1.9*16);}
  fenceNewG.visible=false;
}
// signpost, hay bales, scattered rocks/bushes foreground fill
{
  const sp=new THREE.Group();sp.position.set(-4.6,0,2.2);sp.rotation.y=0.5;world.add(sp);
  add(new THREE.CylinderGeometry(0.09,0.11,2.5,8),MAT.woodDark,0,1.25,0,sp);
  const board=add(box(2.15,0.68,0.08),[MAT.woodMid,MAT.woodMid,MAT.woodMid,MAT.woodMid,WM.sign,MAT.woodMid],0,2.05,0,sp);
  const r=rngL(71);
  for(const[x,z]of[[-7.5,-6.5],[7.8,-3.4],[-12.5,-11],[13,-13.5],[5.6,3.6],[-6.2,4.2]]){
    const bale=add(new THREE.CylinderGeometry(0.72,0.72,1.15,14),texM(wheatCv,3,1,'#d8b878'),x,0.72,z,world);
    bale.rotation.z=Math.PI/2;bale.rotation.y=r()*3;}
  for(let i=0;i<70;i++){const x=(r()-0.5)*70,z=-32+r()*42;if(Math.abs(z+0.9)<2.4)continue;
    if(r()<0.55){const b=add(new THREE.SphereGeometry(0.32+r()*0.5,8,6),r()<0.5?MAT.gumLeaf:MAT.gumLeaf2,x,0.24,z,world);b.scale.y=0.62;}
    else{const rk=add(new THREE.DodecahedronGeometry(0.2+r()*0.34),M.stone,x,0.16,z,world);rk.rotation.set(r()*3,r()*3,r()*3);}}
}
// ammo crates stack + shell pile (arrive/month)
const cratesG=new THREE.Group();world.add(cratesG);
{const pos=[[2.9,0.43,-2.5,0.2],[3.85,0.43,-2.3,-0.15],[3.35,1.28,-2.42,0.5],[2.75,0.43,-1.55,0.9],[4.35,0.43,-3.15,0.1]];
 for(const[x,y,z,ry]of pos){const c=add(tbox(0.86,0.86,0.86,0.86),WM.crate,x,y,z,cratesG);c.rotation.y=ry;}
 const open=add(tbox(0.86,0.5,0.86,0.86),WM.crate,1.85,0.25,-1.5,cratesG);open.rotation.y=-0.4;
 for(let i=0;i<9;i++)add(new THREE.CylinderGeometry(0.035,0.035,0.34,6),MAT.brass,1.65+(i%3)*0.18,0.62,-1.68+((i/3)|0)*0.18,cratesG);
 cratesG.visible=false;}
const shellsG=new THREE.Group();world.add(shellsG);
{const r=rngL(83);const geo=new THREE.CylinderGeometry(0.03,0.03,0.3,6);
 const im=new THREE.InstancedMesh(geo,MAT.shell,260);const d=new THREE.Object3D();
 for(let i=0;i<260;i++){const a=r()*6.28,rad=Math.pow(r(),0.6)*1.5;
   d.position.set(0.9+Math.cos(a)*rad,0.05+Math.max(0,(1-rad/1.5))*0.34*r(),-1.15+Math.sin(a)*rad*0.7);
   d.rotation.set(Math.PI/2+(r()-0.5)*0.5,r()*3.14,0);d.updateMatrix();im.setMatrixAt(i,d.matrix);}
 im.castShadow=true;im.userData.ndSkip=true;shellsG.add(im);shellsG.visible=false;}

// ---------- Lewis gun (hero prop, forward +Z) ----------
function buildLewis(){
  const g=new THREE.Group();
  const recv=add(tbox(0.17,0.24,0.72,0.5),MAT.iron,0,0.12,-0.12,g);
  const shroud=add(new THREE.CylinderGeometry(0.085,0.095,0.78,14),MAT.ironL,0,0.16,0.58,g);shroud.rotation.x=Math.PI/2;
  for(let i=0;i<6;i++){const ring=add(new THREE.TorusGeometry(0.092,0.014,6,16),MAT.iron,0,0.16,0.28+i*0.13,g);}
  const barrel=add(new THREE.CylinderGeometry(0.028,0.028,0.3,8),MAT.iron,0,0.16,1.08,g);barrel.rotation.x=Math.PI/2;
  add(box(0.03,0.13,0.03),MAT.iron,0,0.3,0.92,g);                       // front sight
  const pan=add(new THREE.CylinderGeometry(0.27,0.27,0.075,28),MAT.ironL,0,0.33,-0.08,g); // pan magazine
  add(new THREE.CylinderGeometry(0.07,0.07,0.1,12),MAT.iron,0,0.4,-0.08,g);
  for(let i=0;i<12;i++){const a=i/12*6.28;add(box(0.035,0.03,0.09),MAT.brass,Math.cos(a)*0.21,0.375,-0.08+Math.sin(a)*0.21,g).rotation.y=-a;}
  const stock=add(tbox(0.11,0.2,0.52,0.5),MAT.woodDark,0,0.05,-0.68,g);stock.rotation.x=0.14;
  add(box(0.04,0.16,0.05),MAT.iron,0,0.34,-0.44,g);                      // rear sight
  const grip=add(box(0.05,0.2,0.07),MAT.woodDark,0,-0.08,-0.34,g);grip.rotation.x=0.4;
  add(new THREE.TorusGeometry(0.07,0.014,6,14),MAT.iron,0,-0.05,-0.18,g); // trigger guard
  const jamRound=add(new THREE.CylinderGeometry(0.032,0.032,0.3,8),MAT.brass,0.1,0.3,0.12,g);
  jamRound.rotation.set(0.9,0,0.7);jamRound.visible=false;g.userData.jam=jamRound;
  const flash=add(new THREE.ConeGeometry(0.17,0.55,8),new THREE.MeshBasicMaterial({color:'#ffd76a'}),0,0.16,1.45,g,{cast:false});
  flash.rotation.x=Math.PI/2;flash.visible=false;flash.userData.ndSkip=true;g.userData.flash=flash;
  // tripod
  for(let i=0;i<3;i++){const a=i/3*6.28+0.5;const leg=add(new THREE.CylinderGeometry(0.032,0.04,0.95,7),MAT.iron,Math.cos(a)*0.3,-0.42,Math.sin(a)*0.3-0.05,g);
    leg.rotation.set(Math.sin(a)*0.55,0,-Math.cos(a)*0.55);}
  add(new THREE.CylinderGeometry(0.09,0.11,0.22,10),MAT.iron,0,-0.02,-0.05,g);
  return g;
}
const gunObjs=[buildLewis(),buildLewis(),buildLewis()];
gunObjs.forEach(g=>{g.visible=false;world.add(g);});

// ---------- truck (1930s, forward +Z) ----------
const truckG=new THREE.Group();truckG.visible=false;world.add(truckG);
const truckWheels=[];
{
  add(tbox(1.85,0.22,4.9,1.4),MAT.truckDark,0,0.72,0,truckG);                       // chassis bed frame
  add(tbox(1.95,0.16,2.7,1.2),MAT.woodMid,0,0.92,-1.05,truckG);                     // tray floor planks
  for(const sd of[-1,1]){add(tbox(0.09,0.62,2.7,1.2),MAT.truckBody,sd*0.95,1.3,-1.05,truckG);
    for(let i=0;i<4;i++)add(box(0.13,0.72,0.13),MAT.woodDark,sd*0.97,1.32,-2.25+i*0.8,truckG);}
  add(tbox(1.95,0.62,0.09,1.2),MAT.truckBody,0,1.3,-2.4,truckG);
  const cab=add(tbox(1.9,1.35,1.5,1.4),MAT.truckBody,0,1.62,0.95,truckG);
  add(tbox(2.0,0.14,1.65,1.4),MAT.truckDark,0,2.36,0.95,truckG);
  add(box(1.6,0.62,0.08),MAT.glass,0,1.98,1.72,truckG);
  for(const sd of[-1,1]){add(box(0.08,0.58,0.95),MAT.glass,sd*0.97,1.98,0.95,truckG);
    add(box(0.06,0.5,0.06),MAT.iron,sd*1.06,1.75,1.55,truckG);}
  const bonnet=add(tbox(1.55,0.72,1.25,1.2),MAT.truckBody,0,1.28,2.3,truckG);
  add(tbox(1.3,0.85,0.12,1),MAT.iron,0,1.22,2.95,truckG);                           // grille
  for(let i=0;i<6;i++)add(box(0.07,0.78,0.05),MAT.ironL,-0.5+i*0.2,1.22,3.02,truckG);
  for(const sd of[-1,1]){const lamp=add(new THREE.CylinderGeometry(0.17,0.2,0.24,12),MAT.iron,sd*0.82,1.62,2.82,truckG);lamp.rotation.x=Math.PI/2;
    const lens=add(new THREE.CircleGeometry(0.15,12),solid('#ffe9b0'),sd*0.82,1.62,2.95,truckG,{cast:false});
    const guard=add(new THREE.CylinderGeometry(0.62,0.62,0.16,14,1,false,0,Math.PI),MAT.truckDark,sd*0.98,0.62,1.95,truckG);
    guard.rotation.z=Math.PI/2;guard.rotation.y=Math.PI/2;}
  add(tbox(2.0,0.16,0.22,1),MAT.iron,0,0.52,3.1,truckG);                            // bumper
  const spare=add(new THREE.TorusGeometry(0.42,0.15,10,20),MAT.tire,-0.55,1.45,-2.62,truckG);
  add(tbox(0.85,0.85,0.85,0.85),WM.crate,0.45,1.43,-1.9,truckG).rotation.y=0.3;
  const tarpRoll=add(new THREE.CylinderGeometry(0.3,0.3,1.7,12),WM.tarp,-0.35,1.3,-0.35,truckG);tarpRoll.rotation.z=Math.PI/2;
  const wheel=(x,z)=>{const w=new THREE.Group();w.position.set(x,0.58,z);truckG.add(w);
    const tire=add(new THREE.TorusGeometry(0.42,0.17,10,22),MAT.tire,0,0,0,w);tire.rotation.y=Math.PI/2;
    const hub=add(new THREE.CylinderGeometry(0.3,0.3,0.14,14),MAT.hub,0,0,0,w);hub.rotation.z=Math.PI/2;
    for(let i=0;i<6;i++){const sp=add(box(0.06,0.56,0.06),MAT.woodDark,0,0,0,w);sp.rotation.x=i/6*Math.PI;}
    truckWheels.push(w);return w;};
  wheel(-0.98,1.95);wheel(0.98,1.95);wheel(-0.98,-1.75);wheel(0.98,-1.75);
}

// ---------- emu (forward +Z) ----------
function buildEmu(){
  const g=new THREE.Group();const body=new THREE.Group();body.position.y=1.02;g.add(body);
  const torso=add(new THREE.SphereGeometry(0.48,16,12),WM.feather,0,0.06,-0.08,body);
  torso.scale.set(0.82,0.92,1.28);
  const breast=add(new THREE.SphereGeometry(0.36,14,10),WM.feather,0,-0.04,0.38,body);breast.scale.set(0.78,0.92,0.9);
  const tail=add(new THREE.SphereGeometry(0.34,12,10),WM.featherD,0,0.28,-0.68,body);tail.scale.set(0.85,0.9,1.0);
  for(const sd of[-1,1]){const wing=add(new THREE.SphereGeometry(0.33,14,10),WM.featherD,sd*0.37,0.12,-0.2,body);
    wing.scale.set(0.26,0.72,1.2);wing.rotation.x=0.18;}
  const neck=new THREE.Group();neck.position.set(0,0.3,0.58);body.add(neck);
  const neckCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-0.12,-0.06),new THREE.Vector3(0,0.22,0.03),new THREE.Vector3(0,0.55,0.1),new THREE.Vector3(0,0.82,0.19),new THREE.Vector3(0,0.95,0.24)]);
  add(new THREE.TubeGeometry(neckCurve,14,0.07,9),WM.feather,0,0,0,neck);
  add(new THREE.SphereGeometry(0.14,10,8),WM.feather,0,-0.05,-0.03,neck);
  const head=new THREE.Group();head.position.set(0,0.94,0.24);neck.add(head);
  const skull=add(new THREE.SphereGeometry(0.17,16,12),WM.featherD,0,0,0,head);skull.scale.set(0.85,0.98,1.28);
  const crown=add(new THREE.SphereGeometry(0.12,12,8),WM.feather,0,0.09,-0.05,head);crown.scale.set(0.85,0.7,1.15);
  const beak=add(new THREE.ConeGeometry(0.082,0.22,10),MAT.beak,0,-0.04,0.27,head);
  beak.rotation.x=Math.PI/2+0.32;beak.scale.set(0.78,1,0.5);
  const eyes=[];
  for(const sd of[-1,1]){const ew=add(new THREE.SphereGeometry(0.045,10,8),MAT.eyeW,sd*0.105,0.045,0.1,head,{cast:false});
    const eb=add(new THREE.SphereGeometry(0.026,8,8),MAT.eyeB,sd*0.128,0.045,0.125,head,{cast:false});
    const patch=add(new THREE.SphereGeometry(0.04,8,8),solid('#d8c8a4'),sd*0.105,-0.045,0.0,head,{cast:false});patch.scale.set(0.35,0.9,1.1);
    eyes.push(ew,eb);}
  const legs=[];
  for(const sd of[-1,1]){const hip=new THREE.Group();hip.position.set(sd*0.2,-0.32,0.02);body.add(hip);
    const thigh=add(new THREE.SphereGeometry(0.17,10,8),WM.feather,0,-0.14,0,hip);thigh.scale.set(0.75,1.25,0.95);
    const shin=add(new THREE.CylinderGeometry(0.032,0.026,0.72,7),MAT.emuLeg,0,-0.52,0.02,hip);
    const foot=new THREE.Group();foot.position.set(0,-0.88,0.04);hip.add(foot);
    for(const a of[-0.5,0,0.5]){const toe=add(new THREE.CylinderGeometry(0.02,0.012,0.3,6),MAT.emuLeg,Math.sin(a)*0.13,0,Math.cos(a)*0.13,foot);
      toe.rotation.x=Math.PI/2;toe.rotation.y=a;}
    legs.push(hip);}
  g.userData={body,neck,head,legs,eyes};
  return g;
}
const emuObjs=Array.from({length:26},()=>{const e=buildEmu();e.visible=false;world.add(e);return e;});
// rabbits
function buildRabbit(){
  const g=new THREE.Group();
  const b=add(new THREE.SphereGeometry(0.21,12,10),MAT.rabbit,0,0.2,0,g);b.scale.set(0.85,0.85,1.25);
  const h=add(new THREE.SphereGeometry(0.13,12,10),MAT.rabbit,0,0.34,0.24,g);
  for(const sd of[-1,1]){const ear=add(new THREE.SphereGeometry(0.09,8,8),MAT.rabbitD,sd*0.06,0.58,0.16,g);ear.scale.set(0.4,1.7,0.55);ear.rotation.x=-0.35;
    add(new THREE.SphereGeometry(0.028,8,8),MAT.eyeB,sd*0.09,0.38,0.32,g,{cast:false});
    const leg=add(new THREE.SphereGeometry(0.11,8,8),MAT.rabbitD,sd*0.13,0.1,-0.12,g);leg.scale.set(0.6,0.7,1.5);}
  const tail=add(new THREE.SphereGeometry(0.08,8,8),MAT.eyeW,0,0.26,-0.28,g);
  return g;
}
const rabbitObjs=Array.from({length:4},()=>{const r=buildRabbit();r.visible=false;world.add(r);return r;});

// clouds: painted billboards far away (no fog, no ink)
const clouds=[];
{const r=rngL(90);
 for(let i=0;i<12;i++){
   const c=document.createElement('canvas');c.width=600;c.height=400;const pen=new T.Pen(c.getContext('2d'));pen.ol=0;
   pen.g.translate(300,200);pen.g.scale(1.12,0.95);pen.g.translate(-300,-200);T.fxCloud(pen,i+1);
   const m=new THREE.Mesh(new THREE.PlaneGeometry(1,0.667),new THREE.MeshBasicMaterial({map:P.tex(c),transparent:true,fog:false,depthWrite:false}));
   const a=r()*Math.PI*2,d=620+r()*240;m.position.set(Math.cos(a)*d,175+r()*150,Math.sin(a)*d-80);m.scale.setScalar(120+r()*100);
   m.userData.ndSkip=true;m.renderOrder=-1;scene.add(m);clouds.push(m);
 }}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const rtDof = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;


// subtitle overlay (1-2 words, small bold white, black outline)
const subCv = document.createElement('canvas'); subCv.width = W; subCv.height = H;
const subTex = new THREE.CanvasTexture(subCv); subTex.colorSpace = THREE.SRGBColorSpace;
let subKey = '__';
const drawSubtitle = (txt) => {
  if (txt === subKey) return; subKey = txt;
  const g = subCv.getContext('2d'); g.clearRect(0, 0, W, H);
  if (txt) {
    g.font = '900 62px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = '#100c08';
    g.strokeText(txt, W / 2, H - 215); g.fillStyle = '#ffffff'; g.fillText(txt, W / 2, H - 215);
  }
  subTex.needsUpdate = true;
};
const copyU = { src: { value: rtDof.texture }, sub: { value: subTex } };
const copyScene = fs(new THREE.ShaderMaterial({ uniforms: copyU, depthTest: false,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, sub; varying vec2 vUv;
    void main(){ vec3 c = texture2D(src, vUv).rgb; vec4 s = texture2D(sub, vUv);
      c = mix(12.92*c, 1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-0.055, step(0.0031308,c));
      gl_FragColor = vec4(mix(c, s.rgb, s.a), 1.); }` }));

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  windFan.rotation.z = S.wind;
  brokenSeg.rotation.x = S.fenceBroken * 1.18;
  brokenSeg.position.y = -S.fenceBroken * 0.12;
  fenceOld.visible = S.fenceNew < 0.98;
  brokenSeg.visible = fenceOld.visible;
  fenceNewG.visible = S.fenceNew > 0;
  if (fenceNewG.visible) newPosts.forEach((p, i) => {
    const k = Math.max(0.001, Math.min(1, S.fenceNew * 1.25 - i / newPosts.length * 0.25));
    p.scale.y = k; p.position.y = 0.82 * k;
  });
  cratesG.visible = !!S.crates;
  shellsG.visible = S.shells > 0; shellsG.scale.setScalar(0.4 + S.shells * 0.6);
  // emus
  emuObjs.forEach((e, i) => {
    const d = S.emus[i]; e.visible = !!d; if (!d) return;
    const u = e.userData, running = d.run >= 0;
    const bob = running ? Math.abs(Math.sin(d.run)) * 0.09 : Math.sin(f * 0.06 + d.ph) * 0.015;
    e.position.set(d.x, bob, d.z); e.rotation.y = d.ry; e.scale.setScalar(d.s);
    u.body.rotation.x = running ? 0.1 + Math.sin(d.run * 2) * 0.035 : Math.sin(f * 0.05 + d.ph) * 0.02;
    u.neck.rotation.x = d.head * 0.78 + (running ? Math.sin(d.run * 2 + 1) * 0.07 : Math.sin(f * 0.07 + d.ph) * 0.05);
    u.head.rotation.x = -d.head * 0.55 + Math.sin(f * 0.09 + d.ph * 2) * 0.06;
    u.head.rotation.y = Math.sin(f * 0.045 + d.ph * 3) * 0.22;
    u.legs.forEach((leg, li) => {
      leg.rotation.x = running ? Math.sin(d.run + li * Math.PI) * 0.78 : (li ? 0.06 : -0.06) + Math.sin(f * 0.05 + d.ph) * 0.03;
    });
    const bl = d.blink ? 0.15 : 1; u.eyes.forEach(ey => ey.scale.y = bl);
  });
  // guns
  gunObjs.forEach((g, i) => {
    const d = S.guns[i]; g.visible = !!d; if (!d) return;
    g.position.set(d.x, d.y, d.z); g.rotation.set(d.pitch || 0, d.ry, d.tilt || 0);
    g.userData.jam.visible = !!d.jam;
    g.userData.flash.visible = !!d.muzzle;
    if (d.muzzle) g.userData.flash.scale.setScalar(0.85 + (f % 3) * 0.22);
  });
  // truck
  truckG.visible = S.truck.vis;
  if (S.truck.vis) {
    truckG.position.set(S.truck.x, S.truck.bounce, S.truck.z);
    truckG.rotation.set(Math.sin(f * 0.5) * (S.truck.bounce * 0.35), S.truck.ry, S.truck.tilt || 0);
    truckWheels.forEach(w => w.rotation.x = f * 0.34);
  }
  // rabbits
  rabbitObjs.forEach((r, i) => {
    const d = S.rabbits[i]; r.visible = !!d; if (!d) return;
    r.position.set(d.x, d.hop * 0.34, d.z); r.rotation.y = d.ry;
    r.rotation.x = -d.hop * 0.25;
  });
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}


const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(rtDof); renderer.render(dofScene, fsCam);
  drawSubtitle(subtitleAt(f));
  renderer.setRenderTarget(null); renderer.render(copyScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
