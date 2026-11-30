importScripts('layout.js');
const V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1)),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let seed=81203;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}const R=(a,b)=>a+(b-a)*rand();function color(h){return [parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255].map(x=>Math.pow(x,2.2))}const C={grass:color('#849052'),path:color('#aeb0a5'),rubber:color('#ac7252'),cream:color('#d8d0bd'),metal:color('#5d625e'),wood:color('#98764e'),trunk:color('#6c5139'),leaf:color('#648b31'),yellow:color('#ffc42a'),skin:color('#70472d'),black:color('#34383d')};let geom=[],coll=[];function vertex(p,n,c,m=0){geom.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m)}function tri(a,b,c,col,m=0,ns){let n=ns?null:norm(cross(sub(b,a),sub(c,a)));vertex(a,ns?ns[0]:n,col,m);vertex(b,ns?ns[1]:n,col,m);vertex(c,ns?ns[2]:n,col,m)}function quad(a,b,c,d,col,m=0,n){let ns=n?[n,n,n]:null;tri(a,b,c,col,m,ns);tri(a,c,d,col,m,ns)}function box(x,y,z,w,h,d,c,m=0,angle=0){let p=[];for(let yy of [-1,1])for(let zz of [-1,1])for(let xx of [-1,1]){let X=xx*w/2,Z=zz*d/2;p.push([x+X*Math.cos(angle)+Z*Math.sin(angle),y+yy*h/2,z-X*Math.sin(angle)+Z*Math.cos(angle)])}for(let f of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])quad(...f.map(i=>p[i]),c,m)}function cylinder(a,b,r1,r2,c,m=0,N=10){let axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);for(let i=0;i<N;i++){let t=2*Math.PI*i/N,s=2*Math.PI*(i+1)/N,na=add(mul(u,Math.cos(t)),mul(v,Math.sin(t))),nb=add(mul(u,Math.cos(s)),mul(v,Math.sin(s))),p=add(a,mul(na,r1)),q=add(a,mul(nb,r1)),r=add(b,mul(nb,r2)),d=add(b,mul(na,r2));tri(p,q,r,c,m,[na,nb,nb]);tri(p,r,d,c,m,[na,nb,na]);tri(a,q,p,c,m,[mul(axis,-1),mul(axis,-1),mul(axis,-1)]);tri(b,d,r,c,m,[axis,axis,axis])}}function ell(x,y,z,rx,ry,rz,c,m=0,N=10,K=6){function pt(i,j){let a=2*Math.PI*i/N,b=Math.PI*j/K;let n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];return [[x+n[0]*rx,y+n[1]*ry,z+n[2]*rz],norm([n[0]/rx,n[1]/ry,n[2]/rz])]}for(let j=0;j<K;j++)for(let i=0;i<N;i++){let a=pt(i,j),b=pt(i+1,j),d=pt(i,j+1),e=pt(i+1,j+1);tri(a[0],d[0],b[0],c,m,[a[1],d[1],b[1]]);tri(b[0],d[0],e[0],c,m,[b[1],d[1],e[1]])}}function ground(x,z,w,d,y,c,m){quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],c,m,[0,1,0])}function disk(x,z,rx,rz,y,c,m=0,N=64){for(let i=0;i<N;i++){let a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N;tri([x,y,z],[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],c,m,[[0,1,0],[0,1,0],[0,1,0]])}}function obstacle(x,z,r){coll.push({x,z,r})}function path(points,width){for(let i=0;i<points.length-1;i++){let a=points[i],b=points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=[-dz/l*width/2,dx/l*width/2];quad([a[0]+n[0],.028,a[1]+n[1]],[b[0]+n[0],.028,b[1]+n[1]],[b[0]-n[0],.028,b[1]-n[1]],[a[0]-n[0],.028,a[1]-n[1]],C.path,2,[0,1,0]);disk(a[0],a[1],width/2,width/2,.029,C.path,2,24)}let p=points.at(-1);disk(p[0],p[1],width/2,width/2,.029,C.path,2,24)}

