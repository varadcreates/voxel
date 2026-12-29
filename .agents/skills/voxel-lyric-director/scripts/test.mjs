import {rail,path,ease} from '../assets/director.mjs';
import assert from 'node:assert/strict';
const p=path([[0,1],[1,3],[1.36,8],[2.9,7],[4,8]]);
for (const x of [1,1.36,2.9]){
 const h=.00001,at=t=>p(t)[0];
 const da=(at(x)-at(x-h))/h, db=(at(x+h)-at(x))/h;
 assert(Math.abs(da-db)<1e-5);
 assert(Math.abs((at(x-h)-2*at(x)+at(x+h))/(h*h))<.06);
}
for(let t=0;t<4;t+=.001)assert(p(t)[0]>=1&&p(t)[0]<=8.000001);
const cam=rail([[0,0,1,4,0,2,0,50,0],[1,1,2,5,0,2,0,50,.03],[2,2,1,8,1,3,0,48,0]]);
const before=cam(.54);cam(1.7);assert.deepEqual(before,cam(.54));
assert.throws(()=>path([[0,1],[0,2]]));assert.throws(()=>ease(2,1,.5));
console.log('Camera joints, monotonic movement, invalid keys and random seeking passed.');
