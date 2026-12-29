// Original silent blocking study. The board controls lyric timing and spelling.
import * as T from './vendor/three.module.min.js';
import {ease, rail, inscription, measure} from './director.mjs';

const cameraAt = rail([
  [0,-1.5,3.1,16,-.32,2.24,0,46,-.028],
  [1.88,-.91,2.4,15.15,-.19,2.25,0,46,-.008],
  [2.48,1.22,4.1,14.43,.14,1.9,0,48,.035],
  [4.18,1.7,3,13,.16,2,0,47,.022],
  [4.96,-.91,1.72,10.6,0,2,0,44,-.018],
  [7.1,-.38,1.85,9,0,2.1,0,45,-.006]
]);

const cube = new T.BoxGeometry();
function part(parent, x,y,z, w,h,d, color) {
  const node = new T.Mesh(cube,new T.MeshLambertMaterial({color}));
  node.position.set(x,y,z);
  node.scale.set(w,h,d);
  parent.add(node);
  return node;
}
function joint(parent,x,y,z) {
  const pivot = new T.Group();
  pivot.position.set(x,y,z);
  parent.add(pivot);
  return pivot;
}

function actor(scene, side) {
  const root = joint(scene,0,0,0);
  const coat = side < 0 ? 0x109b9a : 0xe84a56;
  const trousers = side < 0 ? 0x273050 : 0xf5ad38;
  const skin=0xe59864, hair=0x311c30;
  const head = joint(root,0,1.69,0);
  part(root,0,1.01,0,.64,.72,.41,coat);
  part(root,0,.72,0,.68,.09,.44,0xffdd81);
  part(root,0,1.29,.22,.21,.17,.04,0xffda80);
  part(head,0,0,0,.79,.72,.72,skin);
  part(head,0,.35,0,.88,.21,.8,hair);
  part(head,0,.06,-.31,.86,.59,.21,hair);
  if(side>0) {
    part(head,0,-.27,-.4,.68,.88,.17,hair);
    part(head,-.46,.18,.24,.16,.16,.13,0xffd954);
  }
  const legs=[],arms=[];
  for (const sign of [-1,1]) {
    part(head,sign*.18,.022,.369,.076,.125,.05,0x261b2b);
    part(head,sign*.395,.134,0,.075,.36,.69,hair);
    const leg = joint(root,sign*.158,.68,0);
    part(leg,0,-.28,0,.27,.56,.32,trousers);
    part(leg,0,-.61,.025,.28,.14,.4,0x4f2831);
    legs.push(leg);
    const arm = joint(root,sign*.45,1.24,0);
    part(arm,0,-.18,0,.23,.51,.29,coat);
    part(arm,0,-.48,0,.211,.195,.245,skin);
    arms.push(arm);
  }
  part(head,0,-.151,.369,.137,.036,.03,0x962735);
  return t=>{
    const cross = ease(2.72,5.56,t);
    const reach = ease(.35,1.35,t)*(1-ease(2.25,2.83,t)) + ease(4.75,5.62,t);
    root.position.x = side*(1.99-1.35*cross);
    root.rotation.y = -side*(1.24-.41*ease(5.52,6.71,t));
    const swing = .41*Math.sin(cross*4*Math.PI);
    for (let i=0;i<2;i++) {
      legs[i].rotation.x = i===0 ? swing : -swing;
      arms[i].rotation.x = -reach*(i===(side<0?0:1)?1.42:.43)-legs[i].rotation.x*.67;
    }
    head.rotation.x = .22*Math.sin(Math.PI*ease(1.18,3.9,t));
    head.rotation.z = side*.085*ease(5.2,6.2,t);
  };
}

