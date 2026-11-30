'use strict';
const worldScript = new URL('world.js', document.currentScript.src);
(async()=>{


const cv = document.querySelector('canvas');
const gl = cv.getContext('webgl2', { antialias: true, alpha: false });
if (!gl) throw new Error('La 3D est indisponible dans ce navigateur. Le plan reste accessible.');
let contextLost=false;
cv.addEventListener('webglcontextlost',event=>{event.preventDefault();contextLost=true;const panel=document.getElementById('panel');panel.hidden=false;panel.innerHTML='<h1>La scène a été mise en pause</h1><p>Le navigateur a interrompu le rendu 3D. Recharge le parc pour reprendre la visite.</p><button id="restoreScene">Reprendre la visite</button><a href="/plan.html">Voir le plan 2D</a>';document.getElementById('restoreScene').onclick=()=>location.reload();});
cv.addEventListener('webglcontextrestored',()=>location.reload());
const V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1)),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let seed=81203;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}const R=(a,b)=>a+(b-a)*rand();function color(h){return [parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255].map(x=>Math.pow(x,2.2))}const C={grass:color('#849052'),path:color('#aeb0a5'),rubber:color('#ac7252'),cream:color('#d8d0bd'),metal:color('#5d625e'),wood:color('#98764e'),trunk:color('#6c5139'),leaf:color('#648b31'),yellow:color('#ffc42a'),skin:color('#70472d'),black:color('#34383d')};let geom=[],coll=[];function vertex(p,n,c,m=0){geom.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m)}function tri(a,b,c,col,m=0,ns){let n=ns?null:norm(cross(sub(b,a),sub(c,a)));vertex(a,ns?ns[0]:n,col,m);vertex(b,ns?ns[1]:n,col,m);vertex(c,ns?ns[2]:n,col,m)}function quad(a,b,c,d,col,m=0,n){let ns=n?[n,n,n]:null;tri(a,b,c,col,m,ns);tri(a,c,d,col,m,ns)}function box(x,y,z,w,h,d,c,m=0,angle=0){let p=[];for(let yy of [-1,1])for(let zz of [-1,1])for(let xx of [-1,1]){let X=xx*w/2,Z=zz*d/2;p.push([x+X*Math.cos(angle)+Z*Math.sin(angle),y+yy*h/2,z-X*Math.sin(angle)+Z*Math.cos(angle)])}for(let f of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])quad(...f.map(i=>p[i]),c,m)}function cylinder(a,b,r1,r2,c,m=0,N=10){let axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);for(let i=0;i<N;i++){let t=2*Math.PI*i/N,s=2*Math.PI*(i+1)/N,na=add(mul(u,Math.cos(t)),mul(v,Math.sin(t))),nb=add(mul(u,Math.cos(s)),mul(v,Math.sin(s))),p=add(a,mul(na,r1)),q=add(a,mul(nb,r1)),r=add(b,mul(nb,r2)),d=add(b,mul(na,r2));tri(p,q,r,c,m,[na,nb,nb]);tri(p,r,d,c,m,[na,nb,na]);tri(a,q,p,c,m,[mul(axis,-1),mul(axis,-1),mul(axis,-1)]);tri(b,d,r,c,m,[axis,axis,axis])}}function ell(x,y,z,rx,ry,rz,c,m=0,N=10,K=6){function pt(i,j){let a=2*Math.PI*i/N,b=Math.PI*j/K;let n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];return [[x+n[0]*rx,y+n[1]*ry,z+n[2]*rz],norm([n[0]/rx,n[1]/ry,n[2]/rz])]}for(let j=0;j<K;j++)for(let i=0;i<N;i++){let a=pt(i,j),b=pt(i+1,j),d=pt(i,j+1),e=pt(i+1,j+1);tri(a[0],d[0],b[0],c,m,[a[1],d[1],b[1]]);tri(b[0],d[0],e[0],c,m,[b[1],d[1],e[1]])}}function ground(x,z,w,d,y,c,m){quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],c,m,[0,1,0])}function disk(x,z,rx,rz,y,c,m=0,N=64){for(let i=0;i<N;i++){let a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N;tri([x,y,z],[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],c,m,[[0,1,0],[0,1,0],[0,1,0]])}}function obstacle(x,z,r){coll.push({x,z,r})}function path(points,width){for(let i=0;i<points.length-1;i++){let a=points[i],b=points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=[-dz/l*width/2,dx/l*width/2];quad([a[0]+n[0],.028,a[1]+n[1]],[b[0]+n[0],.028,b[1]+n[1]],[b[0]-n[0],.028,b[1]-n[1]],[a[0]-n[0],.028,a[1]-n[1]],C.path,2,[0,1,0]);disk(a[0],a[1],width/2,width/2,.029,C.path,2,24)}let p=points.at(-1);disk(p[0],p[1],width/2,width/2,.029,C.path,2,24)}
function siteY(x,z){return .008*(10-z);}
function surfaceY(x,z){
 const playFloor = x > -4.87 && x < 4.5 && z > -9.5 && (z < .25 || (x < -1.62 && z < 1.12));
 return siteY(x,z)+(playFloor?.038:.018);
}
function inSwale(){return false;}
const world = await new Promise((resolve, reject) => {
  const worker = new Worker(worldScript);
  const deadline = setTimeout(() => fail('La préparation du parc a pris trop de temps.'), 25000);
  function finish() {
    clearTimeout(deadline);
    worker.terminate();
  }
  function fail(message) {
    finish();
    reject(new Error(message));
  }
  worker.onmessage = ({ data }) => {
    if (data?.progress) {
      const status = document.querySelector('#boot p');
      if (status) status.textContent = data.progress;
      return;
    }
    if (!(data?.geometry instanceof ArrayBuffer)) {
      fail('Les données du parc sont illisibles.');
      return;
    }
    finish();
    resolve(data);
  };
  worker.onerror = () => fail('Le décor 3D n’a pas pu se charger.');
  worker.onmessageerror = () => fail('Les données du parc sont illisibles.');
});
coll=world.collisions;const benchSites=world.benches;
const fullWorldData=new Float32Array(world.geometry),rideData=(world.moving||[]).map(ride=>({...ride,data:fullWorldData.slice(ride.start,ride.end)}));
const staticData=new Float32Array(fullWorldData.length-rideData.reduce((sum,ride)=>sum+ride.end-ride.start,0));let staticOffset=0,worldOffset=0;for(const ride of rideData){staticData.set(fullWorldData.subarray(worldOffset,ride.start),staticOffset);staticOffset+=ride.start-worldOffset;worldOffset=ride.end;}staticData.set(fullWorldData.subarray(worldOffset),staticOffset);geom=[];window.sceneStats={vertices:staticData.length/10,triangles:staticData.length/30};
function matmul(a,b){let c=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];return c}function look(eye,center){let z=norm(sub(eye,center)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}function perspective(f,aspect,n,far){let q=1/Math.tan(f/2);return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0])}function ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])}
const ambience={lightColor:[1.94,1.62,1.20],warmth:.12,exposure:1.05,wind:1,quality:'auto'};let sun=norm([-.80,.92,.48]),light=matmul(ortho(-22,22,-22,22,1,80),look(mul(sun,42),[0,0,0]));const shadowSize=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}function program(v,f){let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
const vs=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 col;layout(location=3)in float mat;layout(location=4)in vec2 uvIn;uniform mat4 vp,lightVP,model;uniform float breeze;out vec2 uvAsset;out vec3 pos,normal,c;out vec4 sp;flat out float m;void main(){vec3 local=p;if(mat==5.){float gust=sin(p.x*1.3+p.z*.9+breeze*1.05)+.45*sin(p.z*2.2+breeze*1.7);local.x+=gust*.027*min(max(p.y,0.),1.5);local.z+=sin(p.x+breeze*.8)*.014*min(max(p.y,0.),1.5);}vec4 world=model*vec4(local,1.);pos=world.xyz;normal=normalize(mat3(model)*n);c=col;m=mat;uvAsset=uvIn;sp=lightVP*world;gl_Position=vp*world;}`;
const fs=`#version 300 es
precision highp float;in vec2 uvAsset;in vec3 pos,normal,c;in vec4 sp;flat in float m;uniform vec3 sun,eye,sunColor;uniform float exposure;uniform sampler2D shadow,dynShadow,aoTex;uniform float shadowSize;out vec4 frag;
float h(vec2 p){uvec2 q=uvec2(ivec2(floor(p)));uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return float(n^(n>>16u))*(1./4294967295.); }float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){return noise(p)*.58+noise(p*2.03)*.29+noise(p*4.11)*.13;}vec2 cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=10.,b=10.,v=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h(i+g),h(i+g+27.3)),d=g+mix(vec2(.19),vec2(.81),o)-f;float q=dot(d,d);if(q<a){b=a;a=q;v=h(i+g+12.);}else if(q<b)b=q;}return vec2(sqrt(b)-sqrt(a),v);}
float vis(vec3 q,vec3 N){if(any(lessThan(q,vec3(0)))||any(greaterThan(q,vec3(1))))return 1.;float bias=max(.0010*(1.-abs(dot(N,sun))),.00038);float r=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 delta=vec2(float(i),float(j))*1.55;float a=texture(shadow,q.xy+delta/shadowSize).r,b=texture(dynShadow,q.xy+delta/1024.).r;float wt=(i==0&&j==0)?2.:1.;r+=(q.z-bias<=min(a,b)?1.:0.)*wt;}return r/10.;}
void main(){vec3 N=normalize(normal),base=c;vec3 V=normalize(eye-pos);bool leaf=m==5.;if(leaf&&!gl_FrontFacing)N=-N;vec3 wN=N;vec2 surf=abs(N.y)>.7?pos.xz:(abs(N.x)>abs(N.z)?pos.zy:pos.xy);float grain=.5+(noise(surf*63.)-.5)*(1.-smoothstep(.35,1.3,length(fwidth(surf*63.)))),low=fbm(surf*2.2),rough=.84,spec=.035,bump=0.;
if(m==1.){float patches=fbm(pos.xz*.73);float dry=smoothstep(.48,.78,patches);base=mix(base,base*vec3(1.24,1.08,.64),dry*.62);base*=.66+.42*low+.19*grain;rough=.96;bump=(grain-.5)*.004;}
else if(m==2.){vec2 p=pos.xz*vec2(3.9,6.4);p.x+=mod(floor(p.y),2.)*.5;vec2 q=fract(p),id=floor(p);float edge=min(min(q.x,1.-q.x),min(q.y,1.-q.y));float grout=smoothstep(.015,.065,edge),slab=h(id);base*=.86+.24*slab+.10*grain;base=mix(base*.46,base,grout);float stain=fbm(pos.xz*.72);base*=.91+.12*stain;float pore=smoothstep(.89,.99,noise(surf*190.));base*=1.-pore*.14;rough=.76+.13*slab;bump=.008*grout+.0012*grain;}
else if(m==3.){base*=.76+.33*fbm(surf*6.)+.16*grain;float stain=fbm(surf*1.3);base*=mix(.78,1.07,smoothstep(.22,.72,stain));bump=.004*(grain-.5);if(abs(N.y)<.3)base*=mix(.75,1.,smoothstep(.0,.42,pos.y));}
else if(m==4.){vec2 wood=vec2((pos.x+pos.z*.63)*8.+pos.y*31.,(pos.z-pos.x*.8)*1.4+pos.y*1.6);float band=fbm(wood*vec2(2.1,.27)),vein=sin(wood.x*12.+noise(wood*.6)*11.);base*=.73+.36*band+.06*vein;rough=.58+.20*band;spec=.055;bump=.0024*(band-.5);}
else if(leaf){float micro=.5+(fbm(surf*130.)-.5)*(1.-smoothstep(.4,1.4,length(fwidth(surf*130.))));base*=.78+.31*grain+.11*micro;rough=.49+.18*grain;spec=.045;bump=.0006*(micro-.5);}
else if(m==6.){base*=.74+.38*grain;rough=.94;}
else if(m==8.){float grooves=fbm(vec2((pos.x+pos.z*.85)*37.,pos.y*2.8));base*=.55+.65*grooves+.17*grain;rough=.96;bump=.008*(grooves-.5);}
else if(m==9.){rough=.38;spec=.18;base*=.91+.14*grain;}
else if(m==14.){float weave=noise(surf*210.);float aa=1.-smoothstep(.35,1.,length(fwidth(surf*210.)));base*=.92+.10*low+.045*(weave-.5)*aa;rough=.91;spec=.035;bump=.00035*weave;}else if(m==15.){base*=.95+.08*low;rough=.56;spec=.035;bump=.00015*(grain-.5);}else if(m==16.){base*=.85+.18*grain;rough=.67;spec=.045;}else if(m==13.){float ring=sin(pos.y*310.)*.5+.5;base*=.85+.15*grain+.06*ring;rough=.90;bump=.0018*grain;}else if(m==12.){vec2 pe=cell(surf*28.);base*=.63+.48*pe.y+.22*grain;base*=mix(.57,1.,smoothstep(.02,.16,pe.x));bump=.009*smoothstep(.02,.16,pe.x);rough=.98;}else if(m==10.){rough=.31;spec=.04;base*=.95+.07*grain;}else if(m==11.){base*=.69+.32*grain+.15*fbm(surf*22.);rough=.95;bump=.002*(grain-.5);}
vec3 dpdx=dFdx(pos),dpdy=dFdy(pos),r1=cross(dpdy,N),r2=cross(N,dpdx);float det=dot(dpdx,r1);if(abs(det)>1e-8&&abs(bump)>0.000001){vec3 grad=sign(det)*(dFdx(bump)*r1+dFdy(bump)*r2);N=normalize(abs(det)*N-grad);}vec3 q=sp.xyz/sp.w*.5+.5;float sh=vis(q,N);float sky=max(N.y*.5+.5,0.);vec3 ambient=mix(vec3(.16,.14,.11),vec3(.32,.39,.49),sky);float direct=max(dot(N,sun),0.);if(leaf){direct=abs(dot(N,sun))*.58+.24;ambient+=vec3(.10,.12,.035);}float occ=mix(.76,1.,smoothstep(0.,.7,pos.y));vec2 auv=(pos.xz+vec2(13.,11.5))/vec2(26.,23.);if(all(greaterThanEqual(auv,vec2(0.)))&&all(lessThanEqual(auv,vec2(1.))))occ*=mix(texture(aoTex,auv).r,1.,smoothstep(.1,1.1,pos.y));vec3 sunlight=sunColor;vec3 lit=base*(ambient*occ+sunlight*direct*(.13+.87*sh));if(leaf)lit+=base*vec3(.42,.48,.13)*max(-dot(wN,sun),0.)*(.24+.76*sh);
vec3 H=normalize(sun+V);float ndh=max(dot(N,H),0.),ndv=max(dot(N,V),.001),ndl=max(dot(N,sun),.001),vdh=max(dot(V,H),0.);float a=max(rough*rough,.025),a2=a*a,den=ndh*ndh*(a2-1.)+1.;float D=a2/(3.14159*den*den);float k=(rough+1.)*(rough+1.)/8.;float G=(ndv/(ndv*(1.-k)+k))*(ndl/(ndl*(1.-k)+k));vec3 F0=m==9.?mix(vec3(.04),base,.65):vec3(spec);vec3 F=F0+(1.-F0)*pow(1.-vdh,5.);lit+=sunlight*F*D*G/(4.*ndv*ndl+.001)*ndl*sh;if(pos.y<1.6&&m!=7.){vec2 lamps[7]=vec2[7](vec2(2.6,8.2),vec2(-1.8,6.2),vec2(1.4,1.8),vec2(-1.1,-4.3),vec2(5.3,-3.8),vec2(10.,5.7),vec2(-7.,-7.1));float nearest=100.;for(int i=0;i<7;i++)nearest=min(nearest,length(pos.xz-lamps[i]));float glow=pow(max(1.-nearest/1.3,0.),2.)*max(1.-abs(pos.y-.85)/1.2,0.);lit+=base*vec3(.16,.105,.045)*glow;}if(m==7.)lit=base*1.8;float fog=1.-exp(-pow(length(eye-pos)*.013,2.));lit=mix(lit,vec3(.60,.70,.77),fog*.62);lit*=exposure;lit=clamp((lit*(2.51*lit+.03))/(lit*(2.43*lit+.59)+.14),0.,1.);vec3 srgb=pow(max(lit,vec3(0)),vec3(1./2.2));frag=vec4(srgb,1.);}`;
const dp=program(`#version 300 es\nlayout(location=0)in vec3 p;uniform mat4 vp,model;void main(){gl_Position=vp*model*vec4(p,1.);}`,`#version 300 es\nprecision mediump float;void main(){}`),pr=program(vs,fs);const skyProg=program(`#version 300 es
out vec2 uv;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p*2.-1.;gl_Position=vec4(uv,0.,1.);}`,`#version 300 es
precision highp float;in vec2 uv;out vec4 frag;uniform vec3 fwd,right,up,sunDir;uniform float warmth;uniform float aspect;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}void main(){vec3 d=normalize(fwd+.495*(uv.x*aspect*right+uv.y*up));float h=max(d.y,0.);vec3 col=mix(vec3(.85,.87,.84),vec3(.31,.57,.80),pow(h,.42));float sd=max(dot(d,sunDir),0.);col=mix(col,mix(vec3(.91,.66,.39),vec3(.37,.55,.76),pow(h,.38)),warmth*(1.-h*.6));col+=vec3(.16,.10,.025)*pow(sd,12.);col=mix(col,vec3(1.,.96,.80),smoothstep(.9995,.99985,sd));if(h>.035){vec2 p=d.xz/(h+.22)*2.5;float a=n(p)*.55+n(p*2.1)*.27+n(p*5.3)*.18;float cloud=smoothstep(.55,.76,a)*smoothstep(.035,.23,h)*.56;col=mix(col,vec3(.93,.94,.93),cloud);}frag=vec4(col,1.);}`);const skyVAO=gl.createVertexArray();
function drawSky(eye,center,aspect){let f=norm(sub(center,eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f);gl.disable(gl.DEPTH_TEST);gl.useProgram(skyProg);gl.uniform3fv(gl.getUniformLocation(skyProg,'fwd'),f);gl.uniform3fv(gl.getUniformLocation(skyProg,'right'),r);gl.uniform3fv(gl.getUniformLocation(skyProg,'up'),u);gl.uniform3fv(gl.getUniformLocation(skyProg,'sunDir'),sun);gl.uniform1f(gl.getUniformLocation(skyProg,'warmth'),ambience.warmth);gl.uniform1f(gl.getUniformLocation(skyProg,'aspect'),aspect);gl.bindVertexArray(skyVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);}
function mesh(data,dynamic=false){let vao=gl.createVertexArray(),buf=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12)}return {vao,buf,count:data.length/10}}const scene=mesh(staticData),moving=mesh(new Float32Array(0),true);const rideMeshes=rideData.map(ride=>({...ride,mesh:mesh(ride.data)}));function shadowTarget(size){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow framebuffer incomplete');gl.bindFramebuffer(gl.FRAMEBUFFER,null);return {tex,fb,size};}const staticShadow=shadowTarget(shadowSize),dynamicShadow=shadowTarget(1024);const aoTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,aoTex);const aoN=128,aoBytes=new Uint8Array(aoN*aoN);for(let j=0;j<aoN;j++)for(let i=0;i<aoN;i++){let x=(i+.5)/aoN*26-13,z=(j+.5)/aoN*23-11.5,occ=1;for(let o of coll){let d=Math.max(0,Math.hypot(x-o.x,z-o.z)-o.r*.48);occ*=1-.32*Math.exp(-d*d/(.16+o.r*.25));}let edge=Math.min(13-Math.abs(x),11.5-Math.abs(z));occ*=1-.25*Math.exp(-edge*edge/.14);aoBytes[j*aoN+i]=Math.round(Math.max(.48,occ)*255);}gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,aoN,aoN,0,gl.RED,gl.UNSIGNED_BYTE,aoBytes);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.enable(gl.DEPTH_TEST);gl.clearColor(.76,.84,.90,1);
function loc(p,name){return gl.getUniformLocation(p,name)}
const uniforms={vp:loc(pr,'vp'),light:loc(pr,'lightVP'),eye:loc(pr,'eye'),sun:loc(pr,'sun'),shadow:loc(pr,'shadow'),dynShadow:loc(pr,'dynShadow'),shadowSize:loc(pr,'shadowSize'),ao:loc(pr,'aoTex'),depth:loc(dp,'vp'),breeze:loc(pr,'breeze'),sunColor:loc(pr,'sunColor'),exposure:loc(pr,'exposure')};
const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const modelLocations=new Map([[pr,loc(pr,'model')],[dp,loc(dp,'model')]]);
function draw(m,prog=pr,model=identity){gl.uniformMatrix4fv(modelLocations.get(prog),false,model);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count)}

const rideAngles={rider:0,seesaw:0},rideVelocity={rider:0,seesaw:0};
function stepRides(dt){const count=Math.max(1,Math.ceil(dt*120)),h=dt/count;for(let j=0;j<count;j++)for(const kind of ['rider','seesaw']){const active=activity&&activity.o.kind===kind,target=active?Math.sin(activity.time*(kind==='rider'?4.8:1.9))*(kind==='rider'?.10:.13):0,omega=kind==='rider'?6:3.6;rideVelocity[kind]+=(omega*omega*(target-rideAngles[kind])-2*.72*omega*rideVelocity[kind])*h;rideAngles[kind]=clamp(rideAngles[kind]+rideVelocity[kind]*h,-.2,.2);}}
function drawRides(prog){for(const ride of rideMeshes){let a=rideAngles[ride.kind]||0,c=Math.cos(a),s=Math.sin(a),[x,y,z]=ride.pivot,m;if(ride.kind==='rider')m=new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,y-c*y+s*z,z-s*y-c*z,1]);else m=new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,x-c*x+s*y,y-s*x-c*y,0,1]);draw(ride.mesh,prog,m);}}

function shadowPass(target,mesh){gl.bindFramebuffer(gl.FRAMEBUFFER,target.fb);gl.viewport(0,0,target.size,target.size);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(dp);gl.uniformMatrix4fv(uniforms.depth,false,light);draw(mesh,dp);if(target===dynamicShadow)drawRides(dp);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}shadowPass(staticShadow,scene);
// Articulated walkers, local coordinates face negative z.
const player={x:0,z:8.8,a:0,phase:0,speed:0,shirt:color('#e8e1d4'),pants:color('#33434d'),skin:color('#78503a')};function human(p,time){
 const ca=Math.cos(p.a),sa=Math.sin(p.a),seated=!!p.sit,b=seated?.30:0,lean=p.lean||0,cl=Math.cos(lean),sl=Math.sin(lean),pivot=seated?.60:.90;
 const pace=clamp((p.speed||0)/1.9,0,1.8),phase=p.phase||0,bob=seated?0:Math.abs(Math.sin(phase))*.012*Math.min(pace,1),breath=Math.sin(time*.0016+(p.seed||0))*.003;
 const bodyHeight = p.height || 1, bodyWidth = p.build || 1;
 function T(x,y,z){
  const seatHeight = .9;
  const stature = seated ? Math.max(0,y-seatHeight)*(bodyHeight-1) : y*(bodyHeight-1);
  const Y=y+stature-b-pivot,Z=z*bodyWidth,yy=Y*cl-Z*sl+pivot,zz=Y*sl+Z*cl;
  return [p.x+x*bodyWidth*ca+zz*sa,yy+siteY(p.x,p.z)+(p.lift||0),p.z-x*bodyWidth*sa+zz*ca];
 }
 function E(x,y,z,rx,ry,rz,c,m=0,N=10,K=6){let before=geom.length;ell(x,y,z,rx,ry,rz,c,m,N,K);for(let i=before;i<geom.length;i+=10){let v=T(geom[i],geom[i+1],geom[i+2]),nx=geom[i+3],ny=geom[i+4],nz=geom[i+5],yy=ny*cl-nz*sl,zz=ny*sl+nz*cl;geom[i]=v[0];geom[i+1]=v[1];geom[i+2]=v[2];geom[i+3]=nx*ca+zz*sa;geom[i+4]=yy;geom[i+5]=-nx*sa+zz*ca;}}
 function L(a,b,r1,r2,c,m=0,N=10){cylinder(T(...a),T(...b),r1,r2,c,m,N);}
 const cloth=p.shirt,trousers=p.pants,skin=p.skin,hair=color('#25221e'),shoe=color('#33312d');
 E(0,1.20+bob+breath,0,.211,.272,.118,cloth,14,12,8);
 E(0,(seated?.927:.966)+bob,0,.168,.145,.123,trousers,14,12,7);
 L([0,1.40+bob,0],[0,1.555+bob,0],.057,.054,skin,15,12);
 for(let side of [-1,1]){L([side*.025,1.47+bob,-.045],[side*.084,1.414+bob,-.103],.018,.008,mul(cloth,.82),14,8);}
 L([0,1.405+bob,-.119],[0,1.29+bob,-.127],.006,.004,mul(cloth,.65),14,6);
 for(let y of [1.38,1.33])E(0,y+bob,-.132,.0045,.0045,.003,color('#bfb8a4'),9,6,4);
 const headTurn=(p.look||0)+Math.sin(time*.00033+(p.seed||0))*(seated?.12:.035),hc=Math.cos(headTurn),hs=Math.sin(headTurn);
 function H(x,y,z,rx,ry,rz,c,m=15,N=10,K=6){E(x*hc+z*hs,y+bob,-x*hs+z*hc,rx,ry,rz,c,m,N,K);}
 H(0,1.644,-.007,.105,.138,.103,skin,15,14,10);
 H(0,1.591,-.009,.084,.067,.084,mul(skin,.96),15,12,7);
 if (p.hairStyle === 'hat') {
  const cap = color('#69715a');
  H(0,1.72,.009,.113,.072,.108,cap,14,12,8);
  H(0,1.706,-.090,.099,.010,.092,cap,14,12,5);
 } else {
  H(0,1.719,.007,.106,p.hairStyle==='cropped'?.056:.072,.101,hair,16,12,8);
  H(0,1.742,.013,.094,p.hairStyle==='cropped'?.037:.047,.089,hair,16,12,7);
  if (p.hairStyle === 'bun') H(0,1.699,.105,.052,.048,.049,hair,16,10,7);
 }
 for(let side of [-1,1]){
  H(side*.104,1.644,.002,.018,.033,.022,skin,15,8,5);
  H(side*.111,1.642,-.011,.008,.018,.009,mul(skin,.72),15,7,4);
  H(side*.040,1.669,-.098,.016,.007,.006,color('#b7aa96'),15,8,5);
  H(side*.040,1.669,-.104,.005,.005,.003,color('#24211d'),0,7,4);
  H(side*.040,1.685,-.098,.020,.004,.004,hair,16,7,4);
  H(side*.016,1.632,-.112,.009,.008,.011,mul(skin,.89),15,7,4);
 }
 H(0,1.646,-.108,.013,.025,.021,skin,15,9,6);
 H(0,1.607,-.099,.025,.004,.009,color('#5b342b'),15,9,4);
 H(0,1.599,-.096,.023,.004,.007,mul(skin,.85),15,9,4);
 for(let side of [-1,1]){
  const cycle=phase+(side===1?0:Math.PI),swing=Math.sin(cycle)*.27*Math.min(pace,1.4);
  let elbow=[side*.255,1.105+bob,-swing*.55],hand=[side*.252,.88+bob,-swing];
  if(seated){elbow=[side*.235,1.08,-.13];hand=[side*.145,.91,-.34];if(p.pose==='swing'){elbow=[side*.23,1.20,-.11];hand=[side*.23,1.49,-.015];}if(p.pose==='rider'){elbow=[side*.24,1.06,-.13];hand=[side*.27,.85,-.27];}}
  L([side*.188,1.381+bob,0],elbow,.075,.054,cloth,14,10);
  L(elbow,hand,.049,.032,skin,15,10);
  E(...elbow,.054,.052,.050,cloth,14,8,5);
  E(...hand,.036,.056,.030,skin,15,9,6);
  E(hand[0]-side*.027,hand[1]+.007,hand[2]-.017,.014,.027,.015,skin,15,7,5);
  const hip=[side*.092,.906+bob-Math.max(0,pace-1)*.065,0];let knee,foot;
  if(seated){knee=[side*.11,.84,-.34];foot=p.pose==='slide'?[side*.11,.87,-.69]:[side*.11,.39,-.40];}
  else{
   const progress = ((cycle/(Math.PI*2))%1+1)%1;
   const planted = .62;
   const stride = (.10+.16*Math.min(pace,1.65))*Math.min(pace*1.65,1)*(p.stride||1);
   const swingProgress = clamp((progress-planted)/(1-planted),0,1);
   const forward = progress < planted ? 2*progress/planted-1 : Math.cos(swingProgress*Math.PI);
   const lift = progress < planted ? 0 : Math.sin(swingProgress*Math.PI)*.12*Math.min(pace*1.4,1.5);
   foot=[side*.10,.068+lift,forward*stride];
   const dy=foot[1]-hip[1],dz=foot[2],distance=Math.min(.858,Math.hypot(dy,dz)),bend=Math.sqrt(Math.max(0,.435*.435-distance*distance/4)),length=Math.hypot(dy,dz)||1;
   knee=[side*.105,(hip[1]+foot[1])/2-dz/length*bend,foot[2]/2+dy/length*bend];
  }
  L(hip,knee,.082,.059,trousers,14,11);E(...knee,.059,.061,.057,trousers,14,9,6);L(knee,foot,.057,.039,trousers,14,10);
  E(foot[0],foot[1]-.018,foot[2]-.043,.066,.045,.123,shoe,0,12,6);
  E(foot[0],foot[1]-.048,foot[2]-.045,.067,.012,.125,color('#b4ae9d'),10,10,4);
  for(let j=0;j<3;j++)L([foot[0]-.026,foot[1]+.011,foot[2]-.055-j*.015],[foot[0]+.026,foot[1]+.011,foot[2]-.055-j*.015],.002,.002,color('#a7a397'),14,4);
 }
}
// The visitor model is built from continuous profiles across anatomical landmarks.
// The player rig above still handles the interactive seats and equipment poses.
function drawVisitor(person,time,eye) {
  if (!window.ParkPeople) { human(person,time); return; }
  const size=person.stature/1.77;
  const {shoulder,waist,hip:hipWidth,chest,shirt,pants,skin,hairStyle}=person;
  const distance=Math.hypot(person.x-eye[0],person.z-eye[2]);
  const segments=distance<5?16:distance<11?12:8;
  const timeSeconds=time*.001;
  const gaze=person.look||0;
  const phase=person.phase||0, weight=person.gait?.weight||0;
  const ca=Math.cos(person.a),sa=Math.sin(person.a);
  const base=surfaceY(person.x,person.z);
  const torsoYaw=Math.sin(phase)*.090*weight;
  const hipYaw=-Math.sin(phase)*.063*weight;
  const sideShift=Math.sin(phase)*.020*weight;
  const breath=Math.sin(timeSeconds*1.65+person.seed)*.004;

  function rotateY([x,y,z],angle) {
    const c=Math.cos(angle),s=Math.sin(angle);
    return [x*c+z*s,y,z*c-x*s];
  }
  function place([x,y,z]) { return [person.x+x*ca+z*sa,base+y,person.z+z*ca-x*sa]; }
  function normal([x,y,z]) { return [x*ca+z*sa,y,z*ca-x*sa]; }
  function upper(v) {
    const turn=rotateY(v,torsoYaw);
    turn[0]+=sideShift;
    return turn;
  }

  function shell(rows, tint, material, transform=place, turnNormal=normal, sides=segments) {
    const rings=rows.map(([centre,width,depth],i)=>{
      const axis=norm(sub(rows[Math.min(i+1,rows.length-1)][0],rows[Math.max(i-1,0)][0]));
      const right=norm(sub([1,0,0],mul(axis,axis[0])));
      const front=cross(axis,right);
      const delta=sub(rows[Math.min(i+1,rows.length-1)][0],rows[Math.max(i-1,0)][0]);
      const length=Math.max(.001,Math.hypot(...delta));
      const dw=(rows[Math.min(i+1,rows.length-1)][1]-rows[Math.max(i-1,0)][1])/length;
      const dd=(rows[Math.min(i+1,rows.length-1)][2]-rows[Math.max(i-1,0)][2])/length;
      return Array.from({length:sides},(_,j)=>{
        const a=j*2*Math.PI/sides, c=Math.cos(a), s=Math.sin(a);
        const position=add(centre,add(mul(right,c*width),mul(front,s*depth)));
        const radial=add(mul(right,c/Math.max(.004,width)),mul(front,s/Math.max(.004,depth)));
        const n=norm(sub(norm(radial),mul(axis,dw*c*c+dd*s*s)));
        return [transform(position),turnNormal(n)];
      });
    });
    for (let i=1;i<rings.length;i++) for (let j=0;j<sides;j++) {
      const next=(j+1)%sides;
      const [a,na]=rings[i-1][j], [b,nb]=rings[i-1][next];
      const [c,nc]=rings[i][next], [d,nd]=rings[i][j];
      tri(a,b,c,tint,material,[na,nb,nc]);
      tri(a,c,d,tint,material,[na,nc,nd]);
    }
  }

  function oval(centre, rx, ry, rz, tint, material, transform=place, turnNormal=normal, n=10, k=6) {
    const start=geom.length;
    ell(...centre,rx,ry,rz,tint,material,n,k);
    for (let i=start;i<geom.length;i+=10) {
      const point=transform([geom[i],geom[i+1],geom[i+2]]);
      const direction=turnNormal([geom[i+3],geom[i+4],geom[i+5]]);
      for (let j=0;j<3;j++) { geom[i+j]=point[j]; geom[i+3+j]=direction[j]; }
    }
  }
  const topPlace = point => place(upper(point));
  const topNormal = point => normal(rotateY(point,torsoYaw));

  function footTarget(side) {
    const target=person.gait?.foot(side);
    if (!target) return { ankle:[side*hipWidth*.57,.083*size,person.sit?-.46*size:0], pitch:0, turn:side*.06 };
    const [x,,z]=rotateY([target.x-person.x,0,target.z-person.z],-person.a);
    const pitch=target.pitch;
    const pivot=(.078*Math.cos(pitch)+Math.max(.066*Math.sin(pitch),-.17*Math.sin(pitch)))*size;
    return { ankle:[x,target.y-base+pivot,z],pitch,turn:wrapAngle(target.yaw-person.a) };
  }
  const feet=[footTarget(-1),footTarget(1)];
  const thigh=.431*size, shin=.428*size;
  let pelvis=(person.sit?.584:.882)*size+(.012-.012*Math.cos(phase*2))*weight;
  if (!person.sit) {
    for (const [i,foot] of feet.entries()) {
      const side=i===0?-1:1;
      const horizontal=Math.hypot(foot.ankle[0]-side*hipWidth*.55,foot.ankle[2]);
      const reachable=Math.sqrt(Math.max(.20,(thigh+shin-.006)**2-horizontal**2));
      pelvis=Math.min(pelvis,foot.ankle[1]+reachable);
    }
  }
  const rise=pelvis-.882*size;
  const y = height => height*size+rise;
  const hipPlace=point=>place(rotateY(point,hipYaw));
  const hipNormal=point=>normal(rotateY(point,hipYaw));
  shell([[[0,pelvis-.105,.010],hipWidth*.67,.082],[[0,pelvis-.043,.012],hipWidth,.117],
        [[0,pelvis+.068,.008],hipWidth*.98,.113],[[0,pelvis+.112,.003],waist,.102]],pants,14,hipPlace,hipNormal);
  shell([[[0,y(.947),.006],hipWidth*.99,.110],[[0,y(1.02),.006],hipWidth*.95,.113],
        [[0,y(1.10),.002],waist,.101],[[0,y(1.20),.006],waist*1.05,chest*.93],
        [[0,y(1.29),.006],shoulder*.94,chest+breath],[[0,y(1.37),.012],shoulder,chest*.91],
        [[0,y(1.425),.001],shoulder*.91,chest*.73],[[0,y(1.468),-.010],.098*size,.064*size],
        [[0,y(1.474),-.013],.054*size,.045*size]],shirt,14,topPlace,topNormal);
  const collar=mul(shirt,.72);
  shell([[[0,y(1.470),-.008],.056*size,.050*size],[[0,y(1.490),-.008],.055*size,.046*size]],collar,14,topPlace,topNormal);
  shell([[[0,y(1.48),-.009],.049*size,.044*size],[[0,y(1.54),-.011],.046*size,.045*size],
        [[0,y(1.57),-.015],.049*size,.049*size]],skin,15,topPlace,topNormal);
  if (person.shirtStyle==='placket' && segments>=12) {
    for (const height of [1.29,1.34,1.39]) {
      oval([0,y(height),-chest*.92],.003,.003,.002,mul(shirt,1.5),9,topPlace,topNormal,6,4);
    }
  }

  const headTurn=gaze+Math.sin(timeSeconds*.42+person.seed)*.037;
  const headPlace=point=>topPlace(rotateY(point,headTurn));
  const headNormal=point=>topNormal(rotateY(point,headTurn));
  const headColour=color(hairStyle==='hat'?'#463e32':'#201c19');
  const faceScale=person.faceWidth;
  const jawScale=person.jawWidth;
  const noseScale=person.noseWidth;
  const faceRows = [
    [1.537,-.043,.041*jawScale,.034],[1.563,-.009,.066*jawScale,.065],[1.592,.004,.078*jawScale,.083],
    [1.620,.008,.087,.093],[1.650,.014,.086,.094],[1.681,.012,.085,.094],
    [1.714,.015,.075,.086],[1.744,.014,.047,.062],[1.758,.013,.009,.012],
  ];
  shell(faceRows.map(([height,z,width,depth])=>[[0,y(height),z*size],width*size*faceScale,depth*size]),skin,15,headPlace,headNormal);
  const detail=(x,h,z,w,dy,d,tint,material=15,n=9,k=6)=>oval([x*size,y(h),z*size],w*size,dy*size,d*size,tint,material,headPlace,headNormal,n,k);
  if (hairStyle==='hat') {
    const cap=color('#6c7564');
    detail(0,1.717,.012,.092,.058,.096,cap,14);
    detail(0,1.695,-.078,.087,.009,.078,cap,14);
  } else {
    const hairRings=Array.from({length:7},(_,i)=>Array.from({length:segments+4},(_,j)=>{
      const angle=j*2*Math.PI/(segments+4);
      const front=-Math.sin(angle);
      const hairline=1.43-.34*front+(hairStyle==='bun'?.055:0)+.035*Math.sin(angle*4);
      const latitude=hairline*i/6;
      const direction=[Math.cos(angle)*Math.sin(latitude),Math.cos(latitude),Math.sin(angle)*Math.sin(latitude)];
      const texture=(hairStyle==='bun'?.001:.0023)*Math.sin(j*2.13+i*1.6);
      const width=(.095*faceScale+texture)*size, height=(.118+texture)*size, depth=(.110+texture)*size;
      return [
        headPlace([direction[0]*width,y(1.650)+direction[1]*height,.014*size+direction[2]*depth]),
        headNormal(norm([direction[0]/width,direction[1]/height,direction[2]/depth])),
      ];
    }));
    for (let i=1;i<hairRings.length;i++) for (let j=0;j<hairRings[i].length;j++) {
      const next=(j+1)%hairRings[i].length;
      const [a,na]=hairRings[i-1][j], [b,nb]=hairRings[i-1][next];
      const [c,nc]=hairRings[i][next], [d,nd]=hairRings[i][j];
      const shade=mul(headColour,1+.12*Math.sin(j*2.13+i*.67));
      tri(a,b,c,shade,16,[na,nb,nc]);
      tri(a,c,d,shade,16,[na,nc,nd]);
    }
    if (hairStyle==='bun') {
      detail(0,1.723,.109,.043,.043,.047,headColour,16,12,8);
      detail(0,1.715,.083,.051,.033,.036,mul(headColour,1.13),16);
    }
  }
  const blinkCycle=(timeSeconds+person.seed*.83)%4.1;
  const eyeHeight=blinkCycle<.14?.0032+.002*Math.cos(blinkCycle/.14*Math.PI*2):.0052;
  for (const side of [-1,1]) {
    detail(side*.088*faceScale,1.637,.009,.015,.026,.020,skin);
    if (segments<12) continue;
    detail(side*.093*faceScale,1.633,-.002,.006,.013,.007,mul(skin,.75));
    detail(side*.034,1.659,-.069,.018,.008,.007,mul(skin,.91));
    detail(side*.034,1.655,-.072,.012,eyeHeight,.005,color('#9e9485'));
    detail(side*.033+gaze*.004,1.655,-.076,.0046,eyeHeight*.95,.0025,headColour,16,7,5);
    detail(side*.036,1.673,-.071,.016,.0033,.004,headColour,16,8,4);
    detail(side*.013*noseScale,1.621,-.091,.006,.004,.005,mul(skin,.84),15,7,5);
  }
  detail(0,1.639,-.080,.010*noseScale,.019,.015,skin);
  detail(0,1.625,-.095,.012*noseScale,.009,.013,skin);
  if (segments>=12) {
    detail(0,1.596,-.080,.019,.0045,.007,mul(skin,.62));
    detail(0,1.590,-.079,.016,.0035,.005,mul(skin,.83));
  }

  for (const [i,side] of [-1,1].entries()) {
    const armPhase=phase+(i===0?0:Math.PI);
    const armLength=person.armLength;
    const shoulderJoint=[side*shoulder*.91,y(1.397),.006];
    const swing=Math.cos(armPhase)*.32*weight;
    const forearmAngle=swing-.14-Math.max(0,-swing)*.35;
    let elbow=add(shoulderJoint,[side*.035,-Math.cos(swing)*armLength*.49,Math.sin(swing)*armLength*.49]);
    let wrist=add(elbow,[side*.007,-Math.cos(forearmAngle)*armLength*.45,Math.sin(forearmAngle)*armLength*.45]);
    if (person.sit) {
      elbow=[side*(shoulder+.012),y(1.12),-.066];
      wrist=[side*hipWidth*.68,pelvis+.032,-.276*size];
    }
    const cuff=mix(shoulderJoint,elbow,person.shirtStyle==='long'?.94:.65);
    const forearm=mix(elbow,wrist,.43);
    const armSize=size*person.limbWidth;
    shell([[shoulderJoint,.054*armSize,.060*armSize],[mix(shoulderJoint,cuff,.42),.059*armSize,.056*armSize],
           [cuff,.041*armSize,.044*armSize]],shirt,14,topPlace,topNormal);
    shell([[cuff,.039*armSize,.039*armSize],[elbow,.037*armSize,.039*armSize],
           [forearm,.039*armSize,.036*armSize],[wrist,.027*armSize,.023*armSize]],skin,15,topPlace,topNormal);
    const handAxis=norm(sub(wrist,elbow));
    const palm=add(wrist,mul(handAxis,.042*size));
    const fingertips=add(wrist,mul(handAxis,.086*size));
    shell([[wrist,.026*armSize,.023*armSize],[palm,.033*armSize,.018*armSize],
           [fingertips,.016*armSize,.008*armSize]],skin,15,topPlace,topNormal,Math.max(8,segments-4));
    if (segments>=12) oval([palm[0]-side*.021*size,palm[1]+.008*size,palm[2]-.014*size],.010*size,.023*size,.010*size,skin,15,topPlace,topNormal,7,5);

    const foot=feet[i];
    const hip=rotateY([side*hipWidth*.55+sideShift*.28,pelvis,0],hipYaw);
    const {knee,ankle}=ParkPeople.solveKnee(hip,foot.ankle,thigh,shin);
    const leg=size*person.limbWidth;
    shell([[hip,.081*leg,.092*leg],[mix(hip,knee,.34),.079*leg,.074*leg],
           [mix(hip,knee,.73),.062*leg,.059*leg],[knee,.049*leg,.052*leg],
           [mix(knee,ankle,.39),.052*leg,.054*leg],[mix(knee,ankle,.78),.038*leg,.034*leg],
           [ankle,.034*leg,.034*leg]],pants,14);
    const cp=Math.cos(foot.pitch),sp=Math.sin(foot.pitch);
    function shoeRotation([x,y,z]) { return rotateY([x,y*cp-z*sp,y*sp+z*cp],foot.turn); }
    const shoeAt=point=>place(add(foot.ankle,shoeRotation(point)));
    const shoeNormal=point=>normal(shoeRotation(point));
    oval([0,-.035*size,-.048*size],.053*size,.039*size,.116*size,person.footwear,10,shoeAt,shoeNormal,segments,6);
    oval([0,-.065*size,-.049*size],.055*size,.012*size,.117*size,color('#c1b8a3'),10,shoeAt,shoeNormal,segments,5);
  }
}

const physics=new ParkPhysics({x:player.x,z:player.z,groundHeight:surfaceY,canOccupy:can});let wasActivity=false;const keys={};let yaw=0,pitch=.22,mode=0,started=true,orbitDistance=4.5,aerialDistance=25,camDist=4.5;let drag=false,lastX=0,lastY=0;
function orient(dx,dy){yaw=((yaw-dx)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);pitch=clamp(pitch+dy,mode===2?.18:-1.48,1.48)}function nextMode(){mode=(mode+1)%3;document.getElementById('camera').value=String(mode);pitch=mode===2?.86:mode===1?0:.22;camDist=orbitDistance;}
cv.addEventListener('dblclick',()=>{if(matchMedia('(pointer:fine)').matches&&!document.pointerLockElement)try{let p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}});
window.addEventListener('keydown',e=>{if(e.target.closest?.('button,input,select,dialog'))return;let k=e.key.toLowerCase();keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k==='c'&&!e.repeat)nextMode();if(k==='e'&&!e.repeat)interact();if(k===' '&&!e.repeat){if(activity)leaveActivity();else physics.jump();}if(k==='escape'){if(activity)leaveActivity();else hopGame=null;}});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);window.addEventListener('blur',()=>{for(let k in keys)keys[k]=false;drag=false});document.addEventListener('mousemove',e=>{if(document.pointerLockElement===cv)orient(e.movementX*.0024,e.movementY*.0024)});cv.addEventListener('pointerdown',e=>{if(!document.pointerLockElement){drag=true;lastX=e.clientX;lastY=e.clientY;cv.setPointerCapture(e.pointerId)}});cv.addEventListener('pointermove',e=>{if(drag&&!document.pointerLockElement){orient((e.clientX-lastX)*.004,(e.clientY-lastY)*.004);lastX=e.clientX;lastY=e.clientY}});cv.addEventListener('pointerup',()=>drag=false);cv.addEventListener('pointercancel',()=>drag=false);cv.addEventListener('wheel',e=>{e.preventDefault();if(mode===2)aerialDistance=clamp(aerialDistance*Math.exp(e.deltaY*.001),7,35);else orbitDistance=clamp(orbitDistance*Math.exp(e.deltaY*.001),1.3,9);},{passive:false});for(let b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true};b.onpointerup=b.onpointercancel=()=>keys[b.dataset.key]=false}document.getElementById('touchUse').onclick=()=>interact();document.getElementById('touchJump').onclick=()=>physics.jump();document.getElementById('touchView').onclick=()=>nextMode();
// Only proximity interactions, no score, missions, start screen or permanent HUD.
let activity=null;
const objects=benchSites.map(([x,z,a])=>({kind:'bench',x,z,a,label:'S’asseoir',reach:1.6}));
const {hopscotch, puzzle, swings, rider, slide, entry} = PARK_LAYOUT.play;
objects.push({kind:'slide',x:slide.x,z:slide.accessZ,a:Math.PI,label:'Faire du toboggan',reach:1.35},
 {kind:'rider',x:rider.x,z:rider.z,a:0,label:'Monter sur le jeu à ressort',reach:1.35});
const swingSeats = swings.map((swing, i) => ({...swing, kind:'swing', a:0, reach:.92,
 label:'Monter sur la balançoire '+(i+1), angle:0, velocity:0}));
objects.push(...swingSeats);
if (puzzle) objects.push({kind: 'puzzle', x: puzzle.x, z: puzzle.z+.75, label: 'Jouer au morpion', reach: .85});
if (hopscotch) objects.push({kind: 'hopscotch', x: hopscotch.x, z: hopscotch.z, label: 'Commencer la marelle', reach: .9});
let hopGame = null;
let hopMessageUntil = 0;

function updateHopscotch(groundedBeforeStep) {
  if (!hopGame) return;
  const [left,top,right,bottom] = hopscotch.bounds;
  const approach = hopGame.next === 0 ? .65 : .25;
  if (player.x<left-.25 || player.x>right+approach || player.z<top-.25 || player.z>bottom+.25) {
    hopGame = null;
    return;
  }
  if (groundedBeforeStep || !physics.grounded) return;
  const [x,z] = hopscotch.tiles[hopGame.next];
  if (Math.abs(player.x-x)>.34 || Math.abs(player.z-z)>.34) return;
  hopGame.next++;
  if (hopGame.next === hopscotch.tiles.length) {
    hopMessageUntil = performance.now()+3500;
    hopGame = null;
  }
}

const puzzleDialog = document.getElementById('puzzleDialog');
const puzzleStatus = document.getElementById('puzzleStatus');
const puzzleCells = [...document.querySelectorAll('#puzzleBoard button')];
const winningLines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let board, turn, gameOver;
function drawPuzzle() {
  puzzleCells.forEach((cell, index) => {
    cell.textContent = board[index];
    cell.setAttribute('aria-label', 'Case '+(index+1)+', '+(board[index] || 'vide'));
    cell.setAttribute('aria-disabled', String(gameOver || !!board[index]));
  });
}
function resetPuzzle() {
  board = Array(9).fill('');
  turn = '×';
  gameOver = false;
  puzzleStatus.textContent = 'Aux croix de jouer.';
  drawPuzzle();
}
puzzleCells.forEach((cell,index) => cell.onclick = () => {
  if (gameOver || board[index]) return;
  board[index] = turn;
  if (winningLines.some(line => line.every(square => board[square] === turn))) {
    gameOver = true;
    puzzleStatus.textContent = turn === '×' ? 'Les croix gagnent.' : 'Les ronds gagnent.';
  } else if (board.every(Boolean)) {
    gameOver = true;
    puzzleStatus.textContent = 'Match nul.';
  } else {
    turn = turn === '×' ? '○' : '×';
    puzzleStatus.textContent = turn === '×' ? 'Aux croix de jouer.' : 'Aux ronds de jouer.';
  }
  drawPuzzle();
});
if (puzzleDialog) {
  document.getElementById('puzzleReset').onclick = resetPuzzle;
  document.getElementById('puzzleClose').onclick = () => puzzleDialog.close();
  puzzleDialog.addEventListener('close', () => cv.focus({preventScroll:true}));
}

function nearest(){let best=null,dist=Infinity;for(let o of objects){let d=Math.hypot(player.x-o.x,player.z-o.z);if(d<o.reach&&d<dist){dist=d;best=o;}}return best;}
function interact(){
 if (activity) { leaveActivity(); return; }
 if (hopGame) { hopGame = null; return; }
 const o = nearest();
 if (!o) return;
 if (o.kind === 'puzzle') {
   if (!puzzleDialog) return;
   for (const key in keys) keys[key] = false;
   if (!board) resetPuzzle();
   puzzleDialog.showModal();
   puzzleCells[0].focus();
   return;
 }
 if (o.kind === 'hopscotch') { hopGame = { next: 0 }; return; }
 activity={o,time:0,from:[player.x,player.z]};player.speed=0;player.sit=false;player.lift=0;player.pose='';player.lean=0;}
function leaveActivity(finished=false){if(!activity)return;let {o,from}=activity;let choices=finished?(o.kind==='slide'?[[player.x,player.z+.55],[player.x,player.z+.30],from]:[[player.x+.32,player.z],[player.x+.60,player.z],from]):[from];for(let r of [1.2,1.6,2.0])for(let i=0;i<16;i++){let a=i*Math.PI/8;choices.push([o.x+r*Math.cos(a),o.z+r*Math.sin(a)]);}let pos=choices.find(([x,z])=>can(x,z));if(pos){[player.x,player.z]=pos;}player.sit=false;player.lift=0;player.pose='';player.lean=0;activity=null;}
function animateActivity(dt){if(!activity)return;let A=activity,o=A.o;A.time+=dt;let t=A.time;player.speed=0;player.a=o.a;player.sit=true;player.pose=o.kind;player.x=o.x;player.z=o.z;player.lift=0;player.lean=0;
if(o.kind==='bench'){let a=o.a;player.x=o.x+Math.sin(a)*.09;player.z=o.z+Math.cos(a)*.09;player.a=a+Math.PI;player.lift=0;}
if(o.kind==='swing'){
 const pose = swingPose(o);
 player.z=pose.z;
 player.lift=pose.y-siteY(o.x,pose.z)-.43;
 player.lean=o.angle*.65;
}
if(o.kind==='rider'){const q=rideAngles.rider;player.lift=.45+.29*Math.cos(q)-.11*Math.sin(q)-.482;player.z=rider.z+.29*Math.sin(q)+.11*Math.cos(q);player.lean=q;player.a=0;}
if(o.kind==='seesaw'){const q=rideAngles.seesaw;player.lift=.585-.72*Math.sin(q)-.47;player.lean=q;}
if(o.kind==='balance'){player.sit=false;player.lift=.42;player.x=o.x-.83+1.66*clamp(t/2.1,0,1);player.a=-Math.PI/2;player.speed=.7;player.phase+=dt*5;if(t>2.1)leaveActivity(true);}
if(o.kind==='slide'){
 player.a=Math.PI;
 if(t<1.6){let u=clamp(t/1.6,0,1);player.sit=false;player.z=-7.95+1.30*u;player.lift=.05+1.17*u;player.speed=.8;player.phase+=dt*6;}
 else if(t<2.4){let u=(t-1.6)/.8;player.sit=false;player.z=-6.65+1.60*u;player.lift=1.22;player.speed=.9;player.phase+=dt*6;}
 else{const points=[[1.95,1.22],[2.45,1.1],[3,.76],[3.55,.35],[4.15,.12],[4.5,.11]];let u=clamp((t-2.4)/2.2,0,1),travel=u*u*(3-2*u)*(points.length-1),i=Math.min(points.length-2,Math.floor(travel)),f=travel-i;player.z=slide.zOffset+points[i][0]+(points[i+1][0]-points[i][0])*f;player.lift=points[i][1]+(points[i+1][1]-points[i][1])*f-.482;player.sit=true;player.lean=-.08;if(t>4.6)leaveActivity(true);}
}

if(activity&&o.kind!=='slide'&&o.kind!=='balance'&&t<.25){let u=clamp(t/.25,0,1);u=u*u*(3-2*u);player.x=A.from[0]+(player.x-A.from[0])*u;player.z=A.from[1]+(player.z-A.from[1])*u;}}
function swingPose(swing) {
 const pivotY = siteY(swing.x,swing.z)+swing.height-.028;
 return {pivotY,y:pivotY-swing.length*Math.cos(swing.angle),z:swing.z+swing.length*Math.sin(swing.angle)};
}

function updateSwings(dt) {
 const steps = Math.max(1,Math.ceil(dt*120)), step = dt/steps;
 for (const seat of swingSeats) {
   const occupied = activity?.o === seat;
   for (let i=0;i<steps;i++) {
     const phase = (activity?.time || 0)+(i+1)*step;
     const drive = occupied ? 1.9*Math.cos(phase*Math.sqrt(9.81/seat.length)) : 0;
     seat.velocity += (drive-9.81/seat.length*Math.sin(seat.angle)-(occupied?1.8:2.3)*seat.velocity)*step;
     seat.angle += clamp(seat.velocity,-2,2)*step;
   }
 }
}

function swingGeometry() {
 const cable = color('#909a93');
 for (const swing of swingSeats) {
   const {x,z} = swing;
   const pose = swingPose(swing);
   for (const side of [-1,1]) {
     const anchorX = x+side*.222;
     cylinder([anchorX,pose.pivotY,z],[anchorX,pose.y+.035,pose.z],.011,.011,cable,9,8);
     ell(anchorX,pose.y+.025,pose.z,.019,.024,.019,cable,9,7,5);
   }
   const start = geom.length;
   box(x,pose.y,pose.z,.47,.045,.27,color(swing.color),10);
   box(x,pose.y+.014,pose.z,.415,.037,.23,color('#363831'),10);
   const sine=Math.sin(swing.angle), cosine=Math.cos(swing.angle);
   for (let i=start;i<geom.length;i+=10) {
     const y=geom[i+1]-pose.y,z=geom[i+2]-pose.z,ny=geom[i+4],nz=geom[i+5];
     geom[i+1]=pose.y+y*cosine+z*sine;
     geom[i+2]=pose.z-y*sine+z*cosine;
     geom[i+4]=ny*cosine+nz*sine;
     geom[i+5]=-ny*sine+nz*cosine;
   }
 }
}


const npcProfiles = [
  {
    stature: 1.79, shoulder: .197, waist: .140, hip: .162, chest: .108,
    limbWidth: 1, armLength: .55, faceWidth: 1.04, jawWidth: 1.04, noseWidth: .94,
    pace: .67, stepLength: .68, stanceRatio: .61,
    hairStyle: 'cropped', shirtStyle: 'placket', shirt: color('#546f63'), pants: color('#514839'),
    skin: color('#82533a'), footwear: color('#4d4b46'), observe: { node: 2, seconds: 1.7, x: 1.3, z: -4.3 },
  },
  {
    stature: 1.64, shoulder: .169, waist: .117, hip: .159, chest: .101,
    limbWidth: .88, armLength: .51, faceWidth: .97, jawWidth: .90, noseWidth: 1.17,
    pace: .57, stepLength: .57, stanceRatio: .64,
    hairStyle: 'bun', shirtStyle: 'short', shirt: color('#9e654c'), pants: color('#353d45'),
    skin: color('#68412d'), footwear: color('#797872'), observe: { node: 1, seconds: 1.15, x: -3.9, z: 6.4 },
  },
  {
    stature: 1.80, shoulder: .205, waist: .164, hip: .179, chest: .121,
    limbWidth: 1.09, armLength: .565, faceWidth: 1.03, jawWidth: 1.11, noseWidth: 1.10,
    hairStyle: 'hat', shirtStyle: 'long',
    shirt: color('#606c80'), pants: color('#4a4841'), skin: color('#764a33'), footwear: color('#463e34'),
  },
];
const npcs = PARK_LAYOUT.routes.map((route,i) => {
  const [x,z]=route[0], [nextX,nextZ]=route[1];
  const profile=npcProfiles[i];
  const gait=window.ParkPeople ? new ParkPeople.VisitorGait({
    stepLength:profile.stepLength, hipWidth:profile.hip*.57, stanceRatio:profile.stanceRatio, groundHeight:surfaceY,
  }) : null;
  return { ...profile, height:profile.stature/1.77, x, z, a:Math.atan2(x-nextX,z-nextZ),
    phase:0, speed:0, seed:i*3+2, route, index:1, blocked:0, look:0, pause:0, gait,
    physics:new ParkPhysics({x,z,groundHeight:surfaceY,canOccupy:can}) };
});
npcs.push({...npcProfiles[2],x:-3.81,z:6.5,a:Math.PI*1.5,phase:0,speed:0,seed:7,sit:true,pose:'bench',look:0});

function wrapAngle(angle) { return Math.atan2(Math.sin(angle), Math.cos(angle)); }
function updateNPCs(dt) {
  const people = [player,...npcs];
  for (const npc of npcs) {
    const playerX=player.x-npc.x, playerZ=player.z-npc.z;
    const playerDistance=Math.hypot(playerX,playerZ);
    const playerAngle=wrapAngle(Math.atan2(-playerX,-playerZ)-npc.a);
    const seesPlayer=playerDistance<2.6 && Math.abs(playerAngle)<1.45;
    if (npc.sit) {
      const glance=seesPlayer?clamp(playerAngle,-.65,.65):Math.sin(npc.seed+last*.0004)*.14;
      npc.look+=(glance-npc.look)*Math.min(1,dt*2.7);
      continue;
    }

    npc.pause=Math.max(0,npc.pause-dt);
    let [targetX,targetZ]=npc.route[npc.index];
    if (npc.pause===0 && Math.hypot(targetX-npc.x,targetZ-npc.z)<.33) {
      if (npc.index===npc.observe.node) npc.pause=npc.observe.seconds;
      npc.index=(npc.index+1)%npc.route.length;
      npc.blocked=0;
      [targetX,targetZ]=npc.route[npc.index];
    }
    const distance=Math.max(.001,Math.hypot(targetX-npc.x,targetZ-npc.z));
    const routeX=(targetX-npc.x)/distance, routeZ=(targetZ-npc.z)/distance;
    let dx=routeX, dz=routeZ;
    const waiting=npc.pause>0;
    for (const person of people) {
      if (person === npc) continue;
      const awayX=npc.x-person.x, awayZ=npc.z-person.z;
      const spacing=Math.hypot(awayX,awayZ);
      if (spacing>=1.65) continue;
      const divisor=Math.max(.01,spacing);
      const ahead=-(awayX*routeX+awayZ*routeZ)/divisor;
      const influence=(1.65-spacing)/1.65;
      // Steer right before reaching the other visitor. Increase separation
      // smoothly at close range so two people can pass without both stopping.
      const rightBias=spacing<.01?1.3:1.25*clamp((ahead-.18)/.55,0,1);
      const separation=.90+1.8*clamp((.96-spacing)/.50,0,1);
      dx+=(awayX/divisor*separation-routeZ*rightBias)*influence;
      dz+=(awayZ/divisor*separation+routeX*rightBias)*influence;
    }
    const previousDistance=npc.physics.distance;
    npc.physics.step({x:waiting?0:dx,z:waiting?0:dz,running:false},dt*npc.pace);
    npc.x=npc.physics.x;
    npc.z=npc.physics.z;
    npc.lift=Math.max(0,npc.physics.y-siteY(npc.x,npc.z));
    const walked=npc.physics.distance-previousDistance;
    npc.speed+=(Math.hypot(npc.physics.vx,npc.physics.vz)*npc.pace-npc.speed)*Math.min(1,dt*10);
    const routeAngle=Math.atan2(-dz,-dx);
    const observeAngle=Math.atan2(npc.x-npc.observe.x,npc.z-npc.observe.z);
    if (npc.pause>0 || npc.speed>.05) {
      const direction=npc.pause>0?observeAngle:Math.atan2(-npc.physics.vx,-npc.physics.vz);
      const turn=npc.pause>0?1.8:5.4;
      npc.a+=wrapAngle(direction-npc.a)*Math.min(1,dt*turn);
    }
    const lookAhead=wrapAngle((npc.pause>0?observeAngle:routeAngle)-npc.a);
    const glance=seesPlayer?playerAngle:lookAhead*.70;
    npc.look+=(clamp(glance,-.62,.62)-npc.look)*Math.min(1,dt*3.8);
    npc.gait?.step(npc,dt,walked);
    npc.phase=npc.gait?npc.gait.phase*ParkPeople.TAU:npc.phase+walked*6.6;
    npc.blocked=walked<.0005?npc.blocked+dt:0;
    if (npc.blocked > 3 && !waiting) {
      npc.index = (npc.index+1)%npc.route.length;
      npc.blocked = 0;
    }
  }
}

function parkBirds(time){
 for(let i=0;i<4;i++){
  const x=[2.0,-2.3,3.6,-3.2][i]+Math.sin(time*.12+i)*.22,z=[3.3,2.8,8.8,8.7][i]+Math.cos(time*.09+i)*.18;
  const y=siteY(x,z)+.09,turn=time*.14+i*1.8,body=color(i%2?'#736957':'#657076');
  ell(x,y,z,.09,.075,.14,body,0,7,4);
  const dx=Math.sin(turn),dz=Math.cos(turn),peck=Math.pow(Math.max(0,Math.sin(time*1.7+i*2)),8)*.055;
  ell(x+dx*.09,y+.09-peck,z+dz*.09,.051,.05,.055,body,0,6,4);
  cylinder([x+dx*.13,y+.08-peck,z+dz*.13],[x+dx*.18,y+.06-peck,z+dz*.18],.019,.002,color('#8e8465'),0,5);
  for(let side of [-1,1])cylinder([x+side*.026,y-.04,z],[x+side*.026,siteY(x,z)+.016,z+.015],.006,.004,color('#796250'),0,4);
 }
}

function updateHint(){let el=document.getElementById('interaction'),o=activity?activity.o:nearest();let msg=activity?'E · Arrêter':hopGame?'Marelle · Saute sur la case '+(hopGame.next+1)+' · E pour quitter':performance.now()<hopMessageUntil?'Marelle terminée !':o?'E · '+o.label:'';if(el.textContent!==msg)el.textContent=msg;el.hidden=!msg;}
function hitsObstacle(x,z,o,radius=.24){if(o.kind==='bench'){const dx=x-o.x,dz=z-o.z,c=Math.cos(o.a),q=Math.sin(o.a),xx=dx*c-dz*q,zz=dx*q+dz*c;return Math.hypot(Math.max(0,Math.abs(xx)-o.halfWidth),Math.max(0,Math.abs(zz)-o.halfDepth))<radius;}return Math.hypot(x-o.x,z-o.z)<o.r+radius;}
function cameraClear(p){return p[1]>.25&&(p[1]>1.5||(Math.abs(p[0])<4.85&&Math.abs(p[2])<9.85))&&!coll.some(o=>{if(activity){const game=activity.o;if(Math.hypot(o.x-game.x,o.z-game.z)<.1||game.kind==='slide'&&Math.abs(o.x-slide.x)<.1&&Math.abs(o.z-(slide.zOffset+1.1))<.1)return false;}return p[1]<1.7&&hitsObstacle(p[0],p[2],o,.12);});}
function can(x,z){
 if(Math.abs(x)>4.51||Math.abs(z)>9.72)return false;
 if(z>9.51&&Math.abs(x)>.76)return false;
 if(Math.abs(z-.25)<.24&&x> -1.62&&(x<entry[0]+.24||x>entry[1]-.24))return false;
 if(x< -1.62&&Math.abs(z-1.12)<.24)return false;
 if(Math.abs(x+1.62)<.24&&z>=.25&&z<=1.12)return false;
 if(z<.25&&(x>4.25||z< -9.25))return false;
 return !coll.some(o=>hitsObstacle(x,z,o));
}
let firstFrame = true;
function finishStartup() {
  if (!firstFrame) return;
  firstFrame = false;
  document.getElementById('settingsOpen').disabled = false;
  document.body.dataset.readyMs = String(Math.round(performance.now()));
  document.body.dataset.resources = 'procedural';
  if (window.parkStartup) window.parkStartup.ready();
  else document.getElementById('boot')?.remove();
}
let renderScale=1,slowFrames=0,last=0;function frame(t){if(contextLost)return;let frameMs=t-last;if(last&&frameMs>48)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);if(ambience.quality==='auto'&&slowFrames>45&&renderScale>.7){renderScale=Math.max(.7,renderScale-.1);slowFrames=0;}let dt=Math.min(.1,(t-last)/1000||.016);last=t;if(started)orient(((keys.l?1:0)-(keys.j?1:0))*dt*1.7,((keys.k?1:0)-(keys.i?1:0))*dt*1.4);let forward=[-Math.sin(yaw),0,-Math.cos(yaw)],right=[Math.cos(yaw),0,-Math.sin(yaw)];if(started&&!activity){
 if(wasActivity){physics.reset(player.x,player.z);wasActivity=false;}
 let f=(keys.w||keys.z||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.q||keys.arrowleft?1:0);
 let v=add(mul(forward,f),mul(right,r));const groundedBeforeStep=physics.grounded;physics.step({x:v[0],z:v[2],running:!!keys.shift},dt);
 player.x=physics.x;player.z=physics.z;updateHopscotch(groundedBeforeStep);player.lift=Math.max(0,physics.y-siteY(player.x,player.z));
 player.speed=Math.hypot(physics.vx,physics.vz);player.lean=player.speed>2.5?-.08:0;player.phase+=dt*player.speed*(player.speed>2.5?4:6);
 if(player.speed>.03){let a=Math.atan2(-physics.vx,-physics.vz),da=Math.atan2(Math.sin(a-player.a),Math.cos(a-player.a));player.a+=da*Math.min(1,dt*12);}
}else if(activity){wasActivity=true;}

stepRides(dt);updateSwings(dt);animateActivity(dt);updateNPCs(dt);updateHint();if(Math.floor(t/250)!==Math.floor((t-dt*1000)/250)){document.body.dataset.position=[player.x.toFixed(3),player.z.toFixed(3),Number(player.lift||0).toFixed(3)].join(',');document.body.dataset.camera=String(mode);}let eye,center;const elev=siteY(player.x,player.z)+(player.lift||0)-(player.sit?.30:0),target=[player.x,1.32+elev,player.z],viewDir=[forward[0]*Math.cos(pitch),-Math.sin(pitch),forward[2]*Math.cos(pitch)];if(mode===1){eye=[player.x,1.65+elev,player.z];center=add(eye,viewDir);}else if(mode===2){center=[0,.35,0];eye=add(center,mul(viewDir,-aerialDistance*Math.max(1,cv.clientHeight/cv.clientWidth)));}else if(mode===3){center=[0,1,-4.7];eye=[0,5,4];}else{center=target;let offset=mul(viewDir,-1),allowed=orbitDistance;for(let d=.35;d<=orbitDistance;d+=.12){if(!cameraClear(add(target,mul(offset,d)))){allowed=Math.max(.35,d-.15);break;}}camDist=allowed<camDist?allowed:Math.min(allowed,camDist+(allowed-camDist)*Math.min(1,dt*8));eye=add(target,mul(offset,camDist));}
geom=[];swingGeometry();parkBirds(t*.001);for(const npc of npcs)drawVisitor(npc,t,eye);if(mode!==1)human(player,t);let data=new Float32Array(geom);gl.bindBuffer(gl.ARRAY_BUFFER,moving.buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);moving.count=data.length/10;
let ratio=Math.min(devicePixelRatio||1,renderScale),w=Math.round(cv.clientWidth*ratio),h=Math.round(cv.clientHeight*ratio);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}shadowPass(dynamicShadow,moving);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawSky(eye,center,w/h);gl.useProgram(pr);gl.uniform1f(uniforms.breeze,matchMedia('(prefers-reduced-motion: reduce)').matches?0:t*.001*ambience.wind);gl.uniformMatrix4fv(uniforms.vp,false,matmul(perspective(.92,w/h,.035,120),look(eye,center)));gl.uniformMatrix4fv(uniforms.light,false,light);gl.uniform3fv(uniforms.eye,eye);gl.uniform3fv(uniforms.sun,sun);gl.uniform3fv(uniforms.sunColor,ambience.lightColor);gl.uniform1f(uniforms.exposure,ambience.exposure);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,staticShadow.tex);gl.uniform1i(uniforms.shadow,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,dynamicShadow.tex);gl.uniform1i(uniforms.dynShadow,1);gl.uniform1f(uniforms.shadowSize,shadowSize);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,aoTex);gl.uniform1i(uniforms.ao,2);draw(scene);drawRides(pr);draw(moving);finishStartup();requestAnimationFrame(frame)}requestAnimationFrame(frame);



const presets={
 matin:{sun:[.70,.56,.52],color:[1.84,1.66,1.39],warmth:.18,exposure:1.06},
 jour:{sun:[-.80,.92,.48],color:[1.94,1.62,1.20],warmth:.12,exposure:1.05},
 dore:{sun:[-.88,.36,.35],color:[2.26,1.41,.72],warmth:.50,exposure:1.02}
};
const dialog=document.getElementById('settings');
const settingsButton=document.getElementById('settingsOpen');
settingsButton.onclick=()=>{for(let key in keys)keys[key]=false;drag=false;dialog.showModal();};
document.getElementById('settingsClose').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>cv.focus({preventScroll:true}));
document.getElementById('ambience').onchange=event=>{
 const preset=presets[event.target.value];sun=norm(preset.sun);ambience.lightColor=preset.color;ambience.warmth=preset.warmth;ambience.exposure=preset.exposure;
 light=matmul(ortho(-22,22,-22,22,1,80),look(mul(sun,42),[0,0,0]));shadowPass(staticShadow,scene);
 document.body.dataset.ambience=event.target.value;
};
document.getElementById('quality').onchange=event=>{ambience.quality=event.target.value;renderScale=event.target.value==='eco'?.72:event.target.value==='high'?Math.min(devicePixelRatio||1,1.3):1;slowFrames=0;};
document.getElementById('wind').oninput=event=>{ambience.wind=Number(event.target.value);};
document.getElementById('camera').onchange=event=>{mode=Number(event.target.value);pitch=mode===2?.86:mode===1?0:.22;camDist=orbitDistance;};
document.getElementById('visitPlay').onclick=()=>{if(activity)leaveActivity();hopGame=null;player.x=0;player.z=1.2;player.lift=0;player.sit=false;physics.reset(0,1.2);yaw=0;pitch=.12;mode=0;document.getElementById('camera').value='0';dialog.close();};
document.getElementById('returnEntrance').onclick=()=>{if(activity)leaveActivity();hopGame=null;player.x=0;player.z=8.8;player.lift=0;player.sit=false;physics.reset(0,8.8);yaw=0;pitch=.22;mode=0;document.getElementById('camera').value='0';dialog.close();};

})().catch(error => {
  console.error(error);
  if (window.parkStartup) window.parkStartup.fail(error.message);
  else {
    const boot = document.getElementById('boot');
    if (boot) boot.textContent = error.message;
  }
});