const movingRanges=[];
function siteY(x,z){return .008*(10-z);}
function inSwale(){return false;}
function fence(x1,z1,x2,z2,base=.45,h=.9,wall=true){let dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),ang=Math.atan2(-dz,dx);let x=(x1+x2)/2,z=(z1+z2)/2;if(wall)box(x,base/2,z,len,base,.23,C.cream,3,ang);for(let y of [base+.06,base+h])box(x,y,z,len,.045,.045,C.metal,0,ang);let n=Math.ceil(len/.25);for(let i=0;i<=n;i++){let t=i/n;box(x1+dx*t,base+h/2,z1+dz*t,.032,h,.032,C.metal);if(i%8===0)box(x1+dx*t,base+h/2,z1+dz*t,.085,h+.1,.085,C.metal)}}
const benchSites=[],benchRanges=[];function bench(x,z,a=0){benchSites.push([x,z,a]);let start=geom.length;for(let k of [-.78,.78]){let xx=x+k*Math.cos(a),zz=z-k*Math.sin(a);box(xx,.095,zz,.30,.19,.65,C.cream,3,a);}let P=(X,Y,Z)=>[x+X*Math.cos(a)+Z*Math.sin(a),Y,z-X*Math.sin(a)+Z*Math.cos(a)];for(let i=0;i<5;i++){let p=P(0,.445,-.26+i*.13);box(...p,1.95,.075,.115,mul(C.wood,R(.86,1.12)),4,a)}for(let i=0;i<4;i++){let p=P(0,.72+i*.12,-.32);box(...p,1.95,.10,.07,C.wood,4,a)}for(let k of [-.78,.78]){let p=P(k,.25,0);box(...p,.13,.5,.65,C.metal,0,a);let q=P(k,.82,-.30);box(...q,.08,.75,.075,C.metal,0,a);let t=P(k,.67,.02);box(...t,.10,.055,.6,C.metal,0,a)}for(let k of [-.77,.77]){for(let i=0;i<5;i++){let p=P(k,.513,-.26+i*.13);cylinder(p,add(p,[0,.008,0]),.015,.015,color('#58534c'),9,8)}for(let i=0;i<4;i++){let p=P(k,.72+i*.12,-.278);let q=P(k,.72+i*.12,-.268);cylinder(p,q,.014,.014,color('#55514a'),9,8)}}coll.push({x,z,r:1.05,kind:'bench',halfWidth:1,halfDepth:.36,a});benchRanges.push([start,geom.length]);}

