// Optional portable copy. GitHub Pages serves docs/ directly.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const source = new URL('../docs/', import.meta.url);
const dest = new URL('../dist/', import.meta.url);
const read = (name) => readFileSync(new URL(name, source), 'utf8');
const illustration =
  'data:image/svg+xml;base64,' + Buffer.from(read('assets/hero.svg')).toString('base64');
const page = read('index.html')
  .replace(
    /<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/,
    (_, file) => '<style>' + read(file) + '</style>'
  )
  .replace(/<script\s+defer\s+src="([^"]+)"><\/script>/g, (_, file) => {
    const js = read(file)
      .replaceAll('./assets/hero.svg', illustration)
      .replace(/<\/script/gi, '<\\/script');
    return '<script>\n' + js + '\n</script>';
  });
const scripts = page.match(/<script>[\s\S]*?<\/script>/g);
if (!scripts || scripts.length !== 13 || !page.includes('<style>') || !page.includes(illustration))
  throw new Error('Check asset references in docs/index.html');
const standalone = page
  .replace(/<script>[\s\S]*?<\/script>/g, '')
  .replace('</body>', () => scripts.join('\n') + '\n</body>');
mkdirSync(dest, { recursive: true });
writeFileSync(new URL('StructLab.html', dest), standalone);
console.log('Portable page written to dist/StructLab.html');
