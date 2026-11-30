/* Procedural visitor animation. Distances are metres, and time is seconds. */
(() => {
  'use strict';

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const fraction = value => value - Math.floor(value);
  const smooth = value => value*value*(3-2*value);
  const angleDifference = (a,b) => Math.atan2(Math.sin(a-b),Math.cos(a-b));
  const TAU = 2*Math.PI;

  // Each foot is stored in world coordinates so the support foot cannot slide
  // when the pelvis travels or the torso turns.
  class VisitorGait {
    constructor({ stepLength, hipWidth, stanceRatio, groundHeight }) {
      this.stepLength = stepLength;
      this.hipWidth = hipWidth;
      this.stanceRatio = stanceRatio;
      this.groundHeight = groundHeight;
      this.phase = .16;
      this.weight = 0;
      this.stopped = true;
      this.legs = [-1,1].map(side => ({ side, state: 'rest', point: null }));
    }

    goal(person, side, ahead) {
      const {x,z,a} = person;
      const cos=Math.cos(a), sin=Math.sin(a);
      return { x:x+cos*side*this.hipWidth-sin*ahead,
        z:z-sin*side*this.hipWidth-cos*ahead, yaw:a+side*.065 };
    }

    step(person, dt, travelled) {
      const motion = clamp(person.speed/.75,0,1);
      this.weight += (motion-this.weight)*Math.min(1,dt*7);
      if (person.speed > .11) {
        this.stopped = false;
        this.walkoff = false;
        this.settling = null;
      }
      // Finish a step already in the air before settling into a standing pose.
      if (!this.stopped && person.speed < .08 && !this.walkoff) {
        this.walkoff = true;
        this.stopPhase = Math.max(0,...this.legs.map(leg=>leg.state==='swing'?1-leg.cycle:0));
      }
      if (this.walkoff && this.stopPhase <= 0) this.stopped = true;
      const advance = this.walkoff ? Math.min(this.stopPhase,dt*1.15) : travelled/(2*this.stepLength);
      if (this.walkoff) this.stopPhase -= advance;
      this.phase = fraction(this.phase+advance);
      if (this.stopped) {
        this.settle(person,dt);
        return;
      }
      if (!this.walkoff) this.adjustForReach(person);

      for (const leg of this.legs) {
        const cycle = fraction(this.phase+(leg.side>0?.5:0));
        const rest = this.goal(person,leg.side,0);
        leg.cycle = cycle;
        if (cycle < this.stanceRatio || (this.walkoff && leg.state!=='swing')) {
          if (leg.state === 'swing') leg.point=leg.target;
          leg.point ||= rest;
          leg.state='stance';
          const support=cycle/this.stanceRatio;
          leg.pitch = (.24*(1-smooth(clamp(support/.18,0,1)))-.35*smooth(clamp((support-.72)/.28,0,1)))*this.weight;
          leg.lift=0;
        } else {
          if (leg.state!=='swing') {
            leg.state='swing';
            leg.from=leg.point || rest;
            leg.target=this.goal(person,leg.side,this.stepLength*1.38);
          }
          const u=clamp((cycle-this.stanceRatio)/(1-this.stanceRatio),0,1);
          if (u<.94 || this.walkoff) {
            const ahead=this.walkoff?.08:this.stepLength*(this.stanceRatio+2*(1-this.stanceRatio)*(1-u));
            const desired=this.goal(person,leg.side,ahead), retarget=Math.min(1,dt*(11+u*15));
            leg.target.x+=(desired.x-leg.target.x)*retarget;
            leg.target.z+=(desired.z-leg.target.z)*retarget;
            leg.target.yaw+=angleDifference(desired.yaw,leg.target.yaw)*retarget;
          }
          const blend=smooth(u);
          const x=leg.from.x+(leg.target.x-leg.from.x)*blend;
          const z=leg.from.z+(leg.target.z-leg.from.z)*blend;
          const reach=Math.min(1,this.stepLength*.86/Math.max(.001,Math.hypot(x-person.x,z-person.z)));
          leg.point={x:person.x+(x-person.x)*reach,z:person.z+(z-person.z)*reach,
            yaw:leg.from.yaw+angleDifference(leg.target.yaw,leg.from.yaw)*blend};
          leg.lift=.073*Math.sin(Math.PI*u)*this.weight;
          leg.pitch=(-.34*(1-u)+.24*u)*this.weight;
        }
      }
    }

    adjustForReach(person) {
      // A sharp turn or restart can leave a support foot behind the body.
      // Transfer weight early so the next step restores a normal stance.
      const limit=this.stepLength*.76;
      const trailing=this.legs.find(leg=>{
        if (!leg.point || leg.state==='swing') return false;
        const cycle=fraction(this.phase+(leg.side>0?.5:0));
        return cycle<this.stanceRatio && Math.hypot(leg.point.x-person.x,leg.point.z-person.z)>limit;
      });
      if (!trailing) return;
      const landing=this.legs[trailing.side<0?1:0];
      if (landing.state==='swing') {
        const point=landing.point;
        const dx=point.x-person.x,dz=point.z-person.z;
        const reach=Math.min(1,limit*.85/Math.max(.001,Math.hypot(dx,dz)));
        landing.target={x:person.x+dx*reach,z:person.z+dz*reach,yaw:point.yaw};
      }
      this.phase=fraction(this.stanceRatio+.002+(trailing.side>0?.5:0));
    }

    settle(person,dt) {
      let widest=.20;
      let next=null;
      for (const leg of this.legs) {
        const rest=this.goal(person,leg.side,0);
        leg.state='rest';
        leg.point ||= rest;
        leg.lift=leg.pitch=0;
        const offset=Math.hypot(rest.x-leg.point.x,rest.z-leg.point.z);
        const turn=Math.abs(angleDifference(rest.yaw,leg.point.yaw));
        const adjustment=offset+turn*.14;
        if (adjustment>widest) {
          widest=adjustment;
          next={leg,from:leg.point,to:rest,progress:0};
        }
      }
      this.settling ||= next;
      if (!this.settling) return;
      const step=this.settling;
      step.progress=Math.min(1,step.progress+dt/.34);
      const blend=smooth(step.progress);
      step.leg.point={
        x:step.from.x+(step.to.x-step.from.x)*blend,
        z:step.from.z+(step.to.z-step.from.z)*blend,
        yaw:step.from.yaw+angleDifference(step.to.yaw,step.from.yaw)*blend,
      };
      step.leg.lift=.040*Math.sin(Math.PI*step.progress);
      if (step.progress===1) this.settling=null;
    }

    foot(side) {
      const leg=this.legs[side>0?1:0];
      if (!leg.point) return null;
      const {x,z,yaw}=leg.point;
      return {x,z,yaw,y:this.groundHeight(x,z)+leg.lift,pitch:leg.pitch};
    }
  }

  // Two constant-length links join the hip and ankle. The knee bends towards
  // the projected forward vector, even when the foot is planted during a turn.
  function solveKnee(hip, ankle, upper, lower) {
    const offset=hip.map((v,i)=>ankle[i]-v);
    const magnitude=Math.hypot(...offset);
    const reach=clamp(magnitude,Math.abs(upper-lower)+.001,upper+lower-.001);
    const axis=magnitude>.001?offset.map(v=>v/magnitude):[0,-1,0];
    const along=(upper*upper-lower*lower+reach*reach)/(2*reach);
    const bend=Math.sqrt(Math.max(0,upper*upper-along*along));
    const pole=Math.abs(axis[2])>.97?[1,0,0]:[0,0,-1];
    const projection=pole.reduce((sum,v,i)=>sum+v*axis[i],0);
    const perpendicular=pole.map((v,i)=>v-axis[i]*projection);
    const scale=bend/Math.max(.001,Math.hypot(...perpendicular));
    return { knee:hip.map((v,i)=>v+axis[i]*along+perpendicular[i]*scale),
      ankle:hip.map((v,i)=>v+axis[i]*reach) };
  }

  const publicApi={ VisitorGait, solveKnee, TAU };
  if (typeof module!=='undefined' && module.exports) module.exports=publicApi;
  else globalThis.ParkPeople=publicApi;
})();