const leafPalette=['#344b24','#49632c','#527331','#638337','#78963f','#8e9b48','#a2ad5b'].map(color);
const barkPalette=['#68503a','#796149','#8b7257','#4a3c30'].map(color);
function leaf(p,dir,len,w,col){let f=norm(dir),right=norm(cross(f,[0,1,0]));if(Math.hypot(...right)<.1)right=[1,0,0];let up=norm(cross(right,f)),tip=add(add(p,mul(f,len)),mul(up,-w*.14)),prevL=p,prevR=p,prevM=p;for(let i=1;i<=2;i++){let t=i/3,mid=add(add(p,mul(f,len*t)),mul(up,w*.18*Math.sin(t*Math.PI))),width=w*.5*Math.pow(Math.sin(Math.PI*t),.78),l=add(add(mid,mul(right,width)),mul(up,-width*.26)),r=add(add(mid,mul(right,-width)),mul(up,-width*.23));if(i===1){tri(p,l,mid,col,5);tri(p,mid,r,mul(col,.89),5);}else{quad(prevL,l,mid,prevM,col,5);quad(prevM,mid,r,prevR,mul(col,.89),5);}prevL=l;prevR=r;prevM=mid;}tri(prevL,tip,prevM,col,5);tri(prevM,tip,prevR,mul(col,.89),5);}
// Open-ended thin twig: end caps are too small to see and do not contribute to the silhouette.
function twig(a,b,r1,r2,c,m=8,N=4){let axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);for(let i=0;i<N;i++){let t=6.283185*i/N,s=6.283185*(i+1)/N,na=add(mul(u,Math.cos(t)),mul(v,Math.sin(t))),nb=add(mul(u,Math.cos(s)),mul(v,Math.sin(s))),p=add(a,mul(na,r1)),q=add(a,mul(nb,r1)),r=add(b,mul(nb,r2)),d=add(b,mul(na,r2));tri(p,q,r,c,m,[na,nb,nb]);tri(p,r,d,c,m,[na,nb,na]);}}
function spray(a,b,count,scale,red=false){twig(a,b,.009*scale,.0025*scale,barkPalette[1],8,3);let d=norm(sub(b,a)),right=norm(cross(d,[0,1,0]));for(let i=0;i<count;i++){let t=(i+.5)/count,side=i%2?1:-1,p=mix(a,b,t),dir=norm(add(add(mul(right,side*R(.55,1)),mul(d,R(.25,.85))),[0,R(-.45,.55),0])),col=red?color(['#733d35','#8e493a','#a25b42'][i%3]):leafPalette[Math.floor(R(0,leafPalette.length))];let len=R(.14,.27)*scale;leaf(p,dir,len,len*R(.32,.53),mul(col,R(.85,1.15)));}leaf(b,d,.18*scale,.065*scale,leafPalette[3]);}
function tree(x,z,h,spread){let root=[x,0,z],mid=[x+R(-.13,.13),h*.37,z+R(-.12,.12)],fork=[x+R(-.26,.26),h*.65,z+R(-.22,.22)],top=[x+R(-.4,.4),h,z+R(-.4,.4)];cylinder(root,mid,h*.047,h*.031,barkPalette[0],8,14);cylinder(mid,fork,h*.031,h*.020,barkPalette[1],8,12);cylinder(fork,top,h*.020,.012,barkPalette[1],8,10);for(let i=0;i<7;i++){let a=i*.897+R(-.12,.12),r=h*.052;let p=[x+Math.cos(a)*r,0,z+Math.sin(a)*r];let q=[x+Math.cos(a)*r*2.1,.015,z+Math.sin(a)*r*2.1];cylinder([x,.25,z],p,r*.38,r*.24,barkPalette[0],8,6);cylinder(p,q,r*.24,.006,barkPalette[0],8,5);}
 for(let j=0;j<13;j++){let az=j*2.399+R(-.25,.25),rad=spread*R(.55,.97)*(j>9?.62:1),start=mix(mid,fork,R(.05,1)),elbow=[x+Math.cos(az)*rad*.52,h*R(.64,.78),z+Math.sin(az)*rad*.52],end=[x+Math.cos(az)*rad,h*R(.79,.99),z+Math.sin(az)*rad];cylinder(start,elbow,h*.017,h*.010,barkPalette[0],8,9);cylinder(elbow,end,h*.010,.013,barkPalette[1],8,7);
 for(let k=0;k<5;k++){let t=R(.18,1),a=mix(elbow,end,t),ang=az+R(-1.55,1.55),l=R(.28,.76)*spread*.55,b=[a[0]+Math.cos(ang)*l,a[1]+R(-.12,.65),a[2]+Math.sin(ang)*l];twig(a,b,.017,.004,barkPalette[1],8,4);for(let v=0;v<4;v++){let o=mix(a,b,(v+.7)/4),a2=ang+(v%2?1:-1)*R(.6,1.9),len=R(.24,.57)*Math.min(1.35,spread*.65),tip=[o[0]+Math.cos(a2)*len,o[1]+R(-.14,.26),o[2]+Math.sin(a2)*len];spray(o,tip,7,R(.9,1.3)*Math.min(1.25,spread*.65));}}}
 for(let k=0;k<14;k++){let a=R(0,6.283),r=R(.2,.65)*spread,p=mix(fork,top,R(.66,1)),b=[p[0]+Math.cos(a)*r,p[1]+R(-.45,.24),p[2]+Math.sin(a)*r];spray(p,b,9,1.15);}
 obstacle(x,z,.35);}
