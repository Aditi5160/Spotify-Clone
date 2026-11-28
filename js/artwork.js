const artCache = new Map();

function seededRandom(seed) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawFilmGrain(ctx, w, h, rand, alpha = 0.05) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (rand() - 0.5) * 255 * alpha;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);
}

export function getCoverArt(spec) {
  if (spec?.image) return spec.image;
  const key = `cover:${spec.id}`;
  if (artCache.has(key)) return artCache.get(key);

  const size = 480;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(spec.id + (spec.title || ''));

  const [c1, c2, c3] = spec.palette || ['#2b1055', '#7597de', '#ff6b6b'];

  // Base atmospheric gradient
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, c1);
  bg.addColorStop(0.55, c2);
  bg.addColorStop(1, c3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Glowing radial spotlights
  for (let i = 0; i < 3; i++) {
    const gx = rand() * size;
    const gy = rand() * size;
    const gr = size * (0.35 + rand() * 0.45);
    const rad = ctx.createRadialGradient(gx, gy, 10, gx, gy, gr);
    rad.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(255,190,110,0.24)');
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, size, size);
  }

  // Motif-specific visual art
  const motif = spec.motif || 'waves';
  ctx.save();
  if (motif === 'concert') {
    // Stage spotlight beams + glowing crowd energy
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(size * 0.5, 40);
      const spread = (i - 2.5) * 95;
      ctx.lineTo(size * 0.5 + spread - 50, size);
      ctx.lineTo(size * 0.5 + spread + 50, size);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 195, 110, ${0.06 + rand() * 0.08})`;
      ctx.fill();
    }
    // Silhouetted stage figure + crowd dots
    ctx.fillStyle = 'rgba(10, 8, 22, 0.72)';
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.92, size * 0.55, size * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,210,120,0.65)' : 'rgba(255,120,70,0.45)';
      ctx.beginPath();
      ctx.arc(rand() * size, size * 0.65 + rand() * size * 0.35, 2 + rand() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (motif === 'frame') {
    // Ornate gilded gallery frame + floating golden butterflies (like KALYANI)
    ctx.fillStyle = 'rgba(20, 4, 6, 0.45)';
    ctx.fillRect(0, 0, size, size);
    const pad = 74;
    const innerGrad = ctx.createLinearGradient(pad, pad, size - pad, size - pad);
    innerGrad.addColorStop(0, '#ffd89b');
    innerGrad.addColorStop(0.5, '#c86d3b');
    innerGrad.addColorStop(1, '#3b1512');
    ctx.fillStyle = innerGrad;
    ctx.fillRect(pad, pad, size - pad * 2, size - pad * 2);

    ctx.strokeStyle = '#f5cb75';
    ctx.lineWidth = 10;
    ctx.strokeRect(pad, pad, size - pad * 2, size - pad * 2);
    ctx.strokeStyle = 'rgba(255, 232, 168, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad + 12, pad + 12, size - (pad + 12) * 2, size - (pad + 12) * 2);

    // Butterflies
    for (let i = 0; i < 9; i++) {
      const bx = 40 + rand() * (size - 80);
      const by = 40 + rand() * (size - 80);
      const bsize = 8 + rand() * 8;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate((rand() - 0.5) * 0.9);
      ctx.fillStyle = 'rgba(255, 206, 98, 0.85)';
      ctx.beginPath();
      ctx.ellipse(-bsize * 0.5, 0, bsize * 0.65, bsize * 0.4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(bsize * 0.5, 0, bsize * 0.65, bsize * 0.4, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (motif === 'retro') {
    // Retro neon TV / poster border aesthetic
    ctx.strokeStyle = 'rgba(255, 84, 148, 0.9)';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, size - 36, size - 36);
    ctx.fillStyle = 'rgba(15, 28, 18, 0.58)';
    ctx.fillRect(42, 130, size - 84, size - 210);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 130, size - 84, size - 210);
    // Vinyl disc peeking
    ctx.beginPath();
    ctx.arc(size * 0.65, size * 0.58, 95, 0, Math.PI * 2);
    ctx.fillStyle = '#111';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size * 0.65, size * 0.58, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
  } else if (motif === 'royal') {
    // Regal palace arch & golden filigree
    ctx.fillStyle = 'rgba(20, 10, 5, 0.35)';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(245, 200, 110, 0.72)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(size / 2, size * 0.48, 150, Math.PI, 0);
    ctx.lineTo(size / 2 + 150, size - 55);
    ctx.lineTo(size / 2 - 150, size - 55);
    ctx.closePath();
    ctx.stroke();
    for (let r = 40; r <= 120; r += 26) {
      ctx.beginPath();
      ctx.arc(size / 2, size * 0.45, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 215, 130, ${0.35 - r * 0.002})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (motif === 'noir') {
    // Cinema noir tilted stripes & skyline glow
    ctx.fillStyle = 'rgba(12, 15, 22, 0.45)';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(110,180,255,0.08)';
      ctx.fillRect(i * 64, 0, 36, size);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, size * 0.66, size, size * 0.34);
  } else {
    // Abstract concentric audio waves
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, 55 + i * 38, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.24 - i * 0.03})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  ctx.restore();

  // Subtle dark bottom scrim for crisp typography
  const scrim = ctx.createLinearGradient(0, size * 0.45, 0, size);
  scrim.addColorStop(0, 'rgba(0,0,0,0)');
  scrim.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, size, size);

  // Editorial album badge & title typography
  if (spec.badgeText) {
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '700 18px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(spec.badgeText.toUpperCase(), size / 2, 52);
  }

  if (spec.coverTitle) {
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 16;
    ctx.font = '800 38px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    const lines = wrapText(ctx, spec.coverTitle, size - 72);
    const startY = size - 48 - (lines.length - 1) * 40;
    lines.forEach((line, idx) => {
      ctx.fillText(line, size / 2, startY + idx * 42);
    });
    ctx.shadowBlur = 0;
  }

  drawFilmGrain(ctx, size, size, rand, 0.04);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  artCache.set(key, dataUrl);
  return dataUrl;
}

export function getArtistAvatar(artist) {
  if (artist?.image) return artist.image;
  const key = `artist:${artist.id}`;
  if (artCache.has(key)) return artCache.get(key);

  const size = 400;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(artist.id + artist.name);

  const [c1, c2] = artist.palette || ['#1db954', '#191414'];

  // Studio portrait backdrop
  const bg = ctx.createRadialGradient(size * 0.35, size * 0.3, 20, size * 0.5, size * 0.5, size * 0.72);
  bg.addColorStop(0, c2);
  bg.addColorStop(1, c1);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Soft rim light halo
  const rim = ctx.createRadialGradient(size * 0.5, size * 0.42, 40, size * 0.5, size * 0.45, 180);
  rim.addColorStop(0, 'rgba(255,255,255,0.22)');
  rim.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, size, size);

  // Stylized artist silhouette + instrument/mic motif
  ctx.save();
  ctx.fillStyle = 'rgba(14, 14, 18, 0.78)';
  // Shoulders
  ctx.beginPath();
  ctx.ellipse(size * 0.5, size * 0.94, 130, 105, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.42, 62, 0, Math.PI * 2);
  ctx.fill();

  // Subtle rim highlight on head & shoulders
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.42, 62, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();

  // Monogram initials on chest / center badge
  const initials = artist.name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '800 44px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initials, size * 0.5, size * 0.42);

  // Floating subtle soundwave rings
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.45, 110 + i * 32, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${0.12 - i * 0.03})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();

  drawFilmGrain(ctx, size, size, rand, 0.035);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  artCache.set(key, dataUrl);
  return dataUrl;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}
