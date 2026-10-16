import sharp from 'sharp';
// Re-export from approved masters, never enlarge the existing small derivatives.
const sources = 'docs/work/rebuild-audit-2026-10-15/assets/';
await sharp(`${sources}pami-kitten-avatar.png`).resize(384,384,{withoutEnlargement:true}).webp({quality:92,alphaQuality:100}).toFile('public/brand/pami-avatar.webp');
await sharp(`${sources}pami-kitten-expressions.png`).webp({quality:90,alphaQuality:100}).toFile('public/brand/pami-atlas-retina.webp');
console.log('Pami avatar384 and native-resolution atlas exported from approved masters.');
