const assert=require('node:assert/strict');
const Physics=require('../physics.js');
const run=(p,input,seconds,hz)=>{for(let i=0;i<seconds*hz;i++)p.step(input,1/hz);return p;};
let a=run(new Physics(),{x:1,z:0},3,30),b=run(new Physics(),{x:1,z:0},3,120);
assert.ok(Math.abs(a.x-b.x)<1e-8,'Fixed-step motion must be independent of frame rate');
let diagonal=run(new Physics(),{x:1,z:1},3,60);
assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.z)-a.x)<1e-8,'Diagonal movement must not be faster');
let wall=run(new Physics({canOccupy:(x,z)=>x<.5}),{x:1,z:1,running:true},3,30);
assert.ok(wall.x<.5&&wall.z>3,'Collisions must block penetration and allow sliding');
let jump=new Physics();jump.jump();let max=0;for(let i=0;i<180;i++){jump.step({x:0,z:0},1/120);max=Math.max(max,jump.y);}
assert.ok(max>.4&&max<.6,'Jump height must follow gravity');assert.equal(jump.y,0);assert.equal(jump.grounded,true);
let slope=run(new Physics({groundHeight:(x,z)=>x*.04}),{x:1,z:0},3,60);
assert.ok(Math.abs(slope.y-slope.x*.04)<1e-8,'Character must follow the slope');
run(a,{x:0,z:0},1,60);assert.ok(Math.abs(a.vx)<.001,'Character must brake to rest');
console.log('PASS: fixed-step consistency, diagonal speed, collision sliding, gravity, landing, slope and braking');

