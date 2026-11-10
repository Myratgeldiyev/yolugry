// Fails when a translation is missing: the three message files must have the
// same keys, and every `t('key')` used in the code must exist in them.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const LOCALES = ['en', 'tk', 'ru'];
const messages = Object.fromEntries(
  LOCALES.map((l) => [
    l,
    JSON.parse(readFileSync(`messages/${l}.json`, 'utf8')),
  ]),
);
const problems = [];

const keysOf = (m) =>
  Object.entries(m).flatMap(([ns, v]) =>
    Object.keys(v).map((k) => `${ns}.${k}`),
  );
const all = new Set(LOCALES.flatMap((l) => keysOf(messages[l])));
for (const l of LOCALES) {
  const own = new Set(keysOf(messages[l]));
  for (const key of all)
    if (!own.has(key)) problems.push(`${l}.json: missing ${key}`);
}

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? walk(join(dir, e.name))
      : /\.tsx?$/.test(e.name)
        ? [join(dir, e.name)]
        : [],
  );
for (const file of walk('src')) {
  const source = readFileSync(file, 'utf8');
  const hooks = source.matchAll(
    /const (\w+) = (?:await )?(?:useTranslations|getTranslations)\(\s*['"](\w+)['"]\s*\)/g,
  );
  for (const [, name, ns] of hooks) {
    const calls = source.matchAll(
      new RegExp(`(?<![\\w.])${name}\\(\\s*(['"])((?:(?!\\1).)+)\\1`, 'g'),
    );
    for (const [, , key] of calls) {
      if (!all.has(`${ns}.${key}`))
        problems.push(`${file}: ${ns}.${key} is not defined`);
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} translation problem(s)`);
  process.exit(1);
}
console.log(`i18n ok: ${all.size} keys in ${LOCALES.join(', ')}`);
