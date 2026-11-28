import * as THREE from 'three';

/**
 * Procedural texture generators for realistic skin, eye iris, fabrics, and studio ground.
 * Follows Three.js directives:
 * - Explicit SRGBColorSpace on albedo/color textures
 * - NoColorSpace on bump/normal data textures
 * - Max anisotropy for grazing angles
 */

export function createSkinBumpTexture(anisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Neutral base 128 gray for bump map
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  // Generate micro-dermal pore and stippling pattern
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      // High-frequency cellular noise
      const n1 = Math.sin(x * 0.4) * Math.cos(y * 0.4);
      const n2 = Math.sin(x * 1.2 + y * 0.8) * 0.5;
      const n3 = Math.cos(x * 2.3 - y * 1.9) * 0.25;
      
      // Random subtle pore drops
      const isPore = Math.random() < 0.03 ? -35 : 0;
      const val = 128 + Math.floor((n1 + n2 + n3) * 16) + isPore;
      const clamped = Math.max(0, Math.min(255, val));

      data[idx] = clamped;
      data[idx + 1] = clamped;
      data[idx + 2] = clamped;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.anisotropy = anisotropy;
  return texture;
}

export function createIrisTexture(baseColorHex: string, pupilSize = 0.28, anisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const center = size / 2;
  const radius = size * 0.46;

  // Background sclera / dark rim
  ctx.fillStyle = '#0a0a0f';
  ctx.fillRect(0, 0, size, size);

  // Outer limbal ring (darker perimeter)
  const limbalGrad = ctx.createRadialGradient(center, center, radius * 0.75, center, center, radius);
  limbalGrad.addColorStop(0, baseColorHex);
  limbalGrad.addColorStop(1, '#050508');
  ctx.fillStyle = limbalGrad;
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.fill();

  // Radial fibers (collarette and stroma)
  const numFibers = 360;
  ctx.save();
  ctx.translate(center, center);

  const baseColor = new THREE.Color(baseColorHex);
  const highlightColor = baseColor.clone().offsetHSL(0.04, 0.2, 0.25);
  const shadowColor = baseColor.clone().offsetHSL(-0.04, -0.2, -0.25);

  for (let i = 0; i < numFibers; i++) {
    const angle = (i / numFibers) * Math.PI * 2;
    const fiberLength = radius * (0.4 + Math.random() * 0.55);
    const startR = radius * pupilSize * 0.9;

    ctx.rotate((Math.PI * 2) / numFibers);
    ctx.strokeStyle = i % 3 === 0 
      ? `#${highlightColor.getHexString()}` 
      : i % 2 === 0 
      ? `#${shadowColor.getHexString()}` 
      : baseColorHex;
    ctx.lineWidth = 1 + (i % 2);
    ctx.globalAlpha = 0.35 + Math.random() * 0.45;

    ctx.beginPath();
    ctx.moveTo(startR, 0);
    // Slight zig-zag for natural crypts
    ctx.lineTo(startR + fiberLength * 0.5, (Math.random() - 0.5) * 3);
    ctx.lineTo(fiberLength, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Inner collarette ring
  const collaretteGrad = ctx.createRadialGradient(center, center, radius * 0.32, center, center, radius * 0.42);
  collaretteGrad.addColorStop(0, 'rgba(255, 230, 180, 0.4)');
  collaretteGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = collaretteGrad;
  ctx.beginPath();
  ctx.arc(center, center, radius * 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Pupil (solid black with soft anti-aliased edge)
  const pupilGrad = ctx.createRadialGradient(center, center, radius * (pupilSize - 0.04), center, center, radius * pupilSize);
  pupilGrad.addColorStop(0, '#000000');
  pupilGrad.addColorStop(0.85, '#050505');
  pupilGrad.addColorStop(1, 'rgba(10, 10, 15, 0)');
  ctx.fillStyle = pupilGrad;
  ctx.beginPath();
  ctx.arc(center, center, radius * pupilSize, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

export function createFabricTexture(anisotropy = 4): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Micro-woven twill/honeycomb pattern
  ctx.strokeStyle = '#999999';
  ctx.lineWidth = 1;
  const step = 8;
  for (let x = 0; x < size; x += step) {
    for (let y = 0; y < size; y += step) {
      if ((x / step + y / step) % 2 === 0) {
        ctx.fillStyle = '#6e6e6e';
        ctx.fillRect(x, y, step, step);
        ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
      } else {
        ctx.fillStyle = '#949494';
        ctx.fillRect(x, y, step, step);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(16, 16);
  texture.anisotropy = anisotropy;
  return texture;
}

export function createFloorGridTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#08090d';
  ctx.fillRect(0, 0, size, size);

  const center = size / 2;

  // Concentric studio rings
  ctx.lineWidth = 1.5;
  for (let r = 80; r <= 480; r += 80) {
    ctx.strokeStyle = `rgba(100, 180, 255, ${0.08 + (r / 480) * 0.06})`;
    ctx.beginPath();
    ctx.arc(center, center, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radial spokes
  const spokes = 16;
  ctx.strokeStyle = 'rgba(100, 180, 255, 0.09)';
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.lineTo(center + Math.cos(angle) * 480, center + Math.sin(angle) * 480);
    ctx.stroke();
  }

  // Cross markers at intersection
  ctx.strokeStyle = 'rgba(120, 210, 255, 0.25)';
  ctx.lineWidth = 2;
  const crossSize = 8;
  for (let x = 128; x < size; x += 128) {
    for (let y = 128; y < size; y += 128) {
      ctx.beginPath();
      ctx.moveTo(x - crossSize, y);
      ctx.lineTo(x + crossSize, y);
      ctx.moveTo(x, y - crossSize);
      ctx.lineTo(x, y + crossSize);
      ctx.stroke();
    }
  }

  // Soft vignette
  const vig = ctx.createRadialGradient(center, center, size * 0.2, center, center, size * 0.5);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8, 9, 13, 0.95)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSoftContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const center = size / 2;
  const grad = ctx.createRadialGradient(center, center, 10, center, center, size * 0.45);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  grad.addColorStop(0.25, 'rgba(0, 0, 0, 0.55)');
  grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.2)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}
