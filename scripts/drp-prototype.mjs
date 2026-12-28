// Prototype only: node scripts/drp-prototype.mjs project.drp 20 [out.drp]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { downgradeDrp } from '../src/lib/drp.js';
const [src, target, out = src?.replace(/\.drp$/i, `_for_${target}.drp`)] = process.argv.slice(2);
if (!src || !['19', '20'].includes(target)) { console.error('Usage: node scripts/drp-prototype.mjs project.drp 19|20 [out.drp]'); process.exit(1); }
if (existsSync(out)) { console.error(`${out} already exists`); process.exit(1); }
const { bytes, report } = downgradeDrp(new Uint8Array(readFileSync(src)), Number(target));
writeFileSync(out, bytes);
console.log(JSON.stringify(report, null, 2)); console.log('Written:', out);
