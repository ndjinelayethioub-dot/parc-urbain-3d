const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let result;const code=fs.readFileSync(require.resolve('../world.js'),'utf8');
vm.runInNewContext(code,{self:{postMessage:value=>{if(value.geometry)result=value;}}},{timeout:45000});
assert.ok(result&&result.geometry,'Worker must return a world');
const vertices=new Float32Array(result.geometry);assert.ok(vertices.length>100000&&vertices.length%30===0,'Complete triangle buffer required');
for(const value of vertices)assert.ok(Number.isFinite(value),'World geometry must contain no NaN or infinity');
assert.ok(result.benches.length>=6,'Interactive benches must survive the worker transfer');
assert.ok(result.collisions.length>10,'Collision data must survive the worker transfer');
for(const obstacle of result.collisions)assert.ok(Math.hypot(4-obstacle.x,9.1-obstacle.z)>obstacle.r+.24,'Entrance spawn must be clear');
console.log('PASS: finite world geometry, worker payload, interactive benches, collisions and clear entrance spawn. '+vertices.length/30+' triangles');

