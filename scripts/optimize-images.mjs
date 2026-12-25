import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const RAW_DIR = path.resolve('raw-images');
const OUT_DIR = path.resolve('public/images');

const SIZES_BY_PREFIX = {
  'hero-': [640, 1024, 1440],
  'banner-': [640, 1024, 1440],
  'showroom-': [480, 800, 1200],
  default: [400, 800],
};

function getWidths(file) {
  for (const [prefix, widths] of Object.entries(SIZES_BY_PREFIX)) {
    if (prefix !== 'default' && file.startsWith(prefix)) return widths;
  }
  return SIZES_BY_PREFIX.default;
}

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const entries = await fs.readdir(RAW_DIR);
  const images = entries.filter((f) => /\.(png|jpe?g|webp)$/i.test(f));

  if (images.length === 0) {
    console.log('No raw images found in raw-images/');
    return;
  }

  for (const file of images) {
    const input = path.join(RAW_DIR, file);
    const base = path.parse(file).name;
    const widths = getWidths(file);
    const meta = await sharp(input).metadata();

    for (const width of widths) {
      const targetWidth = Math.min(width, meta.width || width);
      const outBase = path.join(OUT_DIR, `${base}-${width}`);

      await sharp(input)
        .resize({ width: targetWidth, withoutEnlargement: true })
        .avif({ quality: 58, effort: 5 })
        .toFile(`${outBase}.avif`);

      await sharp(input)
        .resize({ width: targetWidth, withoutEnlargement: true })
        .webp({ quality: 78, effort: 5 })
        .toFile(`${outBase}.webp`);
    }

    // Fallback default JPG/WebP size for OG/schema tags
    const maxW = widths[widths.length - 1];
    await sharp(input)
      .resize({ width: Math.min(maxW, meta.width || maxW), withoutEnlargement: true })
      .jpeg({ quality: 82, progressive: true })
      .toFile(path.join(OUT_DIR, `${base}.jpg`));

    console.log(`Optimized ${file} -> ${widths.join(', ')}px (AVIF + WebP + JPG fallback)`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
