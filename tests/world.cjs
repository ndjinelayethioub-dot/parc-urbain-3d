const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const layout=require('../layout.js');let result;const code=fs.readFileSync(require.resolve('../world.js'),'utf8');
const sandbox={self:{postMessage:value=>{if(value.geometry)result=value;}}};const context=vm.createContext(sandbox);sandbox.importScripts=()=>vm.runInContext(fs.readFileSync(require.resolve('../layout.js'),'utf8'),context);vm.runInContext(code,context,{timeout:45000});
assert.ok(result&&result.geometry,'Worker must return a world');
const vertices=new Float32Array(result.geometry);assert.ok(vertices.length>100000&&vertices.length%30===0,'Complete triangle buffer required');
for(const value of vertices)assert.ok(Number.isFinite(value),'World geometry must contain no NaN or infinity');
assert.ok(result.benches.length===4,'Interactive benches must survive the worker transfer');
assert.ok(result.collisions.length>10,'Collision data must survive the worker transfer');
for(const obstacle of result.collisions)assert.ok(Math.hypot(layout.spawn[0]-obstacle.x,layout.spawn[1]-obstacle.z)>obstacle.r+.24,'Entrance spawn must be clear');
console.log('PASS: finite world geometry, worker payload, interactive benches, collisions and clear entrance spawn. '+vertices.length/30+' triangles');

assert.equal(result.site.area,200);assert.equal(layout.width*layout.length,200);const a=layout.play.slide.clearance,b=layout.play.rider.clearance;assert.ok(a[0]>=b[2]||b[0]>=a[2]||a[1]>=b[3]||b[1]>=a[3],'Illustrative play envelopes must not overlap');
for(const seat of layout.benches)assert.ok(Math.abs(seat.x)>1+.36,'Bench body must stay outside the clear main route');
for(const obstacle of result.collisions){if(obstacle.kind==='bench')continue;if(obstacle.z>.25&&obstacle.z<9.5)assert.ok(Math.abs(obstacle.x)-obstacle.r>=1,'Fixed fixture must remain outside the 2 m path');}
assert.equal(result.moving.length,1,'Only the selected spring rider should be animated');
const { hopscotch, puzzle, bounds } = layout.play;
function overlap(left, right) {
  return left[0] < right[2] && left[2] > right[0] && left[1] < right[3] && left[3] > right[1];
}
const envelopes = [a,b,hopscotch.bounds,puzzle.bounds,...layout.play.swings.map(swing=>swing.clearance)];
for (const [i,pocket] of envelopes.entries()) {
  assert.ok(envelopes.slice(i+1).every(other=>!overlap(pocket,other)), 'Play activity envelopes must stay separate');
  assert.ok(pocket[0]>=bounds[0] && pocket[1]>=bounds[1] && pocket[2]<=bounds[2] && pocket[3]<=bounds[3]);
}
assert.equal(layout.play.swings.length,2);
const [passageLeft,passageRight]=layout.play.swingPassage;
assert.ok(passageRight-passageLeft>=1.5);
assert.ok(layout.play.swings.every(({clearance})=>clearance[2]<=passageLeft));
assert.ok(a[0]>=passageRight);
for (let z=-8.8;z<.25;z+=.05) {
  assert.ok(result.collisions.every(o=>Math.hypot(o.x,o.z-z)>=o.r+.24), 'Straight approach from the entrance must stay open for the avatar');
}
for (const [x,z] of hopscotch.tiles) {
  const half = hopscotch.tileSize/2;
  assert.ok(x-half>=hopscotch.bounds[0] && x+half<=hopscotch.bounds[2] && z-half>=hopscotch.bounds[1] && z+half<=hopscotch.bounds[3]);
}
console.log('PASS: 200 m² area, four benches, separate play envelopes and continuous 2 m main route');

for(const ride of result.moving){assert.ok(ride.start>=0&&ride.end<=vertices.length&&ride.end>ride.start);assert.equal((ride.end-ride.start)%30,0);assert.ok(Math.abs(ride.pivot[0]-layout.play.rider.x)<.01&&Math.abs(ride.pivot[2]-layout.play.rider.z)<.01,'Ride pivot must match the architectural layout');}

for(const [x,z,h,r] of layout.trees)assert.ok(Math.abs(x)+r<=layout.width/2&&Math.abs(z)+r<=layout.length/2,'Illustrated tree crowns must stay within the site');

