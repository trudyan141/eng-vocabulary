import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const files = [resolve('AGENTS.md'), resolve('README.md')];
function walk(directory) {
  for (const name of readdirSync(directory)) {
    if (name === 'archive') continue;
    const path = resolve(directory, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.md')) files.push(path);
  }
}
walk(resolve('docs'));
const errors = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].split('#')[0];
    if (!target || /^(https?:|mailto:|app:)/.test(target)) continue;
    if (!existsSync(resolve(dirname(file), target))) errors.push(`${file.slice(root.length + 1)}: missing ${target}`);
  }
}
for (const name of readdirSync('.agents/skills')) {
  const skill = resolve('.agents/skills', name, 'SKILL.md');
  if (!existsSync(skill)) { errors.push(`Missing SKILL.md: ${name}`); continue; }
  const text = readFileSync(skill, 'utf8');
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---/);
  if (!frontmatter || !/^name: /m.test(frontmatter[1]) || !/^description: /m.test(frontmatter[1])) errors.push(`Invalid skill metadata: ${name}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Validated ${files.length} active docs and shared skill metadata. Root instructions: ${readFileSync('AGENTS.md', 'utf8').length} characters (not an exact token count).`);
