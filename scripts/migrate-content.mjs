import { readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const contentDir = join(__dirname, '..', 'src', 'content');

async function* walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(path);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      yield path;
    }
  }
}

async function migrate() {
  const counts = { files: 0, imagePaths: 0, mdLinks: 0, homeFrontmatter: 0 };

  for await (const filePath of walk(contentDir)) {
    counts.files++;
    let content = await readFile(filePath, 'utf-8');

    // Replace relative image paths like ../images/xxx.png -> /images/xxx.png
    const original = content;
    content = content.replace(/\.\.\/images\//g, '/images/');
    content = content.replace(/\.\/images\//g, '/images/');
    if (content !== original) counts.imagePaths++;

    // Convert internal .md links to Astro routes
    // Examples:
    //   [text](./01-app-installation.md) -> [text](/guide/01-app-installation)
    //   [text](../platform/cli.md) -> [text](/platform/cli)
    //   [text](./task-design.md) -> [text](/practice/task-design) when in practice/
    //   [text](index.md) -> [text](/guide/) when in guide/
    const fileDir = dirname(relative(contentDir, filePath));
    const currentSection = fileDir.split(/[\\/]/)[0];

    content = content.replace(
      /\]\((\.{1,2}\/[^)]+\.md)(?:#[^)]*)?\)/g,
      (match, linkPath) => {
        counts.mdLinks++;
        // Remove .md extension
        let clean = linkPath.replace(/\.md$/, '');
        // Resolve relative path against current file directory
        const targetPath = join(contentDir, fileDir, clean);
        const relTarget = relative(contentDir, targetPath).replace(/\\/g, '/');
        // If it ends with 'index', treat as directory root
        const route = relTarget.replace(/\/?index$/, '') || '/';
        return match.replace(linkPath, route);
      }
    );

    // Convert absolute-style internal links ending in .md, e.g. /guide/01-app-installation.md
    content = content.replace(
      /\]\(\/([^)]+)\.md(?:#[^)]*)?\)/g,
      (match, route) => {
        counts.mdLinks++;
        const clean = route.replace(/\/?index$/, '') || '/';
        return match.replace(`/${route}.md`, clean === '/' ? '/' : `/${clean}`);
      }
    );

    // Convert relative internal links without extension, e.g. [text](guide/01-app-installation) or [text](configuration/cli-options)
    // These are relative to the current section directory in VuePress, but should be absolute in Astro.
    content = content.replace(
      /\]\(([a-zA-Z0-9_-]+\/[a-zA-Z0-9_\-\/]+)(?:#[^)]*)?\)/g,
      (match, linkPath) => {
        counts.mdLinks++;
        const clean = linkPath.replace(/\/?index$/, '') || '/';
        return match.replace(linkPath, clean === '/' ? '/' : `/${clean}`);
      }
    );

    // Remove VuePress-specific home frontmatter fields
    if (content.includes('home: true') || content.includes('pageClass:')) {
      const before = content;
      content = content
        .replace(/^home:\s*true\s*\n?/gm, '')
        .replace(/^icon:\s*home\s*\n?/gm, '')
        .replace(/^pageClass:\s*[^\n]+\n?/gm, '')
        .replace(/^actions:\s*\n([\s\S]*?)(?=^\w|^---|\n\n)/gm, '');
      if (content !== before) counts.homeFrontmatter++;
    }

    // Convert VuePress-style containers ::: tip / warning / info / danger into neobrutalism HTML callouts
    const containerRegex = /:::\s*(tip|warning|info|danger|details)(?:\s+(.*?))?[\r\n]+([\s\S]*?)[\r\n]+:::/g;
    content = content.replace(containerRegex, (match, type, title, body) => {
      const safeTitle = (title || '').trim() || defaultCalloutTitle(type);
      return `<div class="neo-callout neo-callout-${type}">\n<div class="neo-callout-title">${safeTitle}</div>\n<div class="neo-callout-content">\n\n${body.trim()}\n\n</div>\n</div>`;
    });

    await writeFile(filePath, content, 'utf-8');
  }

  console.log('Migration complete:', counts);
}

function defaultCalloutTitle(type) {
  switch (type) {
    case 'tip': return '提示';
    case 'warning': return '注意';
    case 'info': return '说明';
    case 'danger': return '警告';
    case 'details': return '详情';
    default: return type;
  }
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
