const fs = require('fs');
const path = require('path');

// Files to process from the old project
const pages = [
  { file: 'CityVieweng - Easy-Cards.Net.html', lang: 'en' },
  { file: 'CityViewarabic - Easy-Cards.Net.html', lang: 'ar' },
  { file: 'cityviewHebrew - Easy-Cards.Net.html', lang: 'he' },
  { file: 'CityView - Easy-Cards.Net.html', lang: 'home' }
];

const ROOT_DIR = path.join(__dirname, '..');
const OLD_DIR = path.join(ROOT_DIR, 'old');

// Very small, dependency-free HTML helper
function getTagText(html, tagName) {
  const regex = new RegExp(`<${tagName}[^>]*>([\s\S]*?)<\/${tagName}>`, 'ig');
  const results = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    const inner = match[1]
      .replace(/<br\s*\/?\s*>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&nbsp;/g, ' ');
    results.push(inner.trim());
  }
  return results;
}

function extractFromHtml(html, lang) {
  const menuItems = [];

  // Find all prices like "65 ₪"
  const priceRegex = /(\d+)\s*₪/g;
  const priceMatches = [];
  let m;
  while ((m = priceRegex.exec(html)) !== null) {
    priceMatches.push({
      value: Number(m[1]),
      index: m.index
    });
  }

  // For each price, look backwards for the nearest H6 block which usually contains the name/description
  priceMatches.forEach((price) => {
    const searchWindowStart = Math.max(0, price.index - 4000);
    const windowHtml = html.slice(searchWindowStart, price.index);

    const h6Texts = getTagText(windowHtml, 'h6');
    if (!h6Texts.length) {
      return;
    }

    const last = h6Texts[h6Texts.length - 1];
    const parts = last.split(/\n+/).map((p) => p.trim()).filter(Boolean);

    const name = parts[0] || null;
    const description = parts.slice(1).join(' ') || null;

    if (!name) return;

    menuItems.push({
      name,
      description: description || null,
      price: price.value,
      currency: 'ILS',
      sourceLang: lang
    });
  });

  // Deduplicate by name+price
  const unique = [];
  const seen = new Set();
  for (const item of menuItems) {
    const key = `${item.sourceLang}::${item.name}::${item.price}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }

  // Asset extraction from HTML itself
  const images = new Set();
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  while ((m = imgRegex.exec(html)) !== null) {
    images.add(m[1]);
  }

  // Any url(...) in inline styles etc.
  const urlRegex = /url\((['"]?)([^'"\)]+)\1\)/gi;
  const allUrls = new Set();
  while ((m = urlRegex.exec(html)) !== null) {
    allUrls.add(m[2]);
  }

  const fonts = new Set();
  const backgrounds = new Set();

  for (const u of allUrls) {
    if (/\.(woff2?|ttf|otf|eot)(\?|$)/i.test(u)) {
      fonts.add(u);
    } else if (/\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(u)) {
      backgrounds.add(u);
    }
  }

  // Also pick stylesheet links that look like font providers
  const linkRegex = /<link[^>]+href=["']([^"']+)["'][^>]*>/gi;
  let lm;
  while ((lm = linkRegex.exec(html)) !== null) {
    const href = lm[1];
    if (/google-fonts|fonts\.googleapis\.com/i.test(href) || /\.(woff2?|ttf|otf|eot)(\?|$)/i.test(href)) {
      fonts.add(href);
    }
  }

  return {
    menuItems: unique,
    assets: {
      images: Array.from(images),
      fonts: Array.from(fonts),
      backgrounds: Array.from(backgrounds)
    }
  };
}

function extractFromCssInFolder(folderPath) {
  const fonts = new Set();
  const backgrounds = new Set();

  if (!fs.existsSync(folderPath)) return { fonts: [], backgrounds: [] };

  const entries = fs.readdirSync(folderPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(folderPath, entry.name);
    if (entry.isDirectory()) {
      const nested = extractFromCssInFolder(fullPath);
      nested.fonts.forEach((f) => fonts.add(f));
      nested.backgrounds.forEach((b) => backgrounds.add(b));
      continue;
    }

    if (!entry.name.toLowerCase().endsWith('.css')) continue;

    const css = fs.readFileSync(fullPath, 'utf8');
    const urlRegex = /url\((['"]?)([^'"\)]+)\1\)/gi;
    let m;
    while ((m = urlRegex.exec(css)) !== null) {
      const u = m[2];
      if (/\.(woff2?|ttf|otf|eot)(\?|$)/i.test(u)) {
        fonts.add(u);
      } else if (/\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(u)) {
        backgrounds.add(u);
      }
    }
  }

  return {
    fonts: Array.from(fonts),
    backgrounds: Array.from(backgrounds)
  };
}

// Collect static asset files (images, fonts, etc.) that live in the *_files
// folders, even if they are not referenced in CSS/HTML.
function collectStaticAssetsFromFolder(folderPath) {
  const images = new Set();
  const fonts = new Set();

  if (!fs.existsSync(folderPath)) {
    return { images: [], fonts: [] };
  }

  const entries = fs.readdirSync(folderPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(folderPath, entry.name);

    if (entry.isDirectory()) {
      const nested = collectStaticAssetsFromFolder(fullPath);
      nested.images.forEach((i) => images.add(i));
      nested.fonts.forEach((f) => fonts.add(f));
      continue;
    }

    const lower = entry.name.toLowerCase();
    if (/\.(png|jpe?g|webp|gif|svg)$/i.test(lower)) {
      images.add(fullPath);
    } else if (/\.(woff2?|ttf|otf|eot)$/i.test(lower)) {
      fonts.add(fullPath);
    }
  }

  return {
    images: Array.from(images),
    fonts: Array.from(fonts)
  };
}

function main() {
  const result = {
    menus: {},
    assets: {
      images: new Set(),
      fonts: new Set(),
      backgrounds: new Set()
    }
  };

  pages.forEach((page) => {
    const htmlPath = path.join(OLD_DIR, page.file);
    if (!fs.existsSync(htmlPath)) return;

    const html = fs.readFileSync(htmlPath, 'utf8');
    const data = extractFromHtml(html, page.lang);

    result.menus[page.lang] = data.menuItems;

    data.assets.images.forEach((i) => result.assets.images.add(i));
    data.assets.fonts.forEach((f) => result.assets.fonts.add(f));
    data.assets.backgrounds.forEach((b) => result.assets.backgrounds.add(b));

    const assetsFolder = path.join(
      OLD_DIR,
      page.file.replace(/\.html?$/i, '') + '_files'
    );

    const cssAssets = extractFromCssInFolder(assetsFolder);
    cssAssets.fonts.forEach((f) => result.assets.fonts.add(f));
    cssAssets.backgrounds.forEach((b) => result.assets.backgrounds.add(b));

    const staticAssets = collectStaticAssetsFromFolder(assetsFolder);
    staticAssets.images.forEach((i) => result.assets.images.add(i));
    staticAssets.fonts.forEach((f) => result.assets.fonts.add(f));
  });

  const output = {
    menus: result.menus,
    assets: {
      images: Array.from(result.assets.images),
      fonts: Array.from(result.assets.fonts),
      backgrounds: Array.from(result.assets.backgrounds)
    }
  };

  const outDir = path.join(__dirname, 'extracted');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outPath = path.join(outDir, 'menu-data.json');
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');

  console.log('Wrote extracted data to:', outPath);
}

main();
