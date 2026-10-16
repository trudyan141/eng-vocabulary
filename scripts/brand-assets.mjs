import sharp from 'sharp';import {writeFile} from 'node:fs/promises';
const avatar='docs/work/rebuild-audit-2026-10-15/assets/pami-kitten-avatar.png';
for(const [name,size,padding] of [['icon-192.png',192,12],['icon-512.png',512,32],['icon-maskable.png',512,90],['apple-touch-icon.png',180,12],['favicon-16x16.png',16,0],['favicon-32x32.png',32,0],['favicon.png',64,2],['android-chrome-192x192.png',192,12],['android-chrome-512x512.png',512,32]]){
 const cat=await sharp(avatar).resize(size-padding*2,size-padding*2,{fit:'contain'}).png().toBuffer();await sharp({create:{width:size,height:size,channels:4,background:'#F0E7FB'}}).composite([{input:cat,gravity:'centre'}]).png().toFile(`public/${name}`);
}
const png=await sharp('public/favicon-32x32.png').png().toBuffer(),header=Buffer.alloc(22);header.writeUInt16LE(1,2);header.writeUInt16LE(1,4);header[6]=32;header[7]=32;header.writeUInt16LE(1,10);header.writeUInt16LE(32,12);header.writeUInt32LE(png.length,14);header.writeUInt32LE(22,18);await writeFile('public/favicon.ico',Buffer.concat([header,png]));
const embed=(await sharp(avatar).resize(64,64).webp().toBuffer()).toString('base64');const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#F0E7FB"/><image href="data:image/webp;base64,${embed}" width="60" height="60" x="2" y="2"/></svg>`;await writeFile('public/favicon.svg',svg);await writeFile('public/brand-mark.svg',svg);
console.log('Pami favicon, Apple, app and maskable derivatives generated.');
for(const [name,size,quality] of [['pami-atlas-small.webp',384,75],['pami-atlas.webp',768,75]])await sharp('public/brand/pami-expressions.webp').resize(size,size).webp({quality,alphaQuality:90}).toFile(`public/brand/${name}`);

await import('./pami-retina.mjs');
