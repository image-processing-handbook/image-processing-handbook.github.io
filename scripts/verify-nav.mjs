/**
 * Structural check for the content collection.
 *
 * The schema in `src/content.config.ts` validates types at build time. This
 * covers the things a schema cannot see:
 *   1. `order` values are unique, so reading order is well defined.
 *   2. `ordinal` values are unique across modules, and "00" is the only key
 *      allowed to repeat.
 *   3. Every component referenced in a file is imported, and every import is
 *      used. Asset imports also have to point at a file that exists.
 *   4. Every figure carries a non-empty image prompt.
 *   5. No figure passes a relative string path as its source, which silently
 *      produces a broken image because the bundler never sees it.
 *
 * Run with `npm run verify`.
 */
import { readFileSync, existsSync, globSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const problems = [];
const files = globSync('src/content/docs/**/*.{md,mdx}').sort();

if (files.length === 0) problems.push('No content files found under src/content/docs');

const orders = new Map();
const ordinals = new Map();

for (const file of files) {
  const source = readFileSync(file, 'utf8');
  const frontmatter = source.match(/^---\n([\s\S]*?)\n---/);
  if (!frontmatter) {
    problems.push(`${file}: missing frontmatter`);
    continue;
  }

  const read = (key) => frontmatter[1].match(new RegExp(`^${key}:\\s*'?"?(.*?)'?"?\\s*$`, 'm'))?.[1];

  const order = read('order');
  const ordinal = read('ordinal');

  if (order === undefined) problems.push(`${file}: missing order`);
  else if (orders.has(order)) problems.push(`${file}: order ${order} already used by ${orders.get(order)}`);
  else orders.set(order, file);

  if (ordinal === undefined) problems.push(`${file}: missing ordinal`);
  else if (ordinal !== '00') {
    if (ordinals.has(ordinal)) problems.push(`${file}: ordinal ${ordinal} already used by ${ordinals.get(ordinal)}`);
    else ordinals.set(ordinal, file);
  }

  const body = source.slice(frontmatter[0].length);
  const imports = [...body.matchAll(/^import\s+(\w+)\s+from\s+'([^']+)'/gm)];

  // Component imports start with a capital. Everything else is an asset.
  const components = new Set(imports.filter(([, name]) => /^[A-Z]/.test(name)).map(([, name]) => name));
  const assets = imports.filter(([, name]) => !/^[A-Z]/.test(name));
  const used = new Set([...body.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]));

  for (const name of used) {
    if (!components.has(name)) problems.push(`${file}: <${name}> is used but not imported`);
  }
  for (const name of components) {
    if (!used.has(name)) problems.push(`${file}: ${name} is imported but never used`);
  }

  // Imported assets have to exist and have to be referenced.
  for (const [, name, specifier] of assets) {
    const resolved = resolve(dirname(file), specifier);
    if (!existsSync(resolved)) problems.push(`${file}: import "${specifier}" does not exist`);
    if (!new RegExp(`\\{\\s*${name}\\s*\\}`).test(body)) {
      problems.push(`${file}: ${name} is imported but never referenced`);
    }
  }

  // Attribute values may be single quoted, double quoted, or a JSX expression,
  // because the formatter rewrites quotes freely.
  const attr = (block, name) =>
    block.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)'|\\{)`));

  const figures = [...body.matchAll(/<(Figure|Compare)\b[\s\S]*?\/>/g)];
  for (const [block, tag] of figures) {
    if (!attr(block, 'prompt')) {
      problems.push(`${file}: a <${tag}> block has no image prompt`);
    }
    if (tag === 'Figure' && !attr(block, 'alt')) {
      problems.push(`${file}: a <Figure> block has no alt text`);
    }
    // A relative string path is invisible to the bundler. Images must either
    // be imported, or live in public/ and be referenced from the site root.
    for (const source of ['src', 'beforeSrc', 'afterSrc']) {
      const match = attr(block, source);
      const value = match?.[1] ?? match?.[2];
      if (value !== undefined && !value.startsWith('/')) {
        problems.push(
          `${file}: <${tag} ${source}="${value}"> is a relative path. ` +
            `Import the file and pass ${source}={name}, or move it to public/ and use an absolute path.`,
        );
      }
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

console.log(`Content OK. ${files.length} pages, ${ordinals.size} modules.`);
