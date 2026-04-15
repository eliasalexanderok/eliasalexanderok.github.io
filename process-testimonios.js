const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const BASE = 'D:/web';
const SRC = path.join(BASE, 'Testimonios');
const CASES = path.join(BASE, 'assets/cases');
const VIDEO = path.join(BASE, 'assets/video');

// Create output directories
fs.mkdirSync(CASES, { recursive: true });
fs.mkdirSync(VIDEO, { recursive: true });

// Copy video
const videoSrc = path.join(SRC, 'Video Hero.mp4');
const videoDst = path.join(VIDEO, 'hero.mp4');

async function copyVideo() {
  fs.copyFileSync(videoSrc, videoDst);
  const stat = fs.statSync(videoDst);
  console.log(`[VIDEO] hero.mp4 copied (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
}

// Image processing tasks
const tasks = [
  // Portrait photos: 600px wide, WebP quality 82
  { src: 'Pamela Monturano.png',    dst: 'pamela-monturano.webp',   width: 600, format: 'webp', quality: 82 },
  { src: 'Pamela Monturano 2.png',  dst: 'pamela-monturano-2.webp', width: 600, format: 'webp', quality: 82 },
  { src: 'Celeste Nardanone.png',   dst: 'celeste-nardanone.webp',  width: 600, format: 'webp', quality: 82 },
  { src: 'Agustina Carlini.png',    dst: 'agustina-carlini.webp',   width: 600, format: 'webp', quality: 82 },
  { src: 'Seguros Grupe.png',       dst: 'grupe-seguros.webp',      width: 600, format: 'webp', quality: 82 },
  { src: 'Boockeeperz.png',         dst: 'bookkeeperz.webp',        width: 600, format: 'webp', quality: 82 },

  // Branding showcase: 900px wide, WebP quality 85
  { src: 'Aura branding 2.png',     dst: 'aura-branding.webp',      width: 900, format: 'webp', quality: 85 },
  { src: 'Aura branding 3.png',     dst: 'aura-branding-2.webp',    width: 900, format: 'webp', quality: 85 },
  { src: 'Aura branding 4.png',     dst: 'aura-branding-3.webp',    width: 900, format: 'webp', quality: 85 },

  // Logos: 400px wide, keep PNG
  { src: 'DotZero.png',             dst: 'dotzero.png',             width: 400, format: 'png',  quality: null },
  { src: 'DotZero 2.png',           dst: 'dotzero-2.png',           width: 400, format: 'png',  quality: null },

  // Aura concept: 700px wide, WebP quality 85
  { src: 'Aura branding.png',       dst: 'aura-concept.webp',       width: 700, format: 'webp', quality: 85 },
];

async function processImage(task) {
  const srcPath = path.join(SRC, task.src);
  const dstPath = path.join(CASES, task.dst);

  try {
    // Check source exists
    if (!fs.existsSync(srcPath)) {
      console.error(`[SKIP] Source not found: ${task.src}`);
      return null;
    }

    const srcStat = fs.statSync(srcPath);
    let pipeline = sharp(srcPath).resize(task.width);

    if (task.format === 'webp') {
      pipeline = pipeline.webp({ quality: task.quality });
    } else if (task.format === 'png') {
      pipeline = pipeline.png({ compressionLevel: 9, adaptiveFiltering: true });
    }

    await pipeline.toFile(dstPath);

    const dstStat = fs.statSync(dstPath);
    const reduction = ((1 - dstStat.size / srcStat.size) * 100).toFixed(1);

    console.log(
      `[OK] ${task.src} -> ${task.dst}  |  ` +
      `${(srcStat.size / 1024).toFixed(0)} KB -> ${(dstStat.size / 1024).toFixed(0)} KB  |  ` +
      `-${reduction}%`
    );

    return { src: task.src, dst: task.dst, srcSize: srcStat.size, dstSize: dstStat.size };
  } catch (err) {
    console.error(`[ERR] ${task.src}: ${err.message}`);
    return null;
  }
}

async function main() {
  console.log('=== CREA Testimonios Image Processing ===\n');

  // Copy video first
  await copyVideo();
  console.log('');

  // Process all images
  console.log('--- Processing images ---');
  const results = [];
  for (const task of tasks) {
    const result = await processImage(task);
    if (result) results.push(result);
  }

  // Summary
  console.log('\n--- Summary ---');
  const totalSrc = results.reduce((s, r) => s + r.srcSize, 0);
  const totalDst = results.reduce((s, r) => s + r.dstSize, 0);
  console.log(`Images processed: ${results.length}/${tasks.length}`);
  console.log(`Total source:     ${(totalSrc / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Total output:     ${(totalDst / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Overall savings:  ${((1 - totalDst / totalSrc) * 100).toFixed(1)}%`);
  console.log('\nDone!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
