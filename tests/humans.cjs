const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const people = require('../people.js');

const source = fs.readFileSync(require.resolve('../engine.js'),'utf8');
const math = source.slice(source.indexOf('const V='),source.indexOf('function siteY'));
const human = source.slice(source.indexOf('function human('),source.indexOf('const physics='));
const context = vm.createContext({ window:{ParkPeople:people}, ParkPeople:people });
vm.runInContext(math+`
  function siteY(){return 0;}
  function surfaceY(){return 0;}
  function wrapAngle(angle){return Math.atan2(Math.sin(angle),Math.cos(angle));}
  `+human,context);

function meshMetrics(drawModel) {
  return vm.runInContext(`geom=[];${drawModel};({
    count:geom.length, finite:geom.every(Number.isFinite),
    height:geom.reduce((max,value,index)=>index%10===1?Math.max(max,value):max,-Infinity),
  })`,context);
}

for (const pose of ['','bench','rider','slide','swing']) {
  for (const phase of [0,1.2,3.1]) {
    context.input={x:0,z:0,a:.7,phase,speed:pose?0:3.8,shirt:[.5,.5,.5],
      pants:[.1,.1,.1],skin:[.3,.2,.1],sit:!!pose,pose};
    const mesh=meshMetrics('human(input,1200)');
    assert.ok(mesh.count>10000 && mesh.finite,'Rig geometry must remain finite in '+pose);
    assert.ok(mesh.height>1 && mesh.height<2);
  }
}
console.log('PASS: finite articulated geometry across standing, walking and seated ride poses');

const walker={x:0,z:0,a:0,speed:0};
const groundHeight=(x,z)=>-.008*z;
const gait=new people.VisitorGait({stepLength:.68,hipWidth:.092,stanceRatio:.61,groundHeight});
const lastFoot={};
let supportSamples=0, swingSamples=0;
for (let i=0;i<360;i++) {
  const dt=1/60;
  walker.speed=1.27;
  walker.a=Math.sin(i/75)*.37;
  const travelled=walker.speed*dt;
  walker.x-=Math.sin(walker.a)*travelled;
  walker.z-=Math.cos(walker.a)*travelled;
  gait.step(walker,dt,travelled);
  for (const leg of gait.legs) {
    const foot=gait.foot(leg.side), prior=lastFoot[leg.side];
    assert.ok(Object.values(foot).every(Number.isFinite));
    if (leg.state==='stance' && prior?.state==='stance') {
      assert.equal(foot.x,prior.foot.x,'The support foot must stay fixed during a turn');
      assert.equal(foot.z,prior.foot.z);
      assert.equal(foot.y,groundHeight(foot.x,foot.z));
      supportSamples++;
    }
    if (leg.state==='swing' && foot.y-groundHeight(foot.x,foot.z)>.04) swingSamples++;
    lastFoot[leg.side]={foot,state:leg.state};
  }
  assert.ok(gait.legs.some(leg=>leg.state==='stance'),'Walking needs at least one support foot');
}
assert.ok(supportSamples>300 && swingSamples>80);

walker.speed=0;
walker.a+=1.05;
for (let i=0;i<120;i++) gait.step(walker,1/60,0);
for (const leg of gait.legs) {
  const foot=gait.foot(leg.side);
  assert.equal(leg.state,'rest');
  assert.equal(foot.y,groundHeight(foot.x,foot.z));
  assert.ok(Math.hypot(foot.x-walker.x,foot.z-walker.z)<.23);
}
walker.a+=Math.PI;
walker.speed=1.27;
for (let i=0;i<90;i++) {
  const travelled=walker.speed/60;
  walker.x-=Math.sin(walker.a)*travelled;
  walker.z-=Math.cos(walker.a)*travelled;
  gait.step(walker,1/60,travelled);
  for (const leg of gait.legs) {
    const foot=gait.foot(leg.side);
    assert.ok(Math.hypot(foot.x-walker.x,foot.z-walker.z)<.58,'A restart must not overextend the legs');
  }
}
const hip=[.07,.86,0], foot=[.12,.08,-.19];
const {knee,ankle}=people.solveKnee(hip,foot,.43,.43);
const distance=(a,b)=>Math.hypot(...a.map((value,index)=>value-b[index]));
assert.ok(Math.abs(distance(hip,knee)-.43)<1e-8);
assert.ok(Math.abs(distance(knee,ankle)-.43)<1e-8 && distance(ankle,foot)<1e-8);
assert.ok(knee[2]<(hip[2]+ankle[2])/2,'Knees must bend forward');

const visitor={
  ...walker, phase:gait.phase*people.TAU, gait, stature:1.79, shoulder:.197, waist:.14,
  hip:.16, chest:.108, armLength:.55, limbWidth:1, faceWidth:1.04, jawWidth:1.04,
  noseWidth:.94, seed:3, look:.25, shirtStyle:'placket', shirt:[.3,.4,.3],
  pants:[.2,.2,.14], skin:[.3,.2,.14], footwear:[.12,.12,.12],
};
for (const hairStyle of ['cropped','bun','hat']) {
  for (const seated of [false,true]) {
    context.input={...visitor,hairStyle,sit:seated,gait:seated?null:gait};
    const mesh=meshMetrics('drawVisitor(input,1200,[input.x+1,1.6,input.z+1])');
    assert.ok(mesh.count>15000 && mesh.finite,'Each visitor needs a complete, finite mesh');
    assert.ok(seated?mesh.height>1.4 && mesh.height<1.55:Math.abs(mesh.height-visitor.stature)<.12);
  }
}
console.log('PASS: planted steps on a slope, swing clearance, turning, stopping, knee lengths and visitor meshes');

const routes = [[[0,4.46],[0,0]],[[0,4],[0,8]]];
const movement = source.slice(source.indexOf('const npcProfiles'),source.indexOf('function parkBirds'));
for (const dt of [1/60,1/25,.1]) {
  const scene=vm.createContext({
    window:{ParkPeople:people}, ParkPeople:people, ParkPhysics:require('../physics.js'),
    PARK_LAYOUT:{routes}, player:{x:4,z:4}, last:0, dt,
  });
  const crossing=vm.runInContext(math+`
    function surfaceY(){return 0;}
    function siteY(){return 0;}
    function can(x){return Math.abs(x)<.82;}
    `+movement+`
    const [a,b]=npcs;
    let passed=false, separation=Infinity;
    for(let t=0;t<3;t+=dt){
      last=t*1000;
      updateNPCs(dt);
      separation=Math.min(separation,Math.hypot(a.x-b.x,a.z-b.z));
      if(a.z<b.z-.5) passed=true;
    }
    ({passed,separation});
  `,scene);
  assert.ok(crossing.passed,'Two nearby visitors facing each other must keep walking');
  assert.ok(crossing.separation>.44,'The visitors should leave space while passing');
}
console.log('PASS: close, head-on encounters resolve at three frame rates');
