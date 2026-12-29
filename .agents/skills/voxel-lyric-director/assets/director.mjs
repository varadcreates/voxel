// All time in seconds. World is right-handed, y up. No dependence on render order.
import * as T from './vendor/three.module.min.js';
import {wordCubes} from './lettering.mjs';
export const clamp=x=>Math.max(0,Math.min(1,x));
export function ease(a,b,t){
 if (!(b>a)) throw Error('Reversed interval');
 const x=clamp((t-a)/(b-a)); return x*x*x*(10+x*(-15+6*x));
}
// Piecewise quintic Hermite. Same first derivative and zero second derivative
// on both sides of every joint, monotone-limited for each scalar channel.
export function path(rows) {
 const dim=rows[0].length;
 if(rows.length<2||rows.some((q,i)=>q.length!==dim||!q.every(Number.isFinite)||(i&&q[0]<=rows[i-1][0]))) throw Error('Bad path keys');
 const slope=(i,k)=>(rows[i+1][k]-rows[i][k])/(rows[i+1][0]-rows[i][0]);
 const velocity=rows.map((row,i)=>row.map((x,k)=>{
   if(i===0||i===rows.length-1)return 0;
   let a=slope(i-1,k),b=slope(i,k);
   return a*b<=0?0:Math.sign(a)*Math.min(Math.abs(2*a*b/(a+b)),1.45*Math.min(Math.abs(a),Math.abs(b)));
 }));
 return t=>{
   let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
   const a=rows[i],b=rows[i+1],h=b[0]-a[0],x=clamp((t-a[0])/h),y=1-x;
   const k=x*x*x*(10+x*(-15+6*x)),l=x*y*y*y*(1+3*x),r=y*x*x*x*(1+3*y);
   return a.slice(1).map((v,j)=>v+(b[j+1]-v)*k+h*(l*velocity[i][j+1]-r*velocity[i+1][j+1]));
 };
}
export function rail(keys){
 if(keys.some(a=>a.length!==9||a[7]<12||a[7]>107))throw Error('Use [t,x,y,z,tx,ty,tz,fov,rollRadians]');
 const sample=path(keys);
 return t=>{
  const k=sample(t),pos=k.slice(0,3),at=k.slice(3,6);
  if(Math.hypot(pos[0]-at[0],pos[2]-at[2])<.001)throw Error('Singular aim at '+t);
  return {pos,at,fov:k[6],roll:k[7]};
 };
}
// Fixed 3-D text parents. Place on a lintel, flag, plinth, reflection plane or rim.
// Children inherit the actual prop transform. Positive radius wraps toward -z.
export function inscription(parent,spec){
 const {origin,rotation=[0,0,0],width,height,radius=0,words}=spec;
 const group=new T.Group();parent.add(group);group.position.set(...origin);group.rotation.set(...rotation);
 const nodes=words.map((w,i)=>{
   if(!w.text?.trim()||!(w.out>w.t))throw Error('Empty or mistimed lyric');
   const ink=w.ink||spec.ink||['#fff5db','#ffd477','#7b371f'];
   const n=wordCubes(w.text,{rows:spec.rows||32,thr:.38,c1:ink[0],c2:ink[1],out:ink[2],seed:211+i,
     spread:spec.spread??1.65,from:spec.from||[0,0,0],inDur:w.rise||.16,outDur:w.fall||.25,sp2:spec.breakSpeed||2.1,grav:spec.gravity??2});
   if(!n.count||!(n.w>0))throw Error('Missing glyphs '+w.text);
   group.add(n);return n;
 });
 // Keep the original font baseline across words, including matras, ink ascenders and descenders.
 const top=Math.min(...nodes.map(n=>n.grid[0])),bottom=Math.max(...nodes.map(n=>n.grid[1]));
 for(const n of nodes){
    n.unit=n.grid[2]/(bottom-top+1);n.lineWidth=n.w*n.unit;
    n.offset=(top+bottom-n.grid[0]-n.grid[1])*.5/(bottom-top+1);
 }
 const gap=spec.gap??.25, span=nodes.reduce((s,n)=>s+n.lineWidth,0)+gap*(words.length-1);
 const scale=Math.min(height,width/span);
 if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid lyric dimensions');
 let cursor=-scale*span/2;
 for(const n of nodes){
  const x=cursor+scale*n.lineWidth/2,angle=radius?x/radius:0;
  n.position.set(radius?radius*Math.sin(angle):x,n.offset*scale,radius?radius*(Math.cos(angle)-1):0);
  n.rotation.y=angle;n.scale.setScalar(scale*n.unit);cursor+=scale*(n.lineWidth+gap);
 }
 return {group,nodes,words,at(t){
    // The last cube lands on the vocal onset. No post-arrival scale bounce.
    nodes.forEach((n,i)=>{const w=words[i];n.at(t,w.t-(w.rise||.16),w.out);});
 }};
}
// Conservative projected bounds for each readable word. Still inspect the depth pass.
export function measure(lines,camera,t){
 const c=new T.PerspectiveCamera(camera.fov,9/16,.01,1000);
 c.position.set(...camera.pos);c.lookAt(...camera.at);c.rotateZ(camera.roll||0);c.updateMatrixWorld(true);
 const result=[];
 for(const {nodes,words} of lines)nodes.forEach((n,i)=>{
  const w=words[i];if(t<w.t-1e-6||t>=w.out)return;
  n.updateWorldMatrix(true,false);
  let l=1,r=0,u=1,b=0,behind=false;
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    const p=new T.Vector3(x*(n.w/2+.05),y*.55,z*.07).applyMatrix4(n.matrixWorld).project(c);
    l=Math.min(l,(1+p.x)/2);r=Math.max(r,(1+p.x)/2);u=Math.min(u,(1-p.y)/2);b=Math.max(b,(1-p.y)/2);
    if(p.z>1||p.z< -1)behind=true;
  }
  result.push({text:w.text,t,box:[l,u,r,b],unsafe:behind||l<.04||u<250/1920||r>980/1080||b>1520/1920||b-u<.039});
 });
 return result;
}
