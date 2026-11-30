import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const source = new URL('./', import.meta.url);
const output = new URL('dist/', source);
const scripts = ['layout.js', 'physics.js', 'world.js', 'people.js', 'engine.js'];
const hash = createHash('sha256');
for (const file of scripts) hash.update(file).update(readFileSync(new URL(file, source)));
const release = hash.digest('hex').slice(0, 16);
const scriptDirectory = `app/${release}/`;
mkdirSync(new URL(scriptDirectory, output), { recursive: true });

for (const file of scripts) {
  copyFileSync(new URL(file, source), new URL(scriptDirectory + file, output));
  // Older open pages still refer to these URLs.
  copyFileSync(new URL(file, source), new URL(file, output));
}
for (const file of ['plan.html', 'plan.svg']) {
  copyFileSync(new URL(file, source), new URL(file, output));
}

let html = readFileSync(new URL('index.html', source), 'utf8');
for (const file of scripts) html = html.replace(`src="/${file}"`, `src="/${scriptDirectory}${file}"`);
writeFileSync(new URL('index.html', output), html);
console.log(`Parc prêt à publier (${release})`);
