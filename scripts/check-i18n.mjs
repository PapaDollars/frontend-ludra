// Vérifie les traductions de l'interface : mêmes clés en français et en anglais, et chaque t('…') du code existe.
//   npm run i18n:check
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const lang = (l) => {
  const dir = path.join(root, 'src/language', l);
  const out = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const ns = f === 'translate.json' ? null : f === 'components.json' ? 'ui' : f.replace('.json', '');
    Object.assign(out, ns ? { [ns]: data } : data);
  }
  return out;
};
const flat = (o, p = '', acc = new Map()) => {
  for (const [k, v] of Object.entries(o)) {
    const key = p ? `${p}.${k}` : k;
    if (v && typeof v === 'object') flat(v, key, acc); else acc.set(key, v);
  }
  return acc;
};
const fr = flat(lang('fr'));
const en = flat(lang('en'));
const base = (k) => k.replace(/_(one|other|zero)$/, '');
const frBase = new Set([...fr.keys()].map(base));
const enBase = new Set([...en.keys()].map(base));
const problems = [];
for (const k of frBase) if (!enBase.has(k)) problems.push(`manque en anglais : ${k}`);
for (const k of enBase) if (!frBase.has(k)) problems.push(`manque en français : ${k}`);

// Clés littérales utilisées dans le code
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.(tsx?|mts)$/.test(e.name) ? [path.join(d, e.name)] : []));
for (const file of walk(path.join(root, 'src'))) {
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(/\b(?:t|tr|i18n\.t)\(\s*['"]([a-zA-Z0-9_.]+)['"]/g)) {
    if (!frBase.has(m[1]) && !frBase.has(base(m[1]))) problems.push(`clé inconnue ${m[1]} dans ${path.relative(root, file)}`);
  }
}
if (problems.length) { console.error(problems.join('\n')); console.error(`\n${problems.length} problème(s).`); process.exit(1); }
console.log(`Traductions OK : ${fr.size} textes, français et anglais alignés.`);
