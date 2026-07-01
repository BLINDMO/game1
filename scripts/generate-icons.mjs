import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

mkdirSync('public/icons', { recursive: true })

function svg(size, maskable) {
  const pad = maskable ? size * 0.16 : size * 0.08
  const tagW = size - pad * 2
  const tagH = tagW * 0.68
  const x = pad
  const y = (size - tagH) / 2
  const holeR = size * 0.045
  return `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#C9A876"/>
  <g transform="rotate(-6 ${size / 2} ${size / 2})">
    <rect x="${x}" y="${y}" width="${tagW}" height="${tagH}" rx="${size * 0.03}" fill="#1F2421"/>
    <circle cx="${x + tagW * 0.16}" cy="${y + tagH * 0.5}" r="${holeR}" fill="#C9A876"/>
    <text x="${x + tagW * 0.58}" y="${y + tagH * 0.68}" font-family="Georgia, serif" font-weight="700" font-size="${tagH * 0.55}" fill="#C6A15B" text-anchor="middle">F</text>
  </g>
</svg>`
}

const jobs = [
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-192-maskable.png', size: 192, maskable: true },
  { file: 'icon-512-maskable.png', size: 512, maskable: true },
]

for (const job of jobs) {
  await sharp(Buffer.from(svg(job.size, job.maskable))).png().toFile(`public/icons/${job.file}`)
  console.log('wrote', job.file)
}
