import {mkdirSync,copyFileSync} from 'node:fs';
mkdirSync(new URL('./dist/',import.meta.url),{recursive:true});
for(const file of ['index.html','physics.js','world.js','engine.js'])copyFileSync(new URL('./'+file,import.meta.url),new URL('./dist/'+file,import.meta.url));
console.log('Parc natif : géométrie et matériaux créés par le code, aucune ressource 3D externe.');

