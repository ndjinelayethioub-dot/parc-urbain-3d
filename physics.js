/* Metres, seconds and Earth gravity. Fixed steps keep movement independent of rendering speed. */
class ParkPhysics {
  constructor({x=0,z=0,groundHeight=()=>0,canOccupy=()=>true}={}) {
    this.groundHeight=groundHeight; this.canOccupy=canOccupy;
    this.reset(x,z);
  }
  reset(x,z) {
    this.x=x; this.z=z; this.y=this.groundHeight(x,z);
    this.vx=0; this.vz=0; this.vy=0; this.grounded=true;
    this.accumulator=0; this.jumpRequested=false; this.distance=0;
  }
  jump() { if(this.grounded)this.jumpRequested=true; }
  step(input,elapsed) {
    this.accumulator+=Math.max(0,Math.min(.1,elapsed));
    const dt=1/120;
    while(this.accumulator+1e-10>=dt) {
      this.accumulator=Math.max(0,this.accumulator-dt);
      const length=Math.hypot(input.x,input.z),speed=input.running?3.8:1.9;
      const targetX=length>0?input.x/length*speed:0,targetZ=length>0?input.z/length*speed:0;
      const response=this.grounded?(length>0?9:13):2.5;
      const blend=1-Math.exp(-response*dt);
      this.vx+=(targetX-this.vx)*blend; this.vz+=(targetZ-this.vz)*blend;
      if(this.jumpRequested&&this.grounded){this.vy=3.25;this.grounded=false;}
      this.jumpRequested=false;
      const oldX=this.x,oldZ=this.z;
      const nextX=this.x+this.vx*dt,nextZ=this.z+this.vz*dt;
      const allowed=(x,z)=>this.canOccupy(x,z)&&this.groundHeight(x,z)<=this.y+.25;
      if(allowed(nextX,this.z))this.x=nextX;else this.vx=0;
      if(allowed(this.x,nextZ))this.z=nextZ;else this.vz=0;
      this.distance+=Math.hypot(this.x-oldX,this.z-oldZ);
      this.vy-=9.81*dt;this.y+=this.vy*dt;
      const floor=this.groundHeight(this.x,this.z);
      if(this.y<=floor){this.y=floor;this.vy=0;this.grounded=true;}
      else this.grounded=false;
    }
    return this;
  }
}
if(typeof module!=='undefined'&&module.exports)module.exports=ParkPhysics;
else globalThis.ParkPhysics=ParkPhysics;

