const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const OLD_DIR = path.join(ROOT_DIR, 'old');

function walkFiles(dir, exts) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else {
      const lower = entry.name.toLowerCase();
      if (exts.some((e) => lower.endsWith(e))) {
        results.push(full);
      }
    }
  }
  return results;
}

function normalizeRel(p) {
  return path.relative(ROOT_DIR, p).replace(/\\/g, '/');
}

function addToMap(map, key, file) {
  if (!key) return;
  if (!map[key]) map[key] = new Set();
  map[key].add(file);
}

function extractFromFile(filePath, fontFilesMap, fontFamiliesMap) {
  const rel = normalizeRel(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const text = fs.readFileSync(filePath, 'utf8');

  // 1) Font file URLs via url(...)
  const urlRegex = /url\((['"]?)([^'"\)]+)\1\)/gi;
  let m;
  while ((m = urlRegex.exec(text)) !== null) {
    const url = m[2];
    if (/\.(woff2?|ttf|otf|eot)(\?|$)/i.test(url)) {
      addToMap(fontFilesMap, url, rel);
    }
  }

  // 2) <link ... href="..."> in HTML that look like font CSS / font providers
  if (ext === '.html' || ext === '.htm') {
    const linkRegex = /<link[^>]+href=["']([^"']+)["'][^>]*>/gi;
    let lm;
    while ((lm = linkRegex.exec(text)) !== null) {
      const href = lm[1];
      if (/fonts\\.googleapis\\.com/i.test(href) || /google-fonts/i.test(href) || /font/i.test(href)) {
        addToMap(fontFilesMap, href, rel);
      }
    }
  }

  // 3) font-family declarations
  const ffRegex = /font-family\s*:\s*([^;{}]+)[;{]/gi;
  let fm;
  const genericFamilies = new Set([
    'serif',
    'sans-serif',
    'monospace',
    'cursive',
    'fantasy',
    'system-ui',
    'ui-sans-serif',
    'ui-serif',
    'ui-monospace',
    'ui-rounded'
  ]);

  while ((fm = ffRegex.exec(text)) !== null) {
    const raw = fm[1];
    const parts = raw.split(',');
    for (let p of parts) {
      p = p.trim().replace(/^['"]|['"]$/g, '');
      if (!p) continue;
      if (genericFamilies.has(p.toLowerCase())) continue;
      addToMap(fontFamiliesMap, p, rel);
    }
  }
}

function main() {
  const fontFilesMap = {};
  const fontFamiliesMap = {};

  const files = [
    ...walkFiles(OLD_DIR, ['.css']),
    ...walkFiles(OLD_DIR, ['.html', '.htm'])
  ];

  files.forEach((file) => {
    extractFromFile(file, fontFilesMap, fontFamiliesMap);
  });

  // Convert Sets to sorted arrays
  const fontFiles = {};
  for (const [key, value] of Object.entries(fontFilesMap)) {
    fontFiles[key] = Array.from(value).sort();
  }

  const fontFamilies = {};
  for (const [key, value] of Object.entries(fontFamiliesMap)) {
    fontFamilies[key] = Array.from(value).sort();
  }

  const out = {
    fontFiles,
    fontFamilies
  };

  const outDir = path.join(__dirname, 'extracted');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outPath = path.join(outDir, 'font-usage.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('Wrote font usage to:', outPath);
}

main();
