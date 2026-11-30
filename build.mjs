import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const html=Buffer.concat(Array.from({length:13},(_,i)=>readFileSync(new URL('./scene/part-'+String(i).padStart(2,'0')+'.txt',import.meta.url))));
const actual=createHash('sha256').update(html).digest('hex');
if(actual!=='db17f2bf0a150d77c1f2cd0f41133c99904734c8aebfd6fa8a5713ab5931ea6a')throw Error('Scene integrity mismatch: '+actual);
mkdirSync('dist/assets',{recursive:true});
let page=html.toString('utf8');
const scripts=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if(scripts.length!==2||!scripts[0][1].startsWith('const BUNDLED='))throw Error('Unexpected V9 format');
const bundled=JSON.parse(scripts[0][1].slice('const BUNDLED='.length).replace(/;\s*$/,''));
function asset(bytes,extension){const name=createHash('sha256').update(bytes).digest('hex').slice(0,20)+'.'+extension;writeFileSync('dist/assets/'+name,bytes);return '/assets/'+name;}
function unpack(value,key=''){
  if(Array.isArray(value))return value.map(v=>unpack(v,key));
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,unpack(v,k)]));
  if(typeof value!=='string')return value;
  const image=value.match(/^data:image\/(png|jpeg|webp);base64,([\s\S]+)$/);
  if(image)return asset(Buffer.from(image[2],'base64'),image[1]==='jpeg'?'jpg':image[1]);
  if(['data','indices','ktx'].includes(key))return asset(Buffer.from(value,'base64'),'bin');
  return value;
}
const manifest=unpack(bundled);
writeFileSync('dist/assets/manifest.json',JSON.stringify(manifest));
let engine=scripts[1][1];
function replaceOnce(before,after){if(!engine.includes(before))throw Error('Missing patch: '+before.slice(0,80));engine=engine.replace(before,after);}
replaceOnce('Math.min(devicePixelRatio||1,1.35)','Math.min(devicePixelRatio||1,1)');
replaceOnce('Math.min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE))','Math.min(1536,gl.getParameter(gl.MAX_TEXTURE_SIZE))');
replaceOnce('Math.floor(850000/Math.max(tris,1))','Math.floor(85000/Math.max(tris,1))');
replaceOnce("if(!parts.length)throw Error('no mesh');","if(!parts.length)throw Error('no mesh');if(tris>150000)throw Error('Modèle trop lourd, végétation locale conservée');");
replaceOnce("function imageFrom(url){return new Promise((resolve,reject)=>{let im=new Image();im.crossOrigin='anonymous';im.onload=()=>resolve(im);im.onerror=()=>reject(Error('texture inaccessible'));im.src=url;});}","function imageFrom(url){return new Promise((resolve,reject)=>{let im=new Image(),timer=setTimeout(()=>{im.src='';reject(Error('texture: délai dépassé'));},15000);im.crossOrigin='anonymous';im.onload=()=>{clearTimeout(timer);resolve(im)};im.onerror=()=>{clearTimeout(timer);reject(Error('texture inaccessible'))};im.src=url;});}");
replaceOnce('let data=new Float32Array(decodeBytes(p.data)),indices=new Uint32Array(decodeBytes(p.indices));',"let [vertices,indexBytes]=await Promise.all([assetBytes(p.data),assetBytes(p.indices)]);let data=new Float32Array(vertices),indices=new Uint32Array(indexBytes);");
replaceOnce('let mod=await getBasis(),src=BUNDLED.acacia;let textures=src.ktx.map((s,i)=>uploadImage(transcodeKTX(mod,s),true,i===0||i===2));',"let mod=await getBasis(),src=BUNDLED.acacia;let sources=await Promise.all(src.ktx.map(assetBytes));let textures=sources.map((s,i)=>uploadImage(transcodeKTX(mod,s),true,i===0||i===2));");
replaceOnce('new Uint8Array(decodeBytes(base64))',"new Uint8Array(base64 instanceof ArrayBuffer?base64:decodeBytes(base64))");
replaceOnce("if(typeof Image!=='undefined'){reportAssets();loadAcacia().finally(()=>onlineVegetation());loadBundled();}",`let BUNDLED;
async function assetBytes(url){let response=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('Ressource HTTP '+response.status);return response.arrayBuffer();}
async function loadV9Details(){try{let response=await fetch('/assets/manifest.json',{signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Manifest HTTP '+response.status);BUNDLED=await response.json();reportAssets();await Promise.allSettled([loadAcacia(),loadBundled()]);onlineVegetation();}catch(error){console.warn('Détails V9',error);}}
requestAnimationFrame(()=>requestAnimationFrame(()=>{document.body.dataset.readyMs=String(Math.round(performance.now()));document.getElementById('boot')?.remove();setTimeout(loadV9Details,300)}));`);
page=page.replace(scripts[0][0],'').replace(scripts[1][0],'<script src="/engine.js" defer></script>');
page=page.replace('</body>','<div id="boot" role="status" style="position:fixed;inset:0;display:grid;place-content:center;text-align:center;background:#151c18;color:#f1f4e9;font:16px system-ui;z-index:100"><strong>Ouverture du parc 3D…</strong><p>Préparation de la visite</p></div><script>window.addEventListener("error",function(e){var b=document.getElementById("boot");if(b){b.textContent="Le parc ne peut pas démarrer. "+(e.message||"Essaie de recharger la page.");}});</script></body>');
writeFileSync('dist/index.html',page);
writeFileSync('dist/engine.js',engine);
console.log('V9 verified: '+html.length+' bytes; startup HTML: '+Buffer.byteLength(page)+' bytes; engine: '+Buffer.byteLength(engine)+' bytes');

