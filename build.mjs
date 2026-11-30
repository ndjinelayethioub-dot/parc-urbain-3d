import {mkdirSync,copyFileSync} from 'node:fs';
mkdirSync(new URL('./dist/',import.meta.url),{recursive:true});
for(const file of ['index.html','layout.js','physics.js','world.js','engine.js','plan.html','plan.svg'])copyFileSync(new URL('./'+file,import.meta.url),new URL('./dist/'+file,import.meta.url));
console.log('Parc natif : géométrie et matériaux créés par le code, aucune ressource 3D externe.');

