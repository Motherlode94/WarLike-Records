// Contrôle artists.json, releases.json et news.json avant publication : `node scripts/validate-catalog.mjs`.
import {readFileSync} from 'node:fs';
import {validateCatalog} from '../assets/records-data.js';
const read=name=>JSON.parse(readFileSync(new URL('../'+name+'.json',import.meta.url),'utf8'));
let errors;
try{errors=validateCatalog({artists:read('artists'),releases:read('releases'),news:read('news')})}catch(error){errors=['Fichier JSON illisible : '+error.message]}
if(errors.length){console.error('Catalogue public à corriger :\n- '+errors.join('\n- '));process.exit(1)}
console.log('Catalogue public cohérent.');
