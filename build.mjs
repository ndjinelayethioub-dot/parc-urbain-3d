import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const html=Buffer.concat(Array.from({length:13},(_,i)=>readFileSync(new URL('./scene/part-'+String(i).padStart(2,'0')+'.txt',import.meta.url))));
const actual=createHash('sha256').update(html).digest('hex');
if(actual!=='db17f2bf0a150d77c1f2cd0f41133c99904734c8aebfd6fa8a5713ab5931ea6a')throw Error('Scene integrity mismatch: '+actual);
mkdirSync('dist',{recursive:true});writeFileSync('dist/index.html',html);console.log('V9 verified: '+html.length+' bytes');