function landscape(scene) {
  const blocks=[];
  const add=(x,y,z,w,h,d,hex)=>blocks.push({x,y,z,w,h,d,hex});
  const random = n=>.5+.5*Math.sin(n*734.155+1.72);
  for (let i=-22;i<=22;i++) {
    const h=2+4*random(i)+Math.abs(i)*.27;
    add(i*1.9,h/2-2,-27,2,h,2,0x8e647f);
    add(i*1.5,h*.25-2,-18,1.6,h*.55,2,0xa6596d);
  }
  for (let i=-9;i<=9;i++) for (let j=-8;j<=8;j++) {
    if (i*i+j*j<80) add(i*.28,4+j*.28,-17,.29,.29,.31,0xffde81);
  }
  add(0,-1.65,-5,70,.4,43,0x5762a3);
  for(let i=1;i<=290;i++){
    const z=-17+random(i)*24, x=(random(i*7)-.5)*20;
    add(x,-1.44,z,.25+random(i*5),.025,.11,Math.abs(x)<2?0xffb36e:0x9385c0);
  }
  for(const s of [-1,1]) {
    for (let i=0;i<13;i++) for(let j=-6;j<=6;j++) {
      if ((i-6)**2+j*j>40) continue;
      const x=s*(1.94+.49*i),z=j*.49;
      add(x,-.92,z,.5,1.56,.5,0x804850);
      add(x,-.09,z,.5,.18,.5,random(i*13+j)>.4?0x689f57:0x91bc59);
      if(i>1&&Math.abs(j)>1&&random(94*i+j)>.67) {
        add(x,.13,z,.048,.25,.048,0x387044);
        add(x,.29,z,.16,.13,.16,j%2?0xff7281:0xffdc57);
      }
    }
    add(s*4.25,1.6,-1.9,.38,3.3,.42,0x5c3243);
    for(let i=1;i<=42;i++){
      add(s*(4.25+2.3*(random(i)-.5)),2.67+random(i*2)*1.86,-1.95+random(i*7),
          .86,.86,.87,[0xcb385b,0xf06a79,0xff9390][i%3]);
    }
    const x=s*2.51;
    add(x,1.03,-1.09,.13,2.07,.13,0x713a42);
    add(x,2.09,-1.09,.43,.6,.43,0xffde6d);
    add(x,2.44,-1.09,.63,.135,.63,0xad3439);
    add(x,2.57,-1.09,.28,.16,.28,0xe45b43);
    add(x,1.76,-1.09,.5,.08,.5,0x78363f);
  }
  const terrain = new T.InstancedMesh(cube,new T.MeshLambertMaterial(),blocks.length);
  blocks.forEach(({x,y,z,w,h,d,hex},i)=>{
    terrain.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
    terrain.setColorAt(i,new T.Color(hex));
  });
  scene.add(terrain);
}

export function build(canvas,w,h,board) {
  const renderer = new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(w,h,false);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(46,w/h,.08,100);
  const sky=document.createElement('canvas');
  sky.width=4;sky.height=512;
  const ctx=sky.getContext('2d');
  const paint=ctx.createLinearGradient(0,0,0,512);
  paint.addColorStop(0,'#301758');paint.addColorStop(.27,'#cf6280');
  paint.addColorStop(.53,'#ffba6d');paint.addColorStop(1,'#ffbb75');
  ctx.fillStyle=paint;ctx.fillRect(0,0,4,512);
  scene.background=new T.CanvasTexture(sky);
  scene.background.colorSpace=T.SRGBColorSpace;
  scene.fog=new T.FogExp2(0xf8a57f,.021);
  scene.add(new T.HemisphereLight(0xffeadf,0xdb9ac0,2.12));
  const sun=new T.DirectionalLight(0xffd698,2.17);
  sun.position.set(-5,8,3);scene.add(sun);
  landscape(scene);
  const players=[actor(scene,-1),actor(scene,1)];
  const planks=Array.from({length:17},(_,i)=>{
    const p=joint(scene,0,0,0);
    part(p,0,0,0,.225,.13,1.52,i%2?0xfff4d3:0xf7cd8e);
    part(p,0,.07,.53,.225,.01,.036,0xbd372d);
    return p;
  });
  const layouts=[
    {origin:[-.34,4.85,-.72],width:5.39,height:1.15},
    {origin:[.14,4.37,-.82],width:5,height:1.03,radius:6,ink:['#fff5f6','#ff9aad','#7e2444']},
    {origin:[-.12,3.46,-.55],width:3.14,height:.72}
  ];
  const lines=board.beats.map((beat,i)=>inscription(scene,{
    ...layouts[i],
    words:beat.ids.map(id=>({text:board.cues[id][1],t:board.cues[id][0],out:beat.out}))
  }));
  function draw(t) {
    const view=cameraAt(t);
    camera.position.set(...view.pos);
    camera.lookAt(...view.at);camera.rotateZ(view.roll);
    camera.fov=view.fov;camera.updateProjectionMatrix();
    players.forEach(p=>p(t));
    planks.forEach((p,i)=>{
      const f=ease(1.26+i*.061,2.62+i*.061,t);
      const arc=Math.sin(Math.PI*f);
      p.position.set(-1.75+(.23*i-.09)*f,1.24-1.305*f+arc*(1.22+i*.052),arc*.43);
      p.rotation.set(.35*(1-f),arc*.76,1.14*(1-f));
      p.scale.setScalar(.075+.925*f);
    });
    lines.forEach(line=>line.at(t));
    renderer.render(scene,camera);
  }
  return {draw,audit:t=>measure(lines,cameraAt(t),t)};
}