function shrub(x,z,r){let red=rand()<.12,flowers=rand()<.26;for(let j=0;j<9;j++){let a=j*2.399+R(-.2,.2),d=r*R(.25,.98),p=[x+Math.cos(a)*d,R(.25,.94)*r,z+Math.sin(a)*d];spray([x,.045,z],p,7,r*1.45,red);for(let k=0;k<2;k++){let q=mix([x,.06,z],p,R(.5,.9)),ang=a+R(-1.6,1.6),b=[q[0]+Math.cos(ang)*r*.35,q[1]+r*R(.15,.48),q[2]+Math.sin(ang)*r*.35];spray(q,b,5,r*1.15,red);if(flowers&&rand()<.32){let col=color(rand()<.6?'#e5a3a2':'#e9d4b7');for(let u=0;u<5;u++){let a=u*1.256;leaf(b,[Math.cos(a),.22,Math.sin(a)],.055,.045,col)}ell(...b,.018,.02,.018,color('#d9a74c'),0,5,3);}}}}
function palm(x,z,r){let base=[x,.04,z];for(let k=0;k<12;k++){let a=k*2.399,l=r*R(.65,1.1),tip=[x+Math.cos(a)*l,r*R(.18,.45),z+Math.sin(a)*l],arch=[x+Math.cos(a)*l*.45,r*R(.75,1.05),z+Math.sin(a)*l*.45];let p=base;for(let j=1;j<=12;j++){let t=j/12,q=add(add(mul(base,(1-t)*(1-t)),mul(arch,2*t*(1-t))),mul(tip,t*t));twig(p,q,.008,.004,leafPalette[3],5,3);for(let side of [-1,1]){let w=r*.26*Math.sin(Math.PI*t);leaf(q,[Math.cos(a+side*1.18),-.28,Math.sin(a+side*1.18)],w,w*.16,leafPalette[(k+j)%leafPalette.length]);}p=q;}}}

// Metric site: 200 m². North/south here are drawing conventions, not surveyed orientation.
ground(0,0,60,60,-.22,color('#aeaa98'),3);ground(0,0,10,20,0,C.grass,1);ground(0,11.2,15,2.4,0,C.path,2);ground(0,14.2,25,3.6,-.13,color('#77746f'),11);
for(let x of [-4.87,4.87])fence(x,-9.87,x,9.87,.20,.85);fence(-4.87,-9.87,4.87,-9.87,.20,.85);fence(-4.87,9.87,-1.17,9.87,.20,.85);fence(1.17,9.87,4.87,9.87,.20,.85);
for(let x of [-1.15,1.15]){box(x,.62,9.87,.24,1.24,.24,C.cream,3);box(x,1.26,9.84,.29,.065,.29,C.cream,3);}
// Continuous main route, flush side connections and a clear entrance landing.
ground(0,5.15,2,9.7,.026,C.path,2);ground(-2.75,6.25,3.5,4.5,.029,C.path,2);ground(2.8,2.0,3.6,2.0,.029,C.path,2);ground(2.7,5.25,3.4,1.5,.029,C.path,2);ground(3.6,6.525,1.55,2.75,.029,C.path,2);
// Flush edging stays outside the two-metre clear passage.
for(let side of [-1,1])for(let z=.45;z<9.8;z+=.25){if(side<0&&z>4&&z<8.5||side>0&&(z>1&&z<3||z>4.5&&z<6))continue;box(side*1.045,.021,z,.085,.055,.245,color('#c4baa2'),3);}
// Rubber surfacing, the side route, and the paved pocket at the game panel.
const {hopscotch, puzzle, swings, slide: slideLayout, rider, entry, swingPassage} = PARK_LAYOUT.play;
ground(-.185,-4.625,9.37,9.75,.043,C.rubber,6);
ground(-3.245,.685,3.25,.87,.043,C.rubber,6);
ground(.61,.665,1.65,.83,.028,C.path,2);
ground(3.455,.885,2.07,1.19,.030,C.path,2);
ground((swingPassage[0]+swingPassage[1])/2,-4.39,1.52,8.70,.044,color('#caaa80'),6);

swings.forEach(swing => {
  const {x,z,height,clearance} = swing;
  const paint = color(swing.color);
  ground(x,z,clearance[2]-clearance[0],clearance[3]-clearance[1],.045,mul(paint,.77),6);
  for (const side of [-1,1]) {
    const legX = x + side*.68;
    for (const direction of [-1,1]) {
      const footZ = z + direction*.69;
      cylinder([legX,.045,footZ],[legX,height,z],.035,.035,paint,9,12);
      cylinder([legX,.044,footZ],[legX,.058,footZ],.075,.075,mul(paint,.65),9,12);
      obstacle(legX,footZ,.055);
    }
    ell(legX,height,z,.046,.045,.046,mul(paint,.82),9,10,5);
  }
  box(x,height+.016,z,1.92,.086,.094,color('#9c7b56'),4);
  for (const side of [-1,1]) {
    const anchorX = x+side*.222;
    cylinder([anchorX,height-.028,z],[anchorX,height+.015,z],.024,.024,color('#b4bcb4'),9,10);
  }
});

