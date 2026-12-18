// Génère supabase/seed_phrases.sql à partir de supabase/phrases_du_jour.json
// Usage : npm run seed
import { readFileSync, writeFileSync } from 'node:fs';

const phrases = JSON.parse(readFileSync('supabase/phrases_du_jour.json', 'utf8'));
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

const rows = phrases
  .map((p) => `  (${Number(p.id)}, ${q(p.categorie)}, ${q(p.allemand)}, ${q(p.francais)})`)
  .join(',\n');

const sql = `-- Généré par scripts/build-seed.mjs : ${phrases.length} phrases
insert into public.phrases (id, categorie, allemand, francais) values
${rows}
on conflict (id) do update set
  categorie = excluded.categorie,
  allemand  = excluded.allemand,
  francais  = excluded.francais;
`;

writeFileSync('supabase/seed_phrases.sql', sql);
console.log(`seed_phrases.sql : ${phrases.length} phrases`);