// The painted game and low panel occupy separate pockets outside the ride envelopes.
const numeralSegments = [[], [1, 2], [0, 1, 6, 4, 3], [0, 1, 6, 2, 3], [5, 6, 1, 2], [0, 5, 6, 2, 3], [0, 5, 6, 4, 2, 3]];
const strokes = [[0,-.1,.105,.023],[.055,-.053,.023,.09],[.055,.053,.023,.09],
  [0,.1,.105,.023],[-.055,.053,.023,.09],[-.055,-.053,.023,.09],[0,0,.105,.023]];
hopscotch.tiles.forEach(([x,z], index) => {
  ground(x,z,hopscotch.tileSize,hopscotch.tileSize,.047,color('#f2deaf'),6);
  ground(x,z,hopscotch.tileSize-.065,hopscotch.tileSize-.065,.048,
    color(index % 2 === 0 ? '#34736a' : '#856247'),6);
  for (const stroke of numeralSegments[index+1]) {
    const [dx,dz,w,d] = strokes[stroke];
    ground(x+dz,z-dx,d,w,.05,color('#fcf0d3'),6);
  }
});

const panelPaint = color('#326256');
for (const side of [-1,1]) {
  const x = puzzle.x + side*.51;
  cylinder([x,.05,puzzle.z],[x,1.18,puzzle.z],.045,.045,panelPaint,9,12);
  ell(x,1.18,puzzle.z,.046,.033,.046,panelPaint,10,10,6);
}
box(puzzle.x,.82,puzzle.z,1.05,.71,.06,panelPaint,10);
for (let row=0; row<3; row++) for (let column=0; column<3; column++) {
  const x = puzzle.x + (column-1)*.237, y = 1.02-row*.20;
  box(x,y,puzzle.z+.04,.207,.174,.048,color('#d8bd8d'),10);
  if (row === column) {
    for (const direction of [-1,1]) {
      cylinder([x-.039,y-.039*direction,puzzle.z+.07],
        [x+.039,y+.039*direction,puzzle.z+.07],.008,.008,panelPaint,0,6);
    }
  } else if (row+column === 2) {
    for (let step=0; step<10; step++) {
      const a=step*Math.PI/5,b=(step+1)*Math.PI/5;
      cylinder([x+.048*Math.cos(a),y+.048*Math.sin(a),puzzle.z+.07],
        [x+.048*Math.cos(b),y+.048*Math.sin(b),puzzle.z+.07],.007,.007,panelPaint,0,5);
    }
  }
}
obstacle(puzzle.x,puzzle.z,.55);
fence(-4.87,-9.5,4.5,-9.5,.02,.83,false);
fence(4.5,-9.5,4.5,.25,.02,.83,false);
fence(-4.87,1.12,-1.62,1.12,.02,.83,false);
fence(-1.62,1.12,-1.62,.25,.02,.83,false);
fence(-1.62,.25,entry[0]-.04,.25,.02,.83,false);
fence(entry[1]+.04,.25,4.5,.25,.02,.83,false);
{const begin=geom.length,beginColl=coll.length;const slideStart=geom.length;
for(let x of [-6.75,-5.15])for(let z of [.45,1.95])box(x,1.70,z,.13,3.40,.13,C.wood,4);box(-5.95,1.15,1.2,1.78,.14,1.67,C.wood,4);for(let i=0;i<7;i++){box(-6.72,1.63,.5+i*.23,.08,.76,.075,C.wood,4);box(-5.18,1.63,.5+i*.23,.08,.76,.075,C.wood,4)}for(let side of [-1,1]){for(let i=0;i<9;i++){let z=.13+i*.245,center=-5.95;let a=[center,3.90,z],b=[center+side*1.12,3.33,z],c=[center+side*1.12,3.33,z+.24],d=[center,3.90,z+.24];quad(a,b,c,d,mul(C.wood,R(.85,1.2)),4,[0,1,0]);quad(add(a,[0,-.09,0]),add(b,[0,-.09,0]),add(c,[0,-.09,0]),add(d,[0,-.09,0]),mul(C.wood,.8),4,[0,-1,0]);quad(b,add(b,[0,-.09,0]),add(c,[0,-.09,0]),c,C.wood,4);}}cylinder([-5.95,3.91,.06],[-5.95,3.91,2.35],.045,.045,C.wood,4,10);
for(let z of [.45,1.95]){cylinder([-6.75,3.37,z],[-5.95,3.81,z],.05,.05,C.wood,4,10);cylinder([-5.95,3.81,z],[-5.15,3.37,z],.05,.05,C.wood,4,10);cylinder([-6.75,3.35,z],[-5.15,3.35,z],.05,.05,C.wood,4,10);}
let slide=[[-5.95,1.22,1.95],[-5.95,1.1,2.45],[-5.95,.76,3.0],[-5.95,.35,3.55],[-5.95,.12,4.15],[-5.95,.11,4.5]];const knots=slide;slide=[];for(let i=0;i<knots.length-1;i++)for(let j=0;j<8;j++){let t=j/8,a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(knots.length-1,i+2)];slide.push(b.map((v,k)=>.5*((2*v)+(-a[k]+c[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t*t+(-a[k]+3*v-3*c[k]+d[k])*t*t*t)));}slide.push(knots.at(-1));for(let i=0;i<slide.length-1;i++){let a=slide[i],b=slide[i+1];quad(add(a,[-.36,0,0]),add(b,[-.36,0,0]),add(b,[.36,0,0]),add(a,[.36,0,0]),C.yellow,10);for(let k of [-.36,.36]){let p=add(a,[k,.08,0]),q=add(b,[k,.08,0]);cylinder(p,q,.07,.07,C.yellow,10,12)}}for(let k=0;k<6;k++){box(-5.95,.15+k*.18,-.85+k*.22,.72,.075,.25,C.wood,4)}obstacle(-5.95,1.1,1.0);const slideEnd=geom.length;

// Connected handrails, post caps and fasteners, all sized to the play structure.
for(let side of [-1,1]){
 let x=-5.95+side*.42;
 cylinder([x,.67,-.91],[x,1.77,.43],.025,.025,color('#616c68'),9,12);
 cylinder([x,1.77,.43],[x,1.77,.76],.025,.025,color('#616c68'),9,12);
 for(let z of [.50,1.87]){cylinder([x+side*.36,1.23,z],[x+side*.36,2.03,z],.035,.035,color('#547a72'),10,12);ell(x+side*.36,2.035,z,.04,.04,.04,color('#547a72'),10,10,6);}
}
for(let x of [-6.75,-5.15])for(let z of [.45,1.95]){
 cylinder([x,.02,z],[x,.21,z],.098,.092,color('#58635c'),9,14);
 for(let y of [.18,1.12,1.78])for(let side of [-1,1])ell(x+side*.071,y,z,.009,.014,.014,color('#a2a69b'),9,8,5);
}
for(let i=0;i<slide.length-1;i++){
 const a=slide[i],b=slide[i+1];
 for(let side of [-1,1]){const x=side*.395;quad(add(a,[x,-.022,0]),add(b,[x,-.022,0]),add(b,[x,.115,0]),add(a,[x,.115,0]),mul(C.yellow,.92),10);}
 quad(add(a,[-.39,-.024,0]),add(a,[.39,-.024,0]),add(b,[.39,-.024,0]),add(b,[-.39,-.024,0]),mul(C.yellow,.67),10);
}

const dx=slideLayout.x+5.95;
for(let i=begin;i<geom.length;i+=10){geom[i]+=dx;geom[i+2]+=slideLayout.zOffset;}for(let i=beginColl;i<coll.length;i++){coll[i].x+=dx;coll[i].z+=slideLayout.zOffset;}}
{const begin=geom.length,beginRide=movingRanges.length;{let x=-9.45,z=5.0;disk(x,z,.38,.38,.061,color('#c9a04a'),6,32);let last=[x+.11,.09,z];for(let i=1;i<=96;i++){let a=i/96*Math.PI*14,p=[x+Math.cos(a)*.11,.09+i/96*.36,z+Math.sin(a)*.11];cylinder(last,p,.025,.025,C.metal,9,6);last=p;}let riderStart=geom.length;let c=color('#d99a28');ell(x,.57,z,.18,.24,.36,c,10,14,9);ell(x,.88,z-.20,.14,.23,.18,c,10,12,8);ell(x,.80,z-.36,.15,.095,.14,c,10,12,8);for(let k of [-1,1]){ell(x+k*.10,1.06,z-.19,.045,.12,.055,c,10,8,5);ell(x+k*.135,.93,z-.28,.022,.028,.025,color('#403325'),0,8,5);cylinder([x+k*.12,.8,z-.16],[x+k*.27,.8,z-.16],.028,.028,C.metal,9,8);}box(x,.74,z+.11,.22,.055,.25,color('#6c4934'),10);for(let side of [-1,1])cylinder([x+side*.10,.28,z-.29],[x+side*.27,.28,z-.29],.021,.021,C.metal,9,8);movingRanges.push({kind:'rider',start:riderStart,end:geom.length,pivot:[x,.45+siteY(x,z),z]});}


const dx=rider.x+9.45,dz=rider.z-5;
for(let i=begin;i<geom.length;i+=10){geom[i]+=dx;geom[i+2]+=dz;}for(let i=beginRide;i<movingRanges.length;i++){const p=movingRanges[i].pivot;p[0]+=dx;p[2]+=dz;p[1]=.45+siteY(p[0],p[2]);}}obstacle(rider.x,rider.z,.43);
// A compact open shade pergola: indicative sections, structural design to be checked.
const timber=color('#8e7756'),steel=color('#535d57');
for(let x of [-4.55,-1.15])for(let z of [4.05,8.45]){box(x,.065,z,.30,.13,.30,C.cream,3);box(x,1.37,z,.14,2.62,.14,timber,4);box(x,.18,z,.17,.24,.17,steel,9);obstacle(x,z,.10);}
for(let x of [-4.55,-1.15])for(let z of [4.05,8.45]){const sx=x< -2?1:-1,sz=z<6?1:-1;cylinder([x,2.09,z],[x+sx*.56,2.71,z],.043,.043,timber,4,8);cylinder([x,2.09,z],[x,2.71,z+sz*.56],.043,.043,timber,4,8);for(let dx of [-.09,.09])for(let dz of [-.09,.09])ell(x+dx,.135,z+dz,.012,.008,.012,steel,9,7,4);}
for(let x of [-4.55,-1.15])box(x,2.71,6.25,.10,.22,4.65,timber,4);
for(let z of [4.05,8.45])box(-2.85,2.74,z,3.70,.20,.10,timber,4);
for(let z=3.96;z<8.6;z+=.18)box(-2.85,2.90,z,3.80,.09,.10,mul(timber,R(.9,1.12)),4);
for(const seat of PARK_LAYOUT.benches)bench(seat.x,seat.z,seat.a);
// Tree pits remain in planting soil, away from the game envelopes and the main route.
self.postMessage({progress:'Plantations et espaces de repos…'});const treeSites=PARK_LAYOUT.trees;for(const [x,z,h,r] of treeSites){disk(x,z,.64,.64,.012,color('#6b5f42'),12,24);tree(x,z,h,r);}
for(let j=0;j<22;j++){let x=R(1.6,4.4),z=R(3.3,9.3);if(Math.hypot(x-3.6,z-7)<1.2||z>4.5&&z<6)continue;shrub(x,z,R(.22,.38));}
for(let j=0;j<12;j++){let x=R(-4.5,-1.7),z=R(1.0,3.4);if(Math.hypot(x+3.4,z-2.3)<.55)continue;shrub(x,z,R(.22,.36));}
// Full-height lighting is placed in planting pockets, never in a play fall envelope.
for(const [x,z] of [[1.35,8.8],[-4.55,3.25],[4.65,.9]]){cylinder([x,0,z],[x,3,z],.045,.032,steel,9,10);box(x,3.05,z,.38,.08,.55,color('#344739'),9);box(x,2.996,z,.28,.012,.42,color('#efe4bf'),7);obstacle(x,z,.08);}
// A front collection channel and inspection cover reserve a place for drainage design.
for(let x=-4.7;x<=4.7;x+=.22){box(x,.008,9.6,.21,.018,.15,steel,9);for(let k=0;k<3;k++)box(x-.07+k*.07,.019,9.6,.018,.01,.12,color('#abb0a5'),9);}
box(4.4,.012,9.15,.36,.025,.36,steel,9);
for(let i=0;i<geom.length;i+=10){const x=geom[i],z=geom[i+2];if(Math.abs(x)<=5.001&&Math.abs(z)<=10.001)geom[i+1]+=siteY(x,z);}
const buffer=new Float32Array(geom);self.postMessage({geometry:buffer.buffer,collisions:coll,benches:benchSites,moving:movingRanges,site:{width:10,length:20,area:200}},[buffer.buffer]);

