import * as THREE from 'three';
import type { CharacterAppearance } from '../types/character';
import type { LoadedCharacterRig } from './realHumanAndAnimeLoader';

export interface SkirtClothVertexData {
  mesh: THREE.Mesh;
  basePositions: Float32Array;
  minY: number;
  maxY: number;
}

export interface HoodieAndCapAttachment {
  capGroup: THREE.Group;
  hoodieGroups: THREE.Group[];
  elaraHairAddons: THREE.Group;
  orangeLockGroup: THREE.Group;
  drapedHoodDynamicGroup: THREE.Group;
  compassPendulumGroup: THREE.Group;
  pouchDynamicGroup: THREE.Group;
  skirtClothTargets: SkirtClothVertexData[];
  confusedQuestionMark: THREE.Sprite;
  hoodieMainMaterial: THREE.MeshPhysicalMaterial;
  hoodieTrimMaterial: THREE.MeshPhysicalMaterial;
  hoodieRibMaterial: THREE.MeshPhysicalMaterial;
  hoodieInnerMaterial: THREE.MeshStandardMaterial;
  capMainMaterial: THREE.MeshPhysicalMaterial;
  capBrimUnderMaterial: THREE.MeshStandardMaterial;
  accentMaterial: THREE.MeshStandardMaterial;
}

let cachedFleeceBump: THREE.CanvasTexture | null = null;
let cachedLeatherBump: THREE.CanvasTexture | null = null;
let cachedLeatherAlbedoTex: THREE.CanvasTexture | null = null;
let cachedTunicAlbedoTex: THREE.CanvasTexture | null = null;
let cachedCargoAlbedoTex: THREE.CanvasTexture | null = null;
let cachedCompassStarTex: THREE.CanvasTexture | null = null;
let cachedPocketCompassDialTex: THREE.CanvasTexture | null = null;
let cachedQuestionMarkTex: THREE.CanvasTexture | null = null;
let cachedOrangeHairTex: THREE.CanvasTexture | null = null;
let cachedCapTwillTex: THREE.CanvasTexture | null = null;

/**
 * Generates a 1024x1024 high-resolution woven cotton twill & 6-panel stitch albedo texture
 * for Elara's structured 6-panel baseball cap crown and curved visor.
 */
function getCapWovenTwillTexture(): THREE.CanvasTexture {
  if (cachedCapTwillTex) return cachedCapTwillTex;
  const W = 1024;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Smooth crown-to-brim tonal shading in neutral luminance (multiplied by capMainMaterial.color)
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#f8fafc'); // Crown apex highlight
  grad.addColorStop(0.45, '#e8eef5'); // Mid crown panels
  grad.addColorStop(0.85, '#dbe4ef'); // Lower crown near sweatband
  grad.addColorStop(1.0, '#cbd5e1'); // Sweatband rim shadow
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Fine diagonal cotton twill micro-weave
  ctx.fillStyle = 'rgba(15, 23, 42, 0.045)';
  for (let y = 0; y < H; y += 4) {
    const offset = (y / 4) % 2 === 0 ? 0 : 2;
    for (let x = offset; x < W; x += 4) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // 6-panel gore seam twin-needle stitch lines & embroidered ventilation eyelets
  for (let p = 0; p <= 6; p++) {
    const sx = (p / 6) * W;
    // Center seam shadow groove
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, H);
    ctx.stroke();

    // Twin-needle parallel stitch lines on either side of each panel seam
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 238, 252, 0.26)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    for (const dx of [-5, 5]) {
      ctx.beginPath();
      ctx.moveTo(sx + dx, 0);
      ctx.lineTo(sx + dx, H);
      ctx.stroke();
    }
    ctx.restore();

    // Embroidered breather eyelet in the upper-middle of each of the 6 panels
    if (p < 6) {
      const ex = ((p + 0.5) / 6) * W;
      const ey = H * 0.42;
      ctx.fillStyle = 'rgba(10, 18, 30, 0.72)';
      ctx.beginPath();
      ctx.arc(ex, ey, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(186, 208, 235, 0.65)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cachedCapTwillTex = tex;
  return tex;
}

/**
 * Welds duplicate UV-seam vertices by 3D spatial position when computing vertex normals
 * so faces, cheeks, chins, and multi-part hair locks shade with 100% silky-smooth continuity
 * and zero hard polygon or UV-seam creases.
 */
export function computeSmoothWeldedNormals(geo: THREE.BufferGeometry): void {
  geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  if (!pos || !norm) return;

  const count = pos.count;
  const buckets = new Map<string, number[]>();

  for (let i = 0; i < count; i++) {
    const qx = Math.round(pos.getX(i) * 8000);
    const qy = Math.round(pos.getY(i) * 8000);
    const qz = Math.round(pos.getZ(i) * 8000);
    const key = `${qx}_${qy}_${qz}`;
    let list = buckets.get(key);
    if (!list) {
      list = [];
      buckets.set(key, list);
    }
    list.push(i);
  }

  for (const indices of buckets.values()) {
    if (indices.length <= 1) continue;
    let nx = 0;
    let ny = 0;
    let nz = 0;
    for (let k = 0; k < indices.length; k++) {
      const idx = indices[k];
      nx += norm.getX(idx);
      ny += norm.getY(idx);
      nz += norm.getZ(idx);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len > 1e-6) {
      nx /= len;
      ny /= len;
      nz /= len;
      for (let k = 0; k < indices.length; k++) {
        norm.setXYZ(indices[k], nx, ny, nz);
      }
    }
  }
  norm.needsUpdate = true;
}

function getFleeceBumpTexture(): THREE.CanvasTexture {
  if (cachedFleeceBump) return cachedFleeceBump;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const twill = (x + y * 2) % 8 === 0 ? 12 : -6;
      const noise = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 - 0.5) * 10;
      const v = Math.max(0, Math.min(255, Math.floor(128 + twill + noise)));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = 8;
  cachedFleeceBump = tex;
  return tex;
}

function getLeatherBumpTexture(): THREE.CanvasTexture {
  if (cachedLeatherBump) return cachedLeatherBump;
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  // Ultra-fine micro-leather cellular pores and stippling
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const n1 = Math.sin(x * 0.18) * Math.cos(y * 0.18) * 10;
      const n2 = Math.sin(x * 0.52 + y * 0.38) * 6;
      const n3 = ((Math.sin(x * 12.7 + y * 31.9) * 43758.5) % 1) * 8 - 4;

      // Fine perimeter stitch indentation tracks at y = 48 and y = 976
      let stitchIndent = 0;
      const distTop = Math.abs(y - 48);
      const distBot = Math.abs(y - 976);
      if (distTop < 6 || distBot < 6) {
        const xStep = x % 32;
        if (xStep < 20) {
          stitchIndent = 20; // raised thread bump
        } else {
          stitchIndent = -28; // needle hole depression
        }
      }

      const val = Math.max(0, Math.min(255, Math.floor(128 + n1 + n2 + n3 + stitchIndent)));
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = 8;
  cachedLeatherBump = tex;
  return tex;
}

/**
 * Generates a 1024x1024 high-resolution handcrafted saddle leather albedo texture
 * with burnished dark edges, warm cognac body, and perimeter twin golden-tan saddle stitches.
 */
function getLeatherAlbedoTexture(): THREE.CanvasTexture {
  if (cachedLeatherAlbedoTex) return cachedLeatherAlbedoTex;
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Warm saddle-brown leather gradient with burnished / darkened edge rims
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#362114'); // Dark burnished top edge
  grad.addColorStop(0.08, '#4d301c');
  grad.addColorStop(0.35, '#5c3d28'); // Rich warm cognac/saddle brown
  grad.addColorStop(0.65, '#5c3d28');
  grad.addColorStop(0.92, '#4d301c');
  grad.addColorStop(1.0, '#362114'); // Dark burnished bottom edge
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle organic leather grain variations
  ctx.fillStyle = 'rgba(20, 10, 5, 0.04)';
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      if ((x * 7 + y * 13) % 11 === 0) {
        ctx.fillRect(x, y, 3, 3);
      }
    }
  }

  // Twin golden-tan saddle stitch lines along top and bottom edges
  const drawStitchLine = (yCoord: number) => {
    // Soft shadow groove under thread
    ctx.strokeStyle = 'rgba(20, 12, 6, 0.6)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, yCoord + 1);
    ctx.lineTo(size, yCoord + 1);
    ctx.stroke();

    // Raised ecru / golden-tan waxed thread stitches
    ctx.strokeStyle = '#d4b28c';
    ctx.lineWidth = 3.0;
    ctx.setLineDash([20, 12]);
    ctx.beginPath();
    ctx.moveTo(0, yCoord);
    ctx.lineTo(size, yCoord);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  drawStitchLine(48);
  drawStitchLine(976);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = 8;
  cachedLeatherAlbedoTex = tex;
  return tex;
}

/**
 * Generates a unified Slate-Blue Adventurer Tunic Albedo Texture for Tops_01_CLOTH
 * with subtle vertical princess seam lines so the skinned torso and lower tunic skirt
 * look like one continuous tailored garment.
 */
function getElaraTunicAlbedoTexture(): THREE.CanvasTexture {
  if (cachedTunicAlbedoTex) return cachedTunicAlbedoTex;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.5, '#f4f7fb');
  grad.addColorStop(1, '#e6eef8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle fabric weave + vertical tailored seam lines
  ctx.strokeStyle = 'rgba(20, 35, 55, 0.14)';
  ctx.lineWidth = 3;
  for (const sx of [170, 342]) {
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedTunicAlbedoTex = tex;
  return tex;
}

function getElaraCargoAlbedoTexture(): THREE.CanvasTexture {
  if (cachedCargoAlbedoTex) return cachedCargoAlbedoTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(30, 26, 20, 0.06)';
  for (let y = 0; y < 256; y += 4) {
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedCargoAlbedoTex = tex;
  return tex;
}

/**
 * Generates Elara's exact Silver-White 8-Point Compass Rose Star Emblem
 * (shown in the "OUTFIT DETAILS" insets of the Elara Design Reference sheet)
 */
function getCompassStarTexture(): THREE.CanvasTexture {
  if (cachedCompassStarTex) return cachedCompassStarTex;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;

  // Outer compass ring
  ctx.strokeStyle = '#cfdbe8';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#8fa4bd';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 102, 0, Math.PI * 2);
  ctx.stroke();

  // 4 Diagonal Sub-Points (NE, NW, SE, SW)
  for (let i = 0; i < 4; i++) {
    const angle = Math.PI / 4 + (i * Math.PI) / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -155);
    ctx.lineTo(24, -24);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#c5d4e6';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -155);
    ctx.lineTo(-24, -24);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#8fa5bf';
    ctx.fill();
    ctx.restore();
  }

  // 4 Main Cardinal Points (N, E, S, W) with faceted light/shadow halves
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // Right facet (light silver-white)
    ctx.beginPath();
    ctx.moveTo(0, -230);
    ctx.lineTo(38, -36);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#e6eff8';
    ctx.fill();

    // Left facet (cool slate-silver)
    ctx.beginPath();
    ctx.moveTo(0, -230);
    ctx.lineTo(-38, -36);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#9cb2cc';
    ctx.fill();

    // Crisp cel outline
    ctx.strokeStyle = '#1e324a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -230);
    ctx.lineTo(38, -36);
    ctx.lineTo(-38, -36);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  // Center diagonal dark compass cutout + pivot dot (matching the reference sheet!)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#243b54';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 46, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e6eff8';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedCompassStarTex = tex;
  return tex;
}

/**
 * Generates the dial face for Elara's hanging brass pocket compass on her belt
 */
function getPocketCompassDialTexture(): THREE.CanvasTexture {
  if (cachedPocketCompassDialTex) return cachedPocketCompassDialTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const cx = 128;
  const cy = 128;
  ctx.fillStyle = '#f5f0e6';
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#5c4028';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Tick marks
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const rIn = i % 4 === 0 ? 82 : 96;
    ctx.strokeStyle = i % 4 === 0 ? '#2b1d12' : '#7a634b';
    ctx.lineWidth = i % 4 === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    ctx.lineTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110);
    ctx.stroke();
  }

  // Red North Needle & Dark South Needle
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.45);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(0, -86);
  ctx.lineTo(14, 0);
  ctx.lineTo(-14, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(0, 86);
  ctx.lineTo(14, 0);
  ctx.lineTo(-14, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d4a359';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedPocketCompassDialTex = tex;
  return tex;
}

/**
 * Generates the floating "?" sprite texture for Elara's "CONFUSED ?" reference sheet expression
 */
function getQuestionMarkTexture(): THREE.CanvasTexture {
  if (cachedQuestionMarkTex) return cachedQuestionMarkTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  ctx.font = 'bold 180px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 18;
  ctx.strokeStyle = '#ffffff';
  ctx.strokeText('?', 128, 132);
  ctx.fillStyle = '#1e293b';
  ctx.fillText('?', 128, 132);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedQuestionMarkTex = tex;
  return tex;
}

/**
 * Luminance-preserving anime texture recolorizer: converts brown VRM hair/eye textures
 * into Elara's exact Cool Silver-Blue Hair (#b4c2d8) and Steel-Blue Eyes (#5882ad)
 * while preserving 100% of the painted anime strand lines and highlights.
 */
function recolorTextureByLuminance(
  sourceTex: THREE.Texture,
  shadowHex: string,
  midHex: string,
  highlightHex: string
): THREE.CanvasTexture {
  const img = sourceTex.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap | undefined;
  const w = img?.width || 512;
  const h = img?.height || 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (img) {
    ctx.drawImage(img as CanvasImageSource, 0, 0, w, h);
  }
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  let minL = 1.0;
  let maxL = 0.0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 20) continue;
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    if (lum < minL) minL = lum;
    if (lum > maxL) maxL = lum;
  }
  const span = Math.max(0.08, maxL - minL);

  const cShadow = new THREE.Color(shadowHex);
  const cMid = new THREE.Color(midHex);
  const cHigh = new THREE.Color(highlightHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 10) continue;
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    const t = Math.max(0, Math.min(1, (lum - minL) / span));
    if (t < 0.55) {
      tmp.copy(cShadow).lerp(cMid, t / 0.55);
    } else {
      tmp.copy(cMid).lerp(cHigh, (t - 0.55) / 0.45);
    }
    data[i] = Math.round(tmp.r * 255);
    data[i + 1] = Math.round(tmp.g * 255);
    data[i + 2] = Math.round(tmp.b * 255);
  }

  ctx.putImageData(imgData, 0, 0);
  const outTex = new THREE.CanvasTexture(canvas);
  outTex.colorSpace = THREE.SRGBColorSpace;
  outTex.flipY = sourceTex.flipY;
  outTex.wrapS = sourceTex.wrapS;
  outTex.wrapT = sourceTex.wrapT;
  outTex.needsUpdate = true;
  return outTex;
}

/**
 * Synthesizes a 2048x2048 High-Definition Elara Facial Complexion Texture on top of Face_00_SKIN:
 * - Warm apricot-peach skin tone (#f2c6ab) with soft subsurface peach-terracotta cheek/jaw/forehead shading (#d99978)
 * - Soft coral-rose cheek blush & subtle nose-bridge warmth
 * - Sculpted 3D anime-realism nose shadow triangle, porcelain bridge highlight, and crisp nose-tip accent (#573122)
 * - Delicate upper-eyelid warm socket shading and crisp double-eyelid crease lines above both eyes
 * - Soft natural lip tint (#e28f78), confident slightly upturned closed mouth line (#52291d), and lower-lip dimple shadow
 */
function enhanceElaraFaceSkinTexture(sourceTex: THREE.Texture): THREE.CanvasTexture {
  const W = 2048;
  const H = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const img = sourceTex.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap | undefined;
  if (img) {
    ctx.drawImage(img as CanvasImageSource, 0, 0, W, H);
  } else {
    ctx.fillStyle = '#f3cab0';
    ctx.fillRect(0, 0, W, H);
  }

  // 1. Warm Apricot-Peach Base Complexion Wash (eliminates the flat bleached-white VRoid default)
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const skinGrad = ctx.createRadialGradient(
    W * 0.5,
    H * 0.60,
    W * 0.06,
    W * 0.5,
    H * 0.60,
    W * 0.44
  );
  skinGrad.addColorStop(0.0, '#f8d6bf');
  skinGrad.addColorStop(0.62, '#f1c2a5');
  skinGrad.addColorStop(1.0, '#e3a887');
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // 2. Soft Subsurface Forehead Shadow (cast by her silver-blue bangs: v < 0.42)
  const bangShadow = ctx.createLinearGradient(0, H * 0.22, 0, H * 0.44);
  bangShadow.addColorStop(0, 'rgba(184, 108, 78, 0.34)');
  bangShadow.addColorStop(0.65, 'rgba(196, 120, 90, 0.14)');
  bangShadow.addColorStop(1, 'rgba(196, 120, 90, 0.0)');
  ctx.fillStyle = bangShadow;
  ctx.fillRect(W * 0.18, H * 0.18, W * 0.64, H * 0.28);

  // 3. Soft Coral-Peach Cheek Blush on Left (u=0.644, v=0.611) & Right (u=0.356, v=0.611) Cheeks
  for (const cx of [W * 0.348, W * 0.652]) {
    const cy = H * 0.608;
    const blush = ctx.createRadialGradient(cx, cy, W * 0.008, cx, cy, W * 0.095);
    blush.addColorStop(0.0, 'rgba(232, 112, 92, 0.32)');
    blush.addColorStop(0.55, 'rgba(232, 118, 98, 0.16)');
    blush.addColorStop(1.0, 'rgba(232, 118, 98, 0.0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cx, cy, W * 0.095, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle warm flush across the nose bridge (u=0.50, v=0.595)
  const bridgeFlush = ctx.createRadialGradient(W * 0.5, H * 0.598, W * 0.005, W * 0.5, H * 0.598, W * 0.055);
  bridgeFlush.addColorStop(0, 'rgba(226, 116, 94, 0.18)');
  bridgeFlush.addColorStop(1, 'rgba(226, 116, 94, 0.0)');
  ctx.fillStyle = bridgeFlush;
  ctx.beginPath();
  ctx.arc(W * 0.5, H * 0.598, W * 0.055, 0, Math.PI * 2);
  ctx.fill();

  // 4. Upper Eyelid Warm Depth & Crisp Anime Double-Eyelid Crease Lines (matching ELARA DESIGN REFERENCE!)
  for (const side of [-1, 1]) {
    // side = -1 -> Right eye (u ~ 0.357), side = +1 -> Left eye (u ~ 0.643)
    const eyeCx = W * (0.5 + side * 0.143);
    const lidCy = H * 0.478;

    // Warm peach-terracotta upper eyelid socket shading
    const lidGrad = ctx.createRadialGradient(eyeCx, lidCy, W * 0.015, eyeCx, lidCy, W * 0.095);
    lidGrad.addColorStop(0.0, 'rgba(165, 92, 68, 0.28)');
    lidGrad.addColorStop(0.65, 'rgba(175, 102, 76, 0.12)');
    lidGrad.addColorStop(1.0, 'rgba(175, 102, 76, 0.0)');
    ctx.fillStyle = lidGrad;
    ctx.beginPath();
    ctx.ellipse(eyeCx, lidCy, W * 0.095, H * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp Anime Double-Eyelid Fold Line just above the upper eyelash arch
    ctx.save();
    ctx.strokeStyle = 'rgba(84, 48, 36, 0.72)';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const innerX = eyeCx - side * W * 0.052;
    const outerX = eyeCx + side * W * 0.064;
    ctx.moveTo(innerX, H * 0.468);
    ctx.quadraticCurveTo(eyeCx, H * 0.446, outerX, H * 0.472);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Sculpted 3D Anime-Realism Nose Bridge Highlight, Triangular Shadow & Crisp Tip Line (u=0.500, v=0.53..0.65)
  ctx.save();
  // Soft warm terracotta triangular nose side-shadow ( matching the reference sheet's nose shading!)
  ctx.fillStyle = 'rgba(168, 92, 64, 0.42)';
  ctx.beginPath();
  ctx.moveTo(W * 0.499, H * 0.568);
  ctx.lineTo(W * 0.484, H * 0.642);
  ctx.lineTo(W * 0.503, H * 0.651);
  ctx.closePath();
  ctx.fill();

  // Soft porcelain nose bridge highlight along the right edge of the bridge
  const noseHigh = ctx.createLinearGradient(0, H * 0.555, 0, H * 0.638);
  noseHigh.addColorStop(0, 'rgba(255, 248, 242, 0.0)');
  noseHigh.addColorStop(0.35, 'rgba(255, 247, 240, 0.65)');
  noseHigh.addColorStop(0.85, 'rgba(255, 247, 240, 0.75)');
  noseHigh.addColorStop(1, 'rgba(255, 248, 242, 0.0)');
  ctx.strokeStyle = noseHigh;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W * 0.504, H * 0.562);
  ctx.lineTo(W * 0.504, H * 0.636);
  ctx.stroke();

  // Crisp dark-brown anime nose tip / bridge accent stroke
  ctx.strokeStyle = 'rgba(78, 42, 30, 0.85)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(W * 0.497, H * 0.608);
  ctx.lineTo(W * 0.494, H * 0.641);
  ctx.lineTo(W * 0.502, H * 0.647);
  ctx.stroke();
  ctx.restore();

  // 6. Smooth Porcelain-Peach Philtrum & Chin Refiner + Natural Rose-Peach Lip Tint (u=0.36..0.64, v=0.655..0.82)
  // Smooths out any baked grey compression artifacts in the source VRM texture between the nose and mouth
  ctx.save();
  const philtrumSmooth = ctx.createRadialGradient(W * 0.5, H * 0.725, W * 0.01, W * 0.5, H * 0.725, W * 0.14);
  philtrumSmooth.addColorStop(0.0, 'rgba(246, 206, 180, 0.78)');
  philtrumSmooth.addColorStop(0.65, 'rgba(243, 198, 170, 0.45)');
  philtrumSmooth.addColorStop(1.0, 'rgba(243, 198, 170, 0.0)');
  ctx.fillStyle = philtrumSmooth;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.725, W * 0.14, H * 0.075, 0, 0, Math.PI * 2);
  ctx.fill();

  const lipGrad = ctx.createRadialGradient(W * 0.5, H * 0.753, W * 0.005, W * 0.5, H * 0.753, W * 0.058);
  lipGrad.addColorStop(0.0, 'rgba(226, 122, 104, 0.36)');
  lipGrad.addColorStop(0.6, 'rgba(226, 126, 108, 0.16)');
  lipGrad.addColorStop(1.0, 'rgba(226, 126, 108, 0.0)');
  ctx.fillStyle = lipGrad;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.753, W * 0.058, H * 0.018, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft glossy lower-lip highlight
  ctx.fillStyle = 'rgba(255, 244, 238, 0.42)';
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.761, W * 0.022, H * 0.0045, 0, 0, Math.PI * 2);
  ctx.fill();

  // Delicate, smooth anime lip-parting line right along the lip margin (v = 0.7525)
  ctx.strokeStyle = 'rgba(124, 62, 48, 0.68)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W * 0.442, H * 0.749);
  ctx.quadraticCurveTo(W * 0.472, H * 0.754, W * 0.500, H * 0.7525);
  ctx.quadraticCurveTo(W * 0.528, H * 0.754, W * 0.558, H * 0.749);
  ctx.stroke();
  ctx.restore();

  const outTex = new THREE.CanvasTexture(canvas);
  outTex.colorSpace = THREE.SRGBColorSpace;
  outTex.flipY = sourceTex.flipY;
  outTex.wrapS = sourceTex.wrapS;
  outTex.wrapT = sourceTex.wrapT;
  outTex.needsUpdate = true;
  return outTex;
}

/**
 * Synthesizes a 2048x1024 High-Definition Anime-Realism Steel-Blue Iris Texture for EyeIris_00_EYE
 * mapped accurately to the VRM iris UV disc (center u=0.7485, v=0.5095, rx=0.1085, ry=0.2455):
 * - Deep midnight-navy outer limbal ring (#142538)
 * - Rich sapphire upper iris shadow (#1c3654) transitioning into a luminous sky-blue lower crescent (#5c97cc -> #9ad0ff)
 * - Fine radial iris fibers, deep navy-black pupil (#0c1624), and crisp dual white specular catchlights
 */
function createElaraHighResIrisTexture(sourceTex: THREE.Texture): THREE.CanvasTexture {
  const W = 2048;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // First recolor base texture for any background UVs
  const baseRecolored = recolorTextureByLuminance(sourceTex, '#16283d', '#49739c', '#98c6f0');
  ctx.drawImage(baseRecolored.image as CanvasImageSource, 0, 0, W, H);

  // Paint ultra-crisp vector anime-realism iris over the exact UV bounds:
  // u in [0.640, 0.857] -> cx = 0.7485 * W, rx = 0.1085 * W
  // v in [0.264, 0.755] -> cy = 0.5095 * H, ry = 0.2455 * H
  const cx = W * 0.7485;
  const cy = H * 0.5095;
  const rx = W * 0.1085;
  const ry = H * 0.2455;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);

  // Clip to unit circle in normalized iris space
  ctx.beginPath();
  ctx.arc(0, 0, 1.02, 0, Math.PI * 2);
  ctx.clip();

  // 1. Top-to-Bottom Anime Iris Base Gradient (Deep navy top shadow -> Steel-blue mid -> Luminous sky-blue bottom)
  const vGrad = ctx.createLinearGradient(0, -1.0, 0, 1.0);
  vGrad.addColorStop(0.0, '#132438');
  vGrad.addColorStop(0.32, '#1f3b5c');
  vGrad.addColorStop(0.58, '#386594');
  vGrad.addColorStop(0.82, '#5a92c7');
  vGrad.addColorStop(1.0, '#8cc4f7');
  ctx.fillStyle = vGrad;
  ctx.fillRect(-1.05, -1.05, 2.1, 2.1);

  // 2. Luminous Lower Crescent Glow (signature anime-realism eye depth)
  const crescentGrad = ctx.createRadialGradient(0, 0.42, 0.05, 0, 0.48, 0.72);
  crescentGrad.addColorStop(0.0, 'rgba(165, 218, 255, 0.75)');
  crescentGrad.addColorStop(0.55, 'rgba(105, 172, 235, 0.35)');
  crescentGrad.addColorStop(1.0, 'rgba(40, 85, 135, 0.0)');
  ctx.fillStyle = crescentGrad;
  ctx.beginPath();
  ctx.arc(0, 0.38, 0.75, 0, Math.PI * 2);
  ctx.fill();

  // 3. Fine Radial Iris Striations / Fibers
  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(18, 36, 58, 0.32)' : 'rgba(165, 216, 255, 0.22)';
    ctx.lineWidth = 0.018;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 0.34, Math.sin(angle) * 0.34);
    ctx.lineTo(Math.cos(angle) * 0.90, Math.sin(angle) * 0.90);
    ctx.stroke();
  }

  // 4. Outer Dark Limbal Ring
  ctx.strokeStyle = '#101f30';
  ctx.lineWidth = 0.11;
  ctx.beginPath();
  ctx.arc(0, 0, 0.96, 0, Math.PI * 2);
  ctx.stroke();

  // 5. Crisp Icy-Blue Inner Collarette Ring around Pupil
  ctx.strokeStyle = 'rgba(175, 224, 255, 0.65)';
  ctx.lineWidth = 0.032;
  ctx.beginPath();
  ctx.arc(0, 0.02, 0.38, 0, Math.PI * 2);
  ctx.stroke();

  // 6. Deep Navy-Black Central Pupil
  const pupilGrad = ctx.createRadialGradient(0, 0.02, 0.02, 0, 0.02, 0.36);
  pupilGrad.addColorStop(0.0, '#09111c');
  pupilGrad.addColorStop(0.78, '#122238');
  pupilGrad.addColorStop(1.0, 'rgba(18, 34, 56, 0.0)');
  ctx.fillStyle = pupilGrad;
  ctx.beginPath();
  ctx.arc(0, 0.02, 0.36, 0, Math.PI * 2);
  ctx.fill();

  // 7. Upper Eyelash Cast Shadow across top 28% of Iris
  const topShadow = ctx.createLinearGradient(0, -1.0, 0, -0.25);
  topShadow.addColorStop(0.0, 'rgba(10, 20, 34, 0.72)');
  topShadow.addColorStop(0.65, 'rgba(15, 30, 50, 0.32)');
  topShadow.addColorStop(1.0, 'rgba(15, 30, 50, 0.0)');
  ctx.fillStyle = topShadow;
  ctx.fillRect(-1.05, -1.05, 2.1, 0.85);

  // 8. Crisp Dual White Specular Catchlights (matching ELARA DESIGN REFERENCE!)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.ellipse(-0.34, -0.32, 0.20, 0.16, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.arc(0.32, 0.34, 0.10, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const outTex = new THREE.CanvasTexture(canvas);
  outTex.colorSpace = THREE.SRGBColorSpace;
  outTex.flipY = sourceTex.flipY;
  outTex.wrapS = sourceTex.wrapS;
  outTex.wrapT = sourceTex.wrapT;
  outTex.needsUpdate = true;
  return outTex;
}

/**
 * Generates a high-resolution multi-strand vibrant orange anime hair texture (#b43408 -> #ea580c -> #ff8826)
 * for Elara's signature front-left highlight lock so it blends seamlessly with her painted bangs.
 */
function getElaraOrangeHairTexture(): THREE.CanvasTexture {
  if (cachedOrangeHairTex) return cachedOrangeHairTex;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Rich saturated tangerine-orange root-to-tip gradient matching ELARA DESIGN REFERENCE
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0.0, '#b43408');
  grad.addColorStop(0.16, '#df4b08');
  grad.addColorStop(0.50, '#f76707');
  grad.addColorStop(0.84, '#df4b08');
  grad.addColorStop(1.0, '#8f2806');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Warm amber anisotropic highlight band across the mid lock
  const sheen = ctx.createLinearGradient(0, 260, 0, 500);
  sheen.addColorStop(0.0, 'rgba(255, 168, 76, 0.0)');
  sheen.addColorStop(0.5, 'rgba(255, 184, 108, 0.45)');
  sheen.addColorStop(1.0, 'rgba(255, 168, 76, 0.0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 260, 512, 240);

  // Fine vertical anime hair strand grooves & dark edge outlines
  for (let x = 0; x < 512; x += 6) {
    const wave = Math.sin(x * 0.17) * 0.5 + 0.5;
    ctx.fillStyle = wave > 0.55 ? 'rgba(96, 28, 8, 0.30)' : 'rgba(255, 196, 132, 0.14)';
    ctx.fillRect(x, 0, 2, 1024);
  }

  // Dark cel-style border along the outer UV edges of the ribbon lock
  ctx.fillStyle = 'rgba(58, 16, 4, 0.72)';
  ctx.fillRect(0, 0, 14, 1024);
  ctx.fillRect(512 - 14, 0, 14, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedOrangeHairTex = tex;
  return tex;
}

/**
 * Injects a 2.5D Cel-PBR Fresnel Rim-Light & Anime Soft Shadow Boost into standard/physical materials.
 */
export function injectAnimeRimShader(mat: THREE.MeshStandardMaterial, rimHex = '#93c5fd', rimStrength = 0.28) {
  if (mat.userData.animeRimInjected) return;
  mat.userData.animeRimInjected = true;
  const rimColor = new THREE.Color(rimHex);

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uAnimeRimColor = { value: rimColor };
    shader.uniforms.uAnimeRimStrength = { value: rimStrength };

    shader.fragmentShader =
      `
      uniform vec3 uAnimeRimColor;
      uniform float uAnimeRimStrength;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      vec3 viewDirAnime = normalize(vViewPosition);
      float fresnelAnime = pow(1.0 - abs(dot(normal, viewDirAnime)), 2.8);
      gl_FragColor.rgb += uAnimeRimColor * fresnelAnime * uAnimeRimStrength;
      #include <dithering_fragment>
      `
    );
  };
  mat.needsUpdate = true;
}

/**
 * Sculpts `Hair_00_HAIR` per connected strand using its triangle index buffer and UV `v` parameter:
 * - Preserves the native short front/temple bangs (`minY > 1.37m`) without accordion compression, while keeping
 *   the layered center-forehead bangs naturally framing the forehead above the eyes.
 * - Remaps the long waist-length strands (`minY <= 1.37m`) monotonically along their `v` parameter (`v > 0.48`)
 *   from their head-hugging anchor (`v ~ 0.48`, `y ~ 1.48m`) straight down along the jaw/nape contour to
 *   `y = 1.352m..1.385m` with a feathered outward anime bob flare, completely eliminating corkscrew curls!
 */
function sculptElaraHairPerConnectedStrand(geo: THREE.BufferGeometry): void {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const index = geo.index;
  if (!pos || !uv) return;
  const count = pos.count;

  // 1. Find connected components (individual hair strands)
  const parent = new Int32Array(count).fill(-1);
  const find = (i: number): number => {
    let r = i;
    while (parent[r] >= 0) r = parent[r];
    let curr = i;
    while (curr !== r) {
      const nxt = parent[curr];
      parent[curr] = r;
      curr = nxt;
    }
    return r;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  if (index) {
    const idxArr = index.array;
    for (let i = 0; i < idxArr.length; i += 3) {
      union(idxArr[i], idxArr[i + 1]);
      union(idxArr[i + 1], idxArr[i + 2]);
    }
  }

  interface StrandInfo {
    verts: number[];
    minY: number;
    maxY: number;
    anchorX: number;
    anchorY: number;
    anchorZ: number;
    anchorCount: number;
  }

  const strands = new Map<number, StrandInfo>();
  for (let i = 0; i < count; i++) {
    const r = find(i);
    let st = strands.get(r);
    if (!st) {
      st = {
        verts: [],
        minY: 1e9,
        maxY: -1e9,
        anchorX: 0,
        anchorY: 0,
        anchorZ: 0,
        anchorCount: 0,
      };
      strands.set(r, st);
    }
    st.verts.push(i);
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const v = uv.getY(i);
    if (y < st.minY) st.minY = y;
    if (y > st.maxY) st.maxY = y;

    // Sample head-hugging anchor ring around v in [0.44, 0.54] (y ~ 1.475m, above ears/shoulders)
    if (v >= 0.44 && v <= 0.54) {
      st.anchorX += x;
      st.anchorY += y;
      st.anchorZ += z;
      st.anchorCount++;
    }
  }

  for (const st of strands.values()) {
    // A. Short Front Bangs & Temple Locks (minY > 1.37m):
    // Keep their crisp native geometry! Only lift tips that dip directly in front of the pupils (|x| in [0.018, 0.052]),
    // while keeping the center-forehead bang tuft (|x| < 0.018) naturally framing the forehead like ELARA DESIGN REFERENCE!
    if (st.minY > 1.37) {
      for (const idx of st.verts) {
        const x = pos.getX(idx);
        let y = pos.getY(idx);
        const z = pos.getZ(idx);
        const v = uv.getY(idx);
        const absX = Math.abs(x);
        if (z > 0.052 && y < 1.485 && absX >= 0.016 && absX <= 0.054) {
          const tipFactor = Math.max(0, (v - 0.40) / 0.60);
          y += tipFactor * 0.008;
        }
        pos.setXYZ(idx, x, y, z);
      }
      continue;
    }

    // B. Long Waist/Chest Strands (minY <= 1.37m):
    // Group vertices by quantized UV `v` ring so we preserve each ring's exact cross-section (dx, dz)
    // while guiding the ring centerline smoothly down a sleek jaw-length layered bob with feathered anime tips!
    if (st.anchorCount > 0) {
      st.anchorX /= st.anchorCount;
      st.anchorY /= st.anchorCount;
      st.anchorZ /= st.anchorCount;
    } else {
      st.anchorX = pos.getX(st.verts[0]);
      st.anchorY = 1.475;
      st.anchorZ = pos.getZ(st.verts[0]);
    }

    const ringCenters = new Map<number, { cx: number; cy: number; cz: number; n: number }>();
    for (const idx of st.verts) {
      const qv = Math.round(uv.getY(idx) * 200);
      let rc = ringCenters.get(qv);
      if (!rc) {
        rc = { cx: 0, cy: 0, cz: 0, n: 0 };
        ringCenters.set(qv, rc);
      }
      rc.cx += pos.getX(idx);
      rc.cy += pos.getY(idx);
      rc.cz += pos.getZ(idx);
      rc.n++;
    }
    for (const rc of ringCenters.values()) {
      rc.cx /= rc.n;
      rc.cy /= rc.n;
      rc.cz /= rc.n;
    }

    const theta = Math.atan2(st.anchorX, st.anchorZ);
    const isFrontSideLock = st.anchorZ > -0.015;
    // Varied layered bob tip heights (1.350m..1.384m) matching Elara's feathered short bob in Front, Side & Back views
    const layerWave = 0.5 + 0.5 * Math.sin(theta * 9.0);
    const yTip = isFrontSideLock ? 1.350 + layerWave * 0.018 : 1.362 + layerWave * 0.024;

    for (const idx of st.verts) {
      const x = pos.getX(idx);
      const y = pos.getY(idx);
      const z = pos.getZ(idx);
      const v = uv.getY(idx);

      if (v <= 0.48) continue;

      const qv = Math.round(v * 200);
      const rc = ringCenters.get(qv)!;
      const dx = x - rc.cx;
      const dz = z - rc.cz;

      // Normalized progress from the anchor ring (v=0.48) to the pointed strand tip (v=1.00)
      const s = Math.max(0, Math.min(1, (v - 0.48) / 0.52));
      const blend = Math.min(1, s / 0.22);

      // Strictly monotonic vertical descent from anchorY (~1.475m) down to yTip (~1.36m) -> ZERO folding or curling!
      const bobY = st.anchorY - Math.pow(s, 0.92) * (st.anchorY - yTip);

      // Feathered anime bob silhouette: gently frame the cheek/jawline and flick the layered tips slightly outward
      const sideSign = st.anchorX >= 0 ? 1 : -1;
      const tuftFlick = (0.4 + 0.6 * layerWave) * Math.pow(s, 1.85) * 0.018;
      const jawTaperX = isFrontSideLock
        ? st.anchorX * (1.0 - 0.08 * s) + sideSign * tuftFlick
        : st.anchorX * (1.0 - 0.12 * s) + sideSign * tuftFlick * 0.85;

      const jawTaperZ = isFrontSideLock
        ? st.anchorZ * (1.0 - 0.06 * s) + 0.006 * s
        : st.anchorZ * (0.94 - 0.10 * s) - Math.pow(s, 2.0) * 0.010;

      const targetCenterX = rc.cx * (1 - blend) + jawTaperX * blend;
      const targetCenterY = y * (1 - blend) + bobY * blend;
      const targetCenterZ = rc.cz * (1 - blend) + jawTaperZ * blend;

      const crossScale = 1.0 - 0.22 * s;
      pos.setXYZ(idx, targetCenterX + dx * crossScale, targetCenterY, targetCenterZ + dz * crossScale);
    }
  }

  pos.needsUpdate = true;
  computeSmoothWeldedNormals(geo);
}

/**
 * Tailors the VRM's hair, face, eyebrows, eyes, AND underlying body/clothing vertices so:
 * 1. Hair is sculpted per-strand into Elara's sleek, curl-free Short Spiky Layered Silver-Blue Anime Bob.
 * 2. Face & Eyebrows are refined with smooth welded normals, confident brow arch positioning, and high-res textures.
 * 3. Covered calf, thigh, foot, and elbow skin vertices in Body_00_SKIN are smoothly tucked inside the
 *    cargo pants, sleeves, and boots so the calf or knee skin NEVER pokes out of the cloth at any angle.
 * 4. Tops_01_CLOTH waist vertices and Shoes_01_CLOTH are cleanly tucked.
 */
function sculptElaraShortBobAndTailorBody(rig: LoadedCharacterRig) {
  if (!rig.isVRMAnime) return;

  rig.root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const geo = obj.geometry;
    const pos = geo?.attributes?.position;
    if (!pos) return;
    const count = pos.count;

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const matNames = mats.map((m) => m?.name || '').join(' ');

    // 1. Sculpt VRM Long Hair into Elara's Sleek, Curl-Free Short Spiky Silver-Blue Anime Bob
    if (obj.name === 'Hair' && !geo.userData.elaraHairSculpted) {
      geo.userData.elaraHairSculpted = true;
      sculptElaraHairPerConnectedStrand(geo);

      const sculptedBob = new Float32Array(pos.array);
      const capTuckedBob = new Float32Array(sculptedBob);
      for (let i = 0; i < count; i++) {
        const x = sculptedBob[i * 3];
        const y = sculptedBob[i * 3 + 1];
        const z = sculptedBob[i * 3 + 2];
        if (y > 1.480) {
          const isLowerFrontBang = z > 0.054 && y < 1.502;
          const tTuck = isLowerFrontBang
            ? Math.max(0, Math.min(1, (y - 1.494) / 0.018))
            : Math.max(0, Math.min(1, (y - 1.480) / 0.022));
          if (tTuck > 0) {
            const capCenterY = 1.486;
            const capCenterZ = -0.028;
            const dx = x;
            const dy = Math.max(0, y - capCenterY);
            const dz = z - capCenterZ;
            const rEllip = Math.hypot(dx / 0.104, dy / 0.078, dz / 0.120);
            if (rEllip > 0.90) {
              const scale = 0.88 / rEllip;
              capTuckedBob[i * 3] = dx * (1 - tTuck + tTuck * scale);
              capTuckedBob[i * 3 + 1] = capCenterY + dy * (1 - tTuck + tTuck * scale);
              capTuckedBob[i * 3 + 2] = capCenterZ + dz * (1 - tTuck + tTuck * scale);
            }
          }
        }
      }
      geo.userData.sculptedBobPositions = sculptedBob;
      geo.userData.capTuckedBobPositions = capTuckedBob;
    }

    // Smooth welded normals on HairBack_00_HAIR and Face_00_SKIN so there are zero seam creases
    if (/HairBack_00_HAIR|Face_00_SKIN/i.test(matNames) && !geo.userData.elaraNormalsWelded) {
      geo.userData.elaraNormalsWelded = true;
      computeSmoothWeldedNormals(geo);
    }

    // 1B. Sculpt FaceBrow_00_FACE (3D Eyebrow Mesh) so Elara has confident, natural anime-heroine eyebrows
    // positioned closer to her upper eyelashes (instead of high surprised thin arches on the forehead)
    if (/FaceBrow_00_FACE/i.test(matNames) && !geo.userData.elaraBrowSculpted) {
      geo.userData.elaraBrowSculpted = true;
      for (let i = 0; i < count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const absX = Math.abs(x);
        // Normalized span along eyebrow from inner (absX=0.021) to outer tip (absX=0.0686)
        const t = Math.max(0, Math.min(1, (absX - 0.021) / 0.0476));
        // Confident adventurer arch: lower at inner brow (t=0), rising gently to peak at t=0.62, tapering at t=1.0
        const targetCenterY = 1.4705 + Math.sin(t * Math.PI * 0.82) * 0.0042 - (1 - t) * 0.0022;
        const origCenterY = 1.4775 + Math.sin(t * Math.PI) * 0.0045;
        const offsetFromBandCenter = y - origCenterY;
        // Thicken the eyebrow band by 1.65x so it reads clearly and smoothly like the reference sheet
        const newY = targetCenterY + offsetFromBandCenter * 1.65;
        pos.setXYZ(i, x, newY, z + 0.0018);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }

    // 2. Tailor Body_00_SKIN so covered calf/thigh/foot/arm skin never pokes out of Elara's clothing
    if (/Body_00_SKIN/i.test(matNames) && !geo.userData.elaraSkinTailored) {
      geo.userData.elaraSkinTailored = true;
      const origSkin = new Float32Array(pos.array);
      geo.userData.origSkinPositions = origSkin;

      for (let i = 0; i < count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);

        // A. Leg & Foot Skin Tailoring (y < 0.89m, |x| < 0.20m)
        if (y < 0.89 && Math.abs(x) < 0.20) {
          const side = x >= 0 ? 1 : -1;
          const legCenterX = side * 0.080;
          const legCenterZ = y < 0.48 ? -0.042 : y < 0.60 ? -0.015 : 0.0;

          if (y >= 0.252) {
            const tIn = Math.min(1, (y - 0.252) / 0.018);
            const shrink = 1.0 - 0.52 * tIn;
            x = legCenterX + (x - legCenterX) * shrink;
            z = legCenterZ + (z - legCenterZ) * shrink;
          } else if (y < 0.184) {
            const tBoot = Math.min(1, (0.184 - y) / 0.016);
            const footCenterZ = -0.028;
            const shrink = 1.0 - 0.68 * tBoot;
            x = legCenterX + (x - legCenterX) * shrink;
            z = footCenterZ + (z - footCenterZ) * shrink;
            if (y < 0.11) {
              y = Math.min(y, 0.032);
            }
          }
        }

        // B. Arm & Forearm Skin Tailoring (y > 1.15m, |x| > 0.115m)
        const absX = Math.abs(x);
        if (y > 1.15 && absX > 0.115) {
          const armCenterY = 1.273;
          const armCenterZ = -0.024;
          if (absX <= 0.422) {
            const tSleeve = Math.min(1, (0.422 - absX) / 0.015);
            const shrink = 1.0 - 0.48 * tSleeve;
            y = armCenterY + (y - armCenterY) * shrink;
            z = armCenterZ + (z - armCenterZ) * shrink;
          } else if (absX >= 0.495 && absX <= 0.558) {
            const shrink = 0.72;
            y = armCenterY + (y - armCenterY) * shrink;
            z = armCenterZ + (z - armCenterZ) * shrink;
          }
        }

        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true;
      computeSmoothWeldedNormals(geo);
    }

    // 3. Tailor Tops_01_CLOTH so its bottom hem (y = 0.83m..0.97m) tucks cleanly into the leather waist belt
    if (/Tops_01_CLOTH/i.test(matNames) && !geo.userData.elaraTopTailored) {
      geo.userData.elaraTopTailored = true;
      for (let i = 0; i < count; i++) {
        let x = pos.getX(i);
        const y = pos.getY(i);
        let z = pos.getZ(i);

        if (y < 0.96 && Math.abs(x) < 0.20) {
          const tWaist = Math.min(1, (0.96 - y) / (0.96 - 0.83));
          const waistScale = 1.0 - 0.10 * tWaist;
          x *= waistScale;
          z *= waistScale;
          pos.setXYZ(i, x, y, z);
        }
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }

    // 4. Tuck Shoes_01_CLOTH (original bulky VRM sneakers) inside the sculpted leather adventurer boots
    if (/Shoes_01_CLOTH/i.test(matNames) && !geo.userData.elaraShoeTailored) {
      geo.userData.elaraShoeTailored = true;
      for (let i = 0; i < count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const side = x >= 0 ? 1 : -1;
        const cx = side * 0.078;
        const cz = 0.01;
        pos.setXYZ(i, cx + (x - cx) * 0.35, Math.max(0.02, y * 0.65), cz + (z - cz) * 0.35);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }

    // 5. Enhance & Recolor Face Skin, Eyes, Eyebrows, Eyelashes, and Silver-Blue Hair Textures
    for (const mat of mats) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
      const mName = mat.name || '';
      if (/Face_00_SKIN/i.test(mName) && mat.map && !mat.userData.elaraFaceEnhanced) {
        mat.userData.elaraFaceEnhanced = true;
        mat.map = enhanceElaraFaceSkinTexture(mat.map);
        mat.needsUpdate = true;
      } else if (/Hair/i.test(mName) && mat.map && !mat.userData.elaraHairRecolored) {
        mat.userData.elaraHairRecolored = true;
        mat.map = recolorTextureByLuminance(mat.map, '#5b6f8a', '#9eb1c9', '#d8e4f2');
        mat.needsUpdate = true;
      } else if (/FaceBrow/i.test(mName) && mat.map && !mat.userData.elaraBrowRecolored) {
        mat.userData.elaraBrowRecolored = true;
        mat.map = recolorTextureByLuminance(mat.map, '#1e293b', '#334155', '#475569');
        mat.needsUpdate = true;
      } else if (/FaceEyeline/i.test(mName) && mat.map && !mat.userData.elaraLashRecolored) {
        mat.userData.elaraLashRecolored = true;
        mat.map = recolorTextureByLuminance(mat.map, '#0f172a', '#1e293b', '#334155');
        mat.needsUpdate = true;
      } else if (/EyeIris/i.test(mName) && mat.map && !mat.userData.elaraEyeRecolored) {
        mat.userData.elaraEyeRecolored = true;
        mat.map = createElaraHighResIrisTexture(mat.map);
        mat.needsUpdate = true;
      }
    }
  });
}

/**
 * Evaluates a point on Elara's C²-continuous Structured 6-Panel Baseball Cap Crown:
 * - u in [0, 1] -> azimuth phi around head (phi = 0 is +Z front center above visor, phi = PI is -Z back center)
 * - v in [0, 1] -> elevation from lower headband rim (v = 0) to top center squatchee button (v = 1)
 * Uses a full-bodied superellipsoid/spherical-harmonic profile where rho(theta) = cos(theta) * (1 + 0.16 * sin(2*theta))
 * so the side walls rise steeply, the upper crown is broad and rounded, and the top pole is 100% locally spherical
 * with horizontal tangent plane (ZERO cone point and ZERO flat-clamped ridge).
 */
export function sampleBaseballCapCrown(u: number, v: number, radialOffset = 0): THREE.Vector3 {
  const phi = u * Math.PI * 2.0;
  const theta = v * (Math.PI * 0.5);
  const sinP = Math.sin(phi);
  const cosP = Math.cos(phi);
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const sin2T = Math.sin(theta * 2.0);

  const rxBase = 0.114 + radialOffset;
  const rzBase = 0.132 + radialOffset;
  const crownHeight = 0.096 + radialOffset * 0.5;

  // Full-bodied structured 6-panel baseball cap dome profile (vanishes smoothly at theta=0 and theta=PI/2)
  const domeFullness = 1.0 + 0.16 * sin2T;
  const frontBuckram = 0.045 * sin2T * Math.pow(Math.max(0, cosP), 1.5);
  // Smooth C∞ 6-panel seam groove (peaks gently at the 6 panel seams without any step discontinuity)
  const seamWave = Math.pow(Math.cos(phi * 3.0), 14);
  const panelGroove = 1.0 - 0.0055 * seamWave * sin2T;

  const rho = cosT * (domeFullness + frontBuckram) * panelGroove;
  const domeY = crownHeight * (sinT + 0.042 * sin2T * sinT);

  // Anatomical lower headband contour: gentle occipital curve at back and subtle ear-cut arch at temples
  const rimWeight = Math.pow(1.0 - v, 2.2);
  const backOccipitalDrop = -0.009 * Math.pow(Math.max(0, -cosP), 1.5) * rimWeight;
  const earCutArch = 0.004 * Math.pow(sinP, 4) * rimWeight;
  const bandRoll = v < 0.09 ? Math.sin((v / 0.09) * Math.PI) * 0.0014 : 0;

  const x = sinP * (rxBase * rho + bandRoll);
  const y = domeY + backOccipitalDrop + earCutArch;
  const z = cosP * (rzBase * rho + bandRoll) + 0.004 * sin2T * Math.max(0, cosP);

  return new THREE.Vector3(x, y, z);
}

/**
 * Builds the C²-smooth 6-Panel Structured Baseball Cap Crown Geometry with welded vertex normals.
 */
export function buildSculptedBaseballCapCrownGeometry(
  radialSegs = 64,
  heightSegs = 32
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= heightSegs; iv++) {
    const v = iv / heightSegs;
    for (let iu = 0; iu <= radialSegs; iu++) {
      const u = iu / radialSegs;
      const pt = sampleBaseballCapCrown(u, v, 0);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(u, 1.0 - v);
    }
  }

  for (let iv = 0; iv < heightSegs; iv++) {
    for (let iu = 0; iu < radialSegs; iu++) {
      const a = iv * (radialSegs + 1) + iu;
      const b = a + 1;
      const c = a + (radialSegs + 1);
      const d = c + 1;
      // Outward CCW winding
      indices.push(a, b, c, b, d, c);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  computeSmoothWeldedNormals(geo);
  return geo;
}

/**
 * Builds a sleek, flush conformal headband trim strip around the lower rim of the baseball cap
 * (replaces the bulky TorusGeometry donut ring).
 */
export function buildSculptedCapHeadbandTrimGeometry(
  radialSegs = 64,
  bandSegs = 6
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const vMax = 0.088;
  for (let iv = 0; iv <= bandSegs; iv++) {
    const t = iv / bandSegs;
    const v = t * vMax;
    const bevelOffset = 0.0004 + Math.sin(t * Math.PI) * 0.0010;
    for (let iu = 0; iu <= radialSegs; iu++) {
      const u = iu / radialSegs;
      const pt = sampleBaseballCapCrown(u, v, bevelOffset);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(u, t);
    }
  }

  for (let iv = 0; iv < bandSegs; iv++) {
    for (let iu = 0; iu < radialSegs; iu++) {
      const a = iv * (radialSegs + 1) + iu;
      const b = a + 1;
      const c = a + (radialSegs + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  computeSmoothWeldedNormals(geo);
  return geo;
}

/**
 * Builds a curved conformal patch for the front 8-point compass rose star emblem on the baseball cap
 * so it hugs the curved front crown panels seamlessly instead of floating as a flat plane.
 */
export function buildConformalCapEmblemGeometry(gridSegs = 16): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const halfAngle = 0.165; // radians across front center
  const vMin = 0.16;
  const vMax = 0.56;

  for (let iy = 0; iy <= gridSegs; iy++) {
    const ty = iy / gridSegs;
    const v = vMin + ty * (vMax - vMin);
    for (let ix = 0; ix <= gridSegs; ix++) {
      const tx = ix / gridSegs;
      const phi = (tx - 0.5) * 2.0 * halfAngle;
      const u = (phi + Math.PI * 2.0) / (Math.PI * 2.0);
      const pt = sampleBaseballCapCrown(u, v, 0.0015);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(tx, ty);
    }
  }

  for (let iy = 0; iy < gridSegs; iy++) {
    for (let ix = 0; ix < gridSegs; ix++) {
      const a = iy * (gridSegs + 1) + ix;
      const b = a + 1;
      const c = a + (gridSegs + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a volumetric, smoothly arched 3D Baseball Cap Visor / Bill in capGroup local coordinates:
 * - Its rear edge (t = 0) follows the exact front headband arc of sampleBaseballCapCrown from left temple to right temple,
 *   tucked 5mm inside the crown wall for a 100% seamless joint.
 * - Arches gracefully across the forehead and curves forward into a rounded crescent bill with smooth beveled edges.
 */
export function buildCurvedVisorGeometry(
  spanSegs = 44,
  forwardSegs = 20,
  profileSegs = 12
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const maxPhi = 0.36 * Math.PI; // ±64.8° wrap around front headband

  const evalVisorMidpoint = (s: number, t: number): THREE.Vector3 => {
    // s in [-1, 1] across span, t in [0, 1] from headband root to front crescent edge
    const phi = s * maxPhi;
    const uCrown = (phi + Math.PI * 2.0) / (Math.PI * 2.0);
    const rootPt = sampleBaseballCapCrown(uCrown, 0.032, -0.004);

    // Rounded crescent forward projection length: 7.4cm at center, tapering smoothly to the temples
    const crescentFactor = Math.pow(Math.max(0, Math.cos(s * Math.PI * 0.48)), 0.78);
    const projLen = 0.008 + 0.068 * crescentFactor;

    const tipX = Math.sin(phi * 0.85) * 0.104;
    const x = rootPt.x * (1.0 - t * 0.32) + tipX * (t * 0.32);
    const z = rootPt.z + projLen * Math.pow(t, 0.92);

    // Classic curved baseball bill transverse arch + gentle forward slope
    const archCurveY = -0.018 * Math.pow(s, 2) * (0.20 + 0.80 * t);
    const forwardSlopeY = -0.013 * Math.pow(t, 1.12) * (0.65 + 0.35 * crescentFactor);
    const y = rootPt.y + 0.004 + archCurveY + forwardSlopeY;

    return new THREE.Vector3(x, y, z);
  };

  for (let it = 0; it <= forwardSegs; it++) {
    const t = it / forwardSegs;
    // Tip rounding factor so the front crescent edge closes smoothly with a rounded bevel
    const tipClose = t > 0.90 ? Math.cos(((t - 0.90) / 0.10) * (Math.PI * 0.46)) : 1.0;
    const halfThick = (0.0030 * (1.0 - 0.24 * t)) * tipClose;

    for (let ip = 0; ip <= profileSegs; ip++) {
      // alpha runs around the cross-section from -PI (bottom left edge) -> 0 (top center) -> +PI (bottom right edge)
      const vp = ip / profileSegs;
      const alpha = (vp - 0.5) * Math.PI * 2.0;
      // s in [-1, 1] across the visor span
      const s = Math.sin(alpha * 0.5);
      // vertical thickness offset (+halfThick on top surface, -halfThick on underside)
      const yThick = Math.cos(alpha * 0.5) * halfThick;

      const mid = evalVisorMidpoint(s, t);
      positions.push(mid.x, mid.y + yThick, mid.z);
      uvs.push((s + 1.0) * 0.5, t);
    }
  }

  for (let it = 0; it < forwardSegs; it++) {
    for (let ip = 0; ip < profileSegs; ip++) {
      const a = it * (profileSegs + 1) + ip;
      const b = a + 1;
      const c = a + (profileSegs + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  computeSmoothWeldedNormals(geo);
  return geo;
}

/**
 * Evaluates a point on Elara's C²-continuous Sculpted Draped Back Adventurer Hood & Open-V Collar:
 * - u in [-1, 1]: runs from right front V-placket (u = -1), over right shoulder (u = -0.5),
 *   across center upper back (u = 0), over left shoulder (u = +0.5), to left front V-placket (u = +1).
 * - v in [0, 1]: runs from upper hood opening rim around the neck (v = 0) down to the outer hood & V-placket hem (v = 1).
 * Eliminates the conical CylinderGeometry and floating TubeGeometry loops so the hood drapes in a soft,
 * rounded C-profile and broad U-shield across her upper back exactly like ELARA DESIGN REFERENCE.
 */
function sampleDrapedHoodSurface(u: number, v: number, normalOffset = 0): THREE.Vector3 {
  const absU = Math.abs(u);
  const sideSign = u >= 0 ? 1 : -1;
  // Angle around neck: u=0 is back center (PI), u=±0.5 is shoulders (±PI/2), u=±1 is front center V-placket (0)
  const phi = Math.PI * (1.0 - absU * 0.94);
  const sinP = sideSign * Math.sin(phi);
  const cosP = Math.cos(phi);

  // Back factor (1 at back center u=0, smoothly 0 in front |u| > 0.62)
  const backWeight = Math.pow(Math.max(0, Math.cos(u * Math.PI * 0.78)), 1.25);
  // Front V-placket factor (1 at front V-neck |u| -> 1, 0 on shoulders/back |u| < 0.50)
  const frontWeight = Math.pow(Math.max(0, (absU - 0.50) / 0.50), 1.40);
  // Side-neck cowl weight (peaks on left/right sides of neck so hood collar & brown lining frame the neck in Front View!)
  const sideNeckWeight = Math.exp(-Math.pow((absU - 0.44) / 0.25, 2));
  const shoulderWeight = Math.max(0, 1.0 - backWeight * 0.60 - frontWeight * 0.75);

  // 1. High, full upper hood opening rim (v = 0) right behind the neck & jawline:
  // Deepest near the top (z = -0.118m at back v=0) so the hood forms a high rounded dome rather than a downward cone!
  const rimRx = 0.096 + 0.020 * sideNeckWeight - 0.058 * frontWeight;
  const rimRz = 0.082;
  const rimX = sinP * rimRx;
  const rimZ = cosP * rimRz - 0.036 * backWeight + 0.032 * frontWeight;
  const rimY = 0.044 * backWeight + 0.034 * sideNeckWeight - 0.052 * frontWeight;

  // 2. Evolution from top rim (v = 0) to lower hem (v = 1):
  // - Broad rounded U-shield width across upper back (never pinching to a point!)
  // - In Side View: swells into a high rounded upper dome around v = 0.24 (z = -0.142m),
  //   then curves SMOOTHLY INWARD (+0.052m * v^1.4) to z = -0.072m at v = 1.0 right into her shoulder blades!
  const backUArch = 0.56 + 0.44 * Math.cos(u * Math.PI * 0.74);
  const softFolds = Math.sin(v * Math.PI * 2.5) * 0.0038 * backWeight * (1.0 - 0.3 * v);

  const upperDomeOutZ = -0.026 * Math.sin(Math.pow(v, 0.65) * Math.PI) * backWeight;
  const lowerTuckInZ = 0.048 * Math.pow(v, 1.38) * backWeight;
  const backDropY = -0.162 * Math.pow(v, 0.90) * backUArch * backWeight;
  const shoulderFlare = 0.026 * Math.sin(v * Math.PI * 0.65) * (shoulderWeight + 0.45 * backWeight);

  // Interpolate toward front V-placket edge as frontWeight -> 1
  const vTipProgress = frontWeight * (0.35 + 0.65 * v);
  const backTaperX = 1.0 - 0.16 * Math.pow(v, 1.5) * backWeight;
  const xBase = (rimX + sinP * shoulderFlare) * backTaperX;
  const x = xBase * (1.0 - frontWeight * v * 0.82) + sideSign * normalOffset * Math.abs(sinP);

  const yBase =
    rimY +
    backDropY -
    0.032 * v * sideNeckWeight -
    0.030 * v * frontWeight +
    softFolds * 0.45;
  const y = yBase + normalOffset * 0.35;

  const zBase =
    rimZ +
    upperDomeOutZ +
    lowerTuckInZ +
    softFolds +
    vTipProgress * 0.024;
  const z = zBase + (cosP >= 0 ? 1 : -1) * normalOffset * Math.max(0.35, Math.abs(cosP));

  return new THREE.Vector3(x, y, z);
}

/**
 * Builds a realistic, C²-smooth Sculpted Draped Fabric Adventurer Hood & Open-V Collar pivoted at (0, neckY, neckZ)
 * matching the Front, Back, Side, and Facial Expression views of ELARA DESIGN REFERENCE:
 * - Zero conical CylinderGeometry and zero floating round tubes
 * - Broad, rounded U-shield back hood with soft C-profile and organic horizontal fabric folds
 * - Flush lighter slate-blue border band along the V-neck placket and back hood rim
 * - Warm brown inner hood lining bowl inside the upper neck opening
 */
export function buildSculptedDrapedBackHood(
  mainMat: THREE.Material,
  trimMat: THREE.Material,
  innerMat: THREE.Material,
  neckY: number,
  neckZ: number
): THREE.Group {
  const hoodGroup = new THREE.Group();
  hoodGroup.name = 'Sculpted_Draped_Adventurer_Hood';
  hoodGroup.position.set(0, neckY, neckZ);

  const uSegs = 56;
  const vSegs = 24;

  // 1. Sculpted Volumetric Outer & Inner Dark Slate-Blue Hood Shell (v in [0, 0.86])
  const buildShellLayer = (vStart: number, vEnd: number, thickness: number, mat: THREE.Material) => {
    const geo = new THREE.BufferGeometry();
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    // Two layers (outer surface + inner thickness) connected seamlessly at the top/bottom edges
    const pSegs = 8;
    for (let iv = 0; iv <= pSegs; iv++) {
      const alpha = (iv / pSegs) * Math.PI * 2.0;
      // Map alpha around closed loop: outer face (0..PI) and inner face (PI..2*PI)
      const tV = 0.5 - 0.5 * Math.cos(alpha);
      const v = vStart + tV * (vEnd - vStart);
      const nOff = Math.sin(alpha) * thickness;

      for (let iu = 0; iu <= uSegs; iu++) {
        const u = -1.0 + (iu / uSegs) * 2.0;
        const pt = sampleDrapedHoodSurface(u, v, nOff);
        positions.push(pt.x, pt.y, pt.z);
        uvs.push((u + 1.0) * 0.5, tV);
      }
    }

    for (let iv = 0; iv < pSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = iv * (uSegs + 1) + iu;
        const b = a + 1;
        const c = a + (uSegs + 1);
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    computeSmoothWeldedNormals(geo);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // Main Dark Slate-Blue Draped Hood & Shoulder Cowl Shell
  const mainHoodMesh = buildShellLayer(0.0, 0.86, 0.0085, mainMat);
  hoodGroup.add(mainHoodMesh);

  // 2. Flush Sculpted Lighter Slate-Blue Border Trim Band along the Outer Hood Hem & Front V-Placket (v in [0.80, 1.00])
  const trimHoodMesh = buildShellLayer(0.80, 1.00, 0.0096, trimMat);
  hoodGroup.add(trimHoodMesh);

  // Front V-Neck Center Placket Seam Joiner so the left and right V-trim borders meet in a crisp tailored V-point on the chest
  const vPlacketCurve = new THREE.CatmullRomCurve3([
    sampleDrapedHoodSurface(-0.78, 0.90, 0.006),
    sampleDrapedHoodSurface(-0.92, 0.96, 0.006),
    new THREE.Vector3(0.0, -0.082, 0.110),
    sampleDrapedHoodSurface(0.92, 0.96, 0.006),
    sampleDrapedHoodSurface(0.78, 0.90, 0.006),
  ]);
  const vPlacketGeo = new THREE.TubeGeometry(vPlacketCurve, 28, 0.0062, 10, false);
  vPlacketGeo.scale(1.15, 1.0, 0.62);
  computeSmoothWeldedNormals(vPlacketGeo);
  const vPlacketMesh = new THREE.Mesh(vPlacketGeo, trimMat);
  hoodGroup.add(vPlacketMesh);

  // 3. Sculpted Warm Brown Inner Hood Lining Bowl & Rolled Top Rim (#5c4332) inside the side & rear neck opening
  const innerGeo = new THREE.BufferGeometry();
  const iPositions: number[] = [];
  const iIndices: number[] = [];
  const iUSegs = 48;
  const iVSegs = 12;

  for (let iv = 0; iv <= iVSegs; iv++) {
    const t = iv / iVSegs;
    // Curves from the rolled top hood lip (t=0, rising +0.012m above rim) inward toward the base of the neck (t=1)
    const rollY = Math.sin(t * Math.PI * 0.75) * 0.012 * (1.0 - t * 0.5);
    for (let iu = 0; iu <= iUSegs; iu++) {
      // Covers u in [-0.74, +0.74] (around the back and both sides of the neck, open in front)
      const u = -0.74 + (iu / iUSegs) * 1.48;
      const rimPt = sampleDrapedHoodSurface(u, 0.03 * (1.0 - t), -0.004);
      const inwardScale = 1.0 - t * 0.42;
      const x = rimPt.x * inwardScale;
      const y = rimPt.y + 0.008 + rollY - t * 0.028;
      const z = rimPt.z * (1.0 - t * 0.48) - 0.004 * (1.0 - t);
      iPositions.push(x, y, z);
    }
  }

  for (let iv = 0; iv < iVSegs; iv++) {
    for (let iu = 0; iu < iUSegs; iu++) {
      const a = iv * (iUSegs + 1) + iu;
      const b = a + 1;
      const c = a + (iUSegs + 1);
      const d = c + 1;
      iIndices.push(a, b, c, b, d, c);
    }
  }

  innerGeo.setAttribute('position', new THREE.Float32BufferAttribute(iPositions, 3));
  innerGeo.setIndex(iIndices);
  computeSmoothWeldedNormals(innerGeo);
  const brownLiningMesh = new THREE.Mesh(innerGeo, innerMat);
  hoodGroup.add(brownLiningMesh);

  // Prevent unused variable warning
  void vSegs;

  return hoodGroup;
}

/**
 * Builds a sleek, flat-lenticular contoured anime hair ribbon along a 3D curve
 * so Elara's vibrant orange front-left highlight lock hugs her bangs and temple organically
 * without looking like a round extruded cylinder tube.
 */
function buildSculptedAnimeHairRibbon(
  curve: THREE.CatmullRomCurve3,
  maxWidth: number,
  maxThickness: number,
  lengthSegs = 32,
  radialSegs = 16
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const upFallback = new THREE.Vector3(0, 0, 1);
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const pt = new THREE.Vector3();

  for (let il = 0; il <= lengthSegs; il++) {
    const t = il / lengthSegs;
    curve.getPoint(t, pt);
    curve.getTangent(t, tangent).normalize();

    // Outward normal roughly away from head center (0, pt.y, 0)
    normal.set(pt.x * 0.45, 0.08 * (1 - t), Math.max(0.04, pt.z)).normalize();
    binormal.crossVectors(tangent, normal).normalize();
    normal.crossVectors(binormal, tangent).normalize();
    if (normal.lengthSq() < 1e-4) normal.copy(upFallback);

    // Smooth root-to-tip anime hair lock taper:
    // Tapers cleanly at the crown part (t=0 -> 0.18) and tapers to a razor-sharp point at the tip (t -> 1.0)
    const rootTaper = t < 0.16 ? 0.25 + (t / 0.16) * 0.75 : 1.0;
    const tipTaper = 1.0 - Math.pow(Math.max(0, (t - 0.16) / 0.84), 1.45) * 0.96;
    const w = maxWidth * rootTaper * tipTaper;
    const th = maxThickness * rootTaper * tipTaper;

    for (let ir = 0; ir <= radialSegs; ir++) {
      const u = ir / radialSegs;
      const phi = u * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      // Lenticular cross-section with a subtle center ridge so it catches anime specular highlights cleanly
      const ridge = sinP > 0 ? Math.pow(1 - Math.abs(cosP), 1.6) * th * 0.35 : 0;
      const localW = cosP * w;
      const localTh = sinP * th + ridge;

      const vx = pt.x + binormal.x * localW + normal.x * localTh;
      const vy = pt.y + binormal.y * localW + normal.y * localTh;
      const vz = pt.z + binormal.z * localW + normal.z * localTh;

      positions.push(vx, vy, vz);
      uvs.push(u, t);
    }
  }

  for (let il = 0; il < lengthSegs; il++) {
    for (let ir = 0; ir < radialSegs; ir++) {
      const a = il * (radialSegs + 1) + ir;
      const b = a + 1;
      const c = a + (radialSegs + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  computeSmoothWeldedNormals(geo);
  return geo;
}

/**
 * Builds a high-detail Sculpted Anatomical Leather Adventurer Boot & Contoured Figure-8 Lugged Outsole
 * (Eliminates the boxy BoxGeometry shoe look and matches the ELARA DESIGN REFERENCE & BOOT TREAD inset!)
 */
function buildSculptedAdventurerBoot(
  sideSign: number,
  brownLeatherMat: THREE.Material,
  lightBrownLeatherMat: THREE.Material,
  darkSoleMat: THREE.Material,
  brassMat: THREE.Material
): THREE.Group {
  const bootFootGroup = new THREE.Group();

  // Helper to evaluate the anatomical figure-8 footprint width & vertical leather profile along Z
  // z runs from -0.074m (heel back) to +0.134m (rounded toe tip)
  const sampleFootProfile = (t: number) => {
    const z = -0.074 + t * 0.208;
    // Rounded heel -> narrower arch waist (t~0.40) -> wider ball of foot (t~0.72) -> rounded toe cap (t->1)
    const endRound = Math.pow(Math.max(0.0005, Math.sin(t * Math.PI)), 0.42);
    const heelWidth = 0.011 * Math.exp(-Math.pow((t - 0.16) / 0.18, 2));
    const archPinch = -0.006 * Math.exp(-Math.pow((t - 0.42) / 0.14, 2));
    const ballWidth = 0.015 * Math.exp(-Math.pow((t - 0.72) / 0.22, 2));
    const halfWidth = Math.max(0.006, (0.036 + heelWidth + archPinch + ballWidth) * endRound);

    // Slight anatomical medial/lateral asymmetry (big toe side vs outer side)
    const asymX = sideSign * Math.sin(t * Math.PI) * 0.0025 * (t > 0.5 ? -1 : 1);

    // Upper leather height profile:
    // High at ankle/heel (t=0.08..0.38 -> y=0.098m, overlapping seamlessly into the upper boot shaft!),
    // sloping smoothly down the instep vamp (t=0.40..0.72 -> y=0.078m..0.056m),
    // into a structured, rounded leather toe box (t=0.72..0.96 -> y=0.052m).
    const ankleCollarH = 0.060 * Math.exp(-Math.pow((t - 0.24) / 0.26, 2));
    const instepRampH = 0.044 * Math.max(0, 1 - Math.pow(t, 1.25));
    const toeBoxDomeH = 0.034 * Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.36);
    const vampHeight = Math.max(toeBoxDomeH, instepRampH + ankleCollarH);

    // Subtle upward toe spring near the front tip (t > 0.74)
    const toeSpringY = t > 0.74 ? Math.pow((t - 0.74) / 0.26, 2) * 0.007 : 0;
    const bottomY = 0.016 + toeSpringY;
    const topY = bottomY + vampHeight;

    return { z, halfWidth, asymX, topY, bottomY };
  };

  // 1. Lofted Leather Boot Vamp, Instep & Heel Counter Mesh (with outward CCW normals!)
  const zSegs = 30;
  const ringSegs = 26;
  const vampGeo = new THREE.BufferGeometry();
  const vPositions: number[] = [];
  const vIndices: number[] = [];

  for (let iz = 0; iz <= zSegs; iz++) {
    const t = iz / zSegs;
    const { z, halfWidth, asymX, topY, bottomY } = sampleFootProfile(t);

    // Subtle leather ankle creases around t = 0.34..0.56
    const crease =
      t > 0.34 && t < 0.56 ? Math.sin(((t - 0.34) / 0.22) * Math.PI * 3) * 0.0016 : 0;

    for (let ir = 0; ir <= ringSegs; ir++) {
      const phi = (ir / ringSegs) * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const x = asymX + cosP * (halfWidth + crease);
      // Smoothly domed upper vamp (sinP >= 0) and flat welt bottom (sinP < 0)
      const y =
        sinP >= 0
          ? bottomY + Math.pow(sinP, 0.72) * (topY - bottomY + crease)
          : bottomY + sinP * 0.003;

      vPositions.push(x, y, z);
    }
  }

  for (let iz = 0; iz < zSegs; iz++) {
    for (let ir = 0; ir < ringSegs; ir++) {
      const a = iz * (ringSegs + 1) + ir;
      const b = a + 1;
      const c = a + (ringSegs + 1);
      const d = c + 1;
      // Outward CCW winding: (a, b, c) and (b, d, c)
      vIndices.push(a, b, c, b, d, c);
    }
  }

  vampGeo.setAttribute('position', new THREE.Float32BufferAttribute(vPositions, 3));
  vampGeo.setIndex(vIndices);
  vampGeo.computeVertexNormals();

  const vampMesh = new THREE.Mesh(vampGeo, brownLeatherMat);
  vampMesh.castShadow = true;
  vampMesh.receiveShadow = true;
  bootFootGroup.add(vampMesh);

  // 2. Sculpted Reinforced Toe Cap Overlay & Ankle Strap with Brass Buckle Stud
  const toeCapGeo = new THREE.SphereGeometry(0.039, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
  toeCapGeo.scale(1.02, 0.74, 1.18);
  const toeCapMesh = new THREE.Mesh(toeCapGeo, lightBrownLeatherMat);
  toeCapMesh.position.set(-sideSign * 0.002, 0.017, 0.084);
  bootFootGroup.add(toeCapMesh);

  const ankleStrapGeo = new THREE.TorusGeometry(0.043, 0.0055, 10, 26);
  ankleStrapGeo.scale(1.0, 1.12, 1.0);
  const ankleStrap = new THREE.Mesh(ankleStrapGeo, lightBrownLeatherMat);
  ankleStrap.position.set(0, 0.072, -0.020);
  ankleStrap.rotation.set(Math.PI * 0.36, 0, 0);
  bootFootGroup.add(ankleStrap);

  const bootStudGeo = new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 12);
  bootStudGeo.rotateZ(Math.PI / 2);
  const bootStud = new THREE.Mesh(bootStudGeo, brassMat);
  bootStud.position.set(sideSign * 0.044, 0.072, -0.020);
  bootFootGroup.add(bootStud);

  // 3. Contoured Figure-8 Dark-Brown Rubber Outsole & Heel Block (matching BOOT TREAD diagram!)
  const soleGeo = new THREE.BufferGeometry();
  const sPositions: number[] = [];
  const sIndices: number[] = [];

  for (let iz = 0; iz <= zSegs; iz++) {
    const t = iz / zSegs;
    const { z, halfWidth, asymX, bottomY } = sampleFootProfile(t);
    const weltWidth = halfWidth * 1.07 + 0.0025;
    // Raised arch waist under midfoot (t in 0.34..0.50) vs solid heel block (t <= 0.34) and forefoot lug sole (t >= 0.50)
    const isArch = t > 0.34 && t < 0.50;
    const soleFloorY = isArch ? 0.008 : 0.001;
    const soleTopY = bottomY + 0.004;

    for (let ir = 0; ir <= ringSegs; ir++) {
      const phi = (ir / ringSegs) * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const x = asymX + cosP * weltWidth;
      const y = sinP >= 0 ? soleTopY : soleFloorY;
      sPositions.push(x, y, z);
    }
  }

  for (let iz = 0; iz < zSegs; iz++) {
    for (let ir = 0; ir < ringSegs; ir++) {
      const a = iz * (ringSegs + 1) + ir;
      const b = a + 1;
      const c = a + (ringSegs + 1);
      const d = c + 1;
      sIndices.push(a, b, c, b, d, c);
    }
  }

  soleGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPositions, 3));
  soleGeo.setIndex(sIndices);
  soleGeo.computeVertexNormals();

  const soleMesh = new THREE.Mesh(soleGeo, darkSoleMat);
  soleMesh.castShadow = true;
  soleMesh.receiveShadow = true;
  bootFootGroup.add(soleMesh);

  // Perimeter Lug Cleats along the forefoot and heel (matching the BOOT TREAD reference diagram!)
  for (const tLug of [0.10, 0.20, 0.30, 0.56, 0.65, 0.74, 0.83, 0.91]) {
    const { z, halfWidth, asymX } = sampleFootProfile(tLug);
    const lugGeo = new THREE.BoxGeometry(halfWidth * 1.92, 0.006, 0.011);
    const lugMesh = new THREE.Mesh(lugGeo, darkSoleMat);
    lugMesh.position.set(asymX, 0.003, z);
    bootFootGroup.add(lugMesh);
  }

  return bootFootGroup;
}

/**
 * Builds a sculpted 3D waist belt strap with beveled edges and welded normals
 */
export function buildConformalWaistBeltGeometry(
  rX: number,
  rZ: number,
  height: number,
  thickness: number,
  segs = 64,
  radialOffset = 0
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const halfH = height * 0.5;
  const bevelH = Math.min(0.0035, height * 0.12);

  // Profile points around the cross section
  const profile = [
    { dy: -halfH, dr: 0 },
    { dy: halfH, dr: 0 },
    { dy: halfH, dr: thickness - bevelH },
    { dy: halfH - bevelH, dr: thickness },
    { dy: -halfH + bevelH, dr: thickness },
    { dy: -halfH, dr: thickness - bevelH },
  ];
  const pCount = profile.length;

  for (let ip = 0; ip < pCount; ip++) {
    const prof = profile[ip];
    const v = ip / (pCount - 1);
    for (let iseg = 0; iseg <= segs; iseg++) {
      const u = iseg / segs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const rad = radialOffset + prof.dr;
      const x = (rX + rad) * sinT;
      const y = prof.dy;
      const z = (rZ + rad) * cosT;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let ip = 0; ip < pCount - 1; ip++) {
    for (let iseg = 0; iseg < segs; iseg++) {
      const a = ip * (segs + 1) + iseg;
      const b = a + 1;
      const c = a + (segs + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  computeSmoothWeldedNormals(geo);
  return geo;
}

/**
 * Evaluates points along Elara's diagonal adventurer drop utility strap
 * that crosses over the waist and pelvis:
 * - On the back: slopes from high right hip down across lumbar to left hip
 * - On the front: crosses from left hip up across pelvis to right hip
 * - Has an outer radial clearance (+0.0035m) so it physically overlaps ON TOP of the horizontal waist belt without clipping
 */
export function buildSculptedOverlappingDiagonalBeltGeometry(
  width = 0.028,
  thickness = 0.0042,
  lengthSegs = 64,
  profSegs = 6
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Key spline control points around pelvis
  const curvePts = [
    new THREE.Vector3(0.000, 0.908, 0.144),    // Front center-left
    new THREE.Vector3(0.088, 0.888, 0.108),    // Front left quarter
    new THREE.Vector3(0.146, 0.875, 0.016),    // Left hip (compass mount)
    new THREE.Vector3(0.126, 0.884, -0.078),   // Rear left quarter
    new THREE.Vector3(0.000, 0.900, -0.126),   // Back lumbar center (overlaps horizontal belt lower edge)
    new THREE.Vector3(-0.118, 0.926, -0.078),  // Rear right quarter (climbing up)
    new THREE.Vector3(-0.154, 0.948, 0.018),   // Right hip (overlaps horizontal belt, pouch mount)
    new THREE.Vector3(-0.096, 0.932, 0.116),   // Front right quarter (climbing down)
  ];
  const curve = new THREE.CatmullRomCurve3(curvePts, true, 'centripetal');

  const pt = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const halfW = width * 0.5;
  const bevel = Math.min(0.003, thickness * 0.4);

  const profile = [
    { dy: -halfW, dr: 0 },
    { dy: halfW, dr: 0 },
    { dy: halfW, dr: thickness - bevel },
    { dy: halfW - bevel, dr: thickness },
    { dy: -halfW + bevel, dr: thickness },
    { dy: -halfW, dr: thickness - bevel },
  ];

  for (let il = 0; il <= lengthSegs; il++) {
    const t = il / lengthSegs;
    curve.getPoint(t, pt);
    curve.getTangent(t, tangent).normalize();

    // Outward vector from waist axis (0, pt.y, 0)
    normal.set(pt.x * 1.05, 0, pt.z * 1.15).normalize();
    binormal.crossVectors(tangent, normal).normalize();
    normal.crossVectors(binormal, tangent).normalize();

    for (let ip = 0; ip < profSegs; ip++) {
      const prof = profile[ip];
      const vx = pt.x + binormal.x * prof.dy + normal.x * prof.dr;
      const vy = pt.y + binormal.y * prof.dy + normal.y * prof.dr;
      const vz = pt.z + binormal.z * prof.dy + normal.z * prof.dr;
      positions.push(vx, vy, vz);
      uvs.push(t, ip / (profSegs - 1));
    }
  }

  for (let il = 0; il < lengthSegs; il++) {
    for (let ip = 0; ip < profSegs - 1; ip++) {
      const a = il * profSegs + ip;
      const b = a + 1;
      const c = a + profSegs;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  computeSmoothWeldedNormals(geo);
  return geo;
}

/**
 * Builds a 3D rectangular buckle frame with beveled edges and hollow interior
 */
export function buildSculptedBuckleGeometry(
  outerW: number,
  outerH: number,
  depth: number,
  rimW: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hw = outerW * 0.5;
  const hh = outerH * 0.5;
  const r = 0.005;

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const hole = new THREE.Path();
  const inW = hw - rimW;
  const inH = hh - rimW;
  const inR = 0.003;
  hole.moveTo(-inW + inR, -inH);
  hole.lineTo(inW - inR, -inH);
  hole.quadraticCurveTo(inW, -inH, inW, -inH + inR);
  hole.lineTo(inW, inH - inR);
  hole.quadraticCurveTo(inW, inH, inW - inR, inH);
  hole.lineTo(-inW + inR, inH);
  hole.quadraticCurveTo(-inW, inH, -inW, inH - inR);
  hole.lineTo(-inW, -inH + inR);
  hole.quadraticCurveTo(-inW, -inH, -inW + inR, -inH);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth,
    bevelEnabled: true,
    bevelThickness: 0.0022,
    bevelSize: 0.0022,
    bevelSegments: 3,
  });
  geo.center();
  computeSmoothWeldedNormals(geo);
  return geo;
}

/**
 * Builds the curved hanging tongue strap of the waist belt
 * feeding through the buckle and loop and draping down front-right of the tunic
 */
export function buildDrapedBeltTongueGeometry(
  width = 0.030,
  thickness = 0.0040
): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector3(0.024, 0.944, 0.134),
    new THREE.Vector3(0.042, 0.942, 0.139),
    new THREE.Vector3(0.058, 0.916, 0.146),
    new THREE.Vector3(0.068, 0.875, 0.154),
    new THREE.Vector3(0.066, 0.835, 0.156),
    new THREE.Vector3(0.060, 0.805, 0.153),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const lengthSegs = 24;
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();

  for (let il = 0; il <= lengthSegs; il++) {
    const t = il / lengthSegs;
    curve.getPoint(t, pt);
    curve.getTangent(t, tangent).normalize();

    // Normal pointing outward
    normal.set(0.2, 0, 0.98).normalize();
    binormal.crossVectors(tangent, normal).normalize();
    normal.crossVectors(binormal, tangent).normalize();

    // Chisel taper at the very tip (t > 0.85)
    const tipTaper = t > 0.85 ? Math.max(0.1, 1.0 - (t - 0.85) / 0.15) : 1.0;
    const curW = width * 0.5 * tipTaper;
    const curTh = thickness * 0.5;

    for (let ip = 0; ip <= 4; ip++) {
      const alpha = (ip / 4) * Math.PI * 2;
      const dx = Math.cos(alpha) * curW;
      const dy = Math.sin(alpha) * curTh;
      const vx = pt.x + binormal.x * dx + normal.x * dy;
      const vy = pt.y + binormal.y * dx + normal.y * dy;
      const vz = pt.z + binormal.z * dx + normal.z * dy;
      positions.push(vx, vy, vz);
      uvs.push(t, ip / 4);
    }
  }

  for (let il = 0; il < lengthSegs; il++) {
    for (let ip = 0; ip < 4; ip++) {
      const a = il * 5 + ip;
      const b = a + 1;
      const c = a + 5;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  computeSmoothWeldedNormals(geo);
  return geo;
}

/**
 * Builds and attaches Elara's Complete Design Reference Outfit & Hair Details
 */
export function attachHoodieAndCapToRig(rig: LoadedCharacterRig): HoodieAndCapAttachment {
  for (const [obj, q] of rig.restLocalQuats.entries()) {
    obj.quaternion.copy(q);
  }
  for (const [obj, p] of rig.restLocalPos.entries()) {
    obj.position.copy(p);
  }
  rig.root.updateMatrixWorld(true);

  // Transform VRM long brown hair & tailor body/clothing vertices to eliminate any calf/shoe poke-through
  sculptElaraShortBobAndTailorBody(rig);

  const fleeceBump = getFleeceBumpTexture();
  const leatherBump = getLeatherBumpTexture();
  const leatherAlbedo = getLeatherAlbedoTexture();
  const compassStarTex = getCompassStarTexture();
  const pocketDialTex = getPocketCompassDialTexture();
  const skirtClothTargets: SkirtClothVertexData[] = [];

  // 1. Elara Dark Slate-Blue Tunic Material (#1f364d)
  const hoodieMainMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1f364d'),
    roughness: 0.68,
    metalness: 0.04,
    sheen: 0.35,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#6488ad'),
    bumpMap: fleeceBump,
    bumpScale: 0.0022,
    side: THREE.DoubleSide,
  });
  injectAnimeRimShader(hoodieMainMaterial, '#7dd3fc', 0.16);

  // 2. Elara Lighter Slate-Blue Trim Border Material (#415f7d)
  const hoodieTrimMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#415f7d'),
    roughness: 0.58,
    metalness: 0.06,
    sheen: 0.32,
    sheenColor: new THREE.Color('#93c5fd'),
    side: THREE.DoubleSide,
  });

  // 3. Grey Inner Undershirt & 3/4 Forearm Sleeve Material (#585960)
  const greyUndershirtMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#585960'),
    roughness: 0.72,
    metalness: 0.03,
    bumpMap: fleeceBump,
    bumpScale: 0.002,
    side: THREE.DoubleSide,
  });

  // 4. Warm Brown Inner Hood Lining (#5c4332)
  const hoodieInnerMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#5c4332'),
    roughness: 0.74,
    metalness: 0.04,
    bumpMap: fleeceBump,
    bumpScale: 0.0018,
    side: THREE.DoubleSide,
  });

  // 5. Olive-Taupe Cargo Pants Material (#5a5043)
  const cargoPantsMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#5a5043'),
    roughness: 0.66,
    metalness: 0.04,
    bumpMap: fleeceBump,
    bumpScale: 0.0024,
    side: THREE.DoubleSide,
  });
  injectAnimeRimShader(cargoPantsMaterial, '#cbd5e1', 0.15);

  const cargoCuffMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#463d32'),
    roughness: 0.72,
    metalness: 0.04,
    bumpMap: fleeceBump,
    bumpScale: 0.002,
    side: THREE.DoubleSide,
  });

  const darkCuffRecessMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1c1612'),
    roughness: 0.9,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  // 6. Rich Handcrafted Saddle-Brown Leather Material (Dual Belts, Pouch, Gloves, Sculpted Boots)
  const brownLeatherMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    map: leatherAlbedo,
    roughness: 0.38,
    metalness: 0.08,
    clearcoat: 0.28,
    clearcoatRoughness: 0.28,
    bumpMap: leatherBump,
    bumpScale: 0.0022,
    side: THREE.DoubleSide,
  });

  const lightBrownLeatherMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f0d8c4'),
    map: leatherAlbedo,
    roughness: 0.40,
    metalness: 0.08,
    clearcoat: 0.24,
    clearcoatRoughness: 0.32,
    bumpMap: leatherBump,
    bumpScale: 0.0018,
    side: THREE.DoubleSide,
  });

  const darkBootSoleMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#26170e'),
    roughness: 0.84,
    metalness: 0.05,
  });

  // 7. Metals: Brushed Silver Buckles (#e4ebf5) & Antique Brass Compass/Buttons/Grommets (#d4a359)
  const silverMetalMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e4ebf5'),
    roughness: 0.16,
    metalness: 0.94,
  });

  const brassMetalMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d4a359'),
    roughness: 0.20,
    metalness: 0.90,
  });

  // 8. Elara Vibrant Orange Highlight Lock Material (with multi-strand hair texture & calibrated anime sheen)
  const elaraOrangeHairMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    map: getElaraOrangeHairTexture(),
    roughness: 0.56,
    metalness: 0.02,
    sheen: 0.14,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color('#fdba74'),
    emissive: new THREE.Color('#ea580c'),
    emissiveIntensity: 0.10,
  });
  injectAnimeRimShader(elaraOrangeHairMat, '#fdba74', 0.10);

  const hoodieRibMaterial = hoodieTrimMaterial;
  const capMainMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#243b54'),
    map: getCapWovenTwillTexture(),
    roughness: 0.54,
    metalness: 0.06,
    sheen: 0.45,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color('#6488ad'),
    bumpMap: fleeceBump,
    bumpScale: 0.0018,
    side: THREE.DoubleSide,
  });
  injectAnimeRimShader(capMainMaterial, '#93c5fd', 0.16);
  const capBrimUnderMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#132030'),
    roughness: 0.75,
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d8e2ef'),
    emissive: new THREE.Color('#60a5fa'),
    emissiveIntensity: 0.25,
    roughness: 0.25,
    metalness: 0.8,
  });

  // ============================================================================
  // 0. ELARA HAIR ADDONS (Sculpted Flat-Ribbon Orange Highlight Lock + "?" Sprite)
  // ============================================================================
  const elaraHairAddons = new THREE.Group();
  elaraHairAddons.name = 'Elara_Hair_Highlight_And_Spikes';
  rig.root.add(elaraHairAddons);
  elaraHairAddons.updateMatrixWorld(true);

  // Pivot group at the crown part (0.008, 1.576, 0.056) so the Orange Highlight Lock
  // emerges from inside the silver-blue hair parting, sweeps diagonally across the upper-left forehead
  // ABOVE her left eyebrow, and drapes down her outer left temple/cheekbone (x = +0.060..+0.070),
  // leaving her left eye 100% unobstructed!
  const orangeLockGroup = new THREE.Group();
  orangeLockGroup.position.set(0.008, 1.576, 0.056);
  elaraHairAddons.add(orangeLockGroup);

  const orangeCurveMain = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.004, 0.008, -0.018),
    new THREE.Vector3(0.020, -0.026, 0.021),
    new THREE.Vector3(0.044, -0.068, 0.025),
    new THREE.Vector3(0.058, -0.118, 0.015),
    new THREE.Vector3(0.056, -0.172, 0.002),
    new THREE.Vector3(0.046, -0.222, -0.010),
  ]);
  const orangeLockGeo = buildSculptedAnimeHairRibbon(orangeCurveMain, 0.016, 0.0045, 36, 18);
  const orangeLockMesh = new THREE.Mesh(orangeLockGeo, elaraOrangeHairMat);
  orangeLockMesh.castShadow = true;
  orangeLockGroup.add(orangeLockMesh);

  // Secondary feathered outer orange sub-strand tip (matching the split orange tip in ELARA DESIGN REFERENCE!)
  const orangeCurveSub = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.032, -0.048, 0.020),
    new THREE.Vector3(0.056, -0.095, 0.017),
    new THREE.Vector3(0.068, -0.145, 0.006),
    new THREE.Vector3(0.064, -0.192, -0.006),
  ]);
  const orangeSubGeo = buildSculptedAnimeHairRibbon(orangeCurveSub, 0.0082, 0.0030, 24, 14);
  const orangeSubMesh = new THREE.Mesh(orangeSubGeo, elaraOrangeHairMat);
  orangeLockGroup.add(orangeSubMesh);

  // C. Floating "?" Sprite for Elara's "CONFUSED ?" Reference Expression
  const qSpriteMat = new THREE.SpriteMaterial({
    map: getQuestionMarkTexture(),
    transparent: true,
  });
  const confusedQuestionMark = new THREE.Sprite(qSpriteMat);
  confusedQuestionMark.position.set(0.135, 1.585, 0.04);
  confusedQuestionMark.scale.set(0.085, 0.085, 1);
  confusedQuestionMark.visible = false;
  elaraHairAddons.add(confusedQuestionMark);

  if (rig.bones.head) {
    rig.bones.head.attach(elaraHairAddons);
  }

  // ============================================================================
  // 1. OPTIONAL STREETWEAR BASEBALL CAP (Parented to bones.head, C²-smooth 6-panel dome)
  // ============================================================================
  const capGroup = new THREE.Group();
  capGroup.name = 'Streetwear_Baseball_Cap';
  const headWorldPos = new THREE.Vector3(0, 1.386, -0.025);
  if (rig.bones.head) {
    rig.bones.head.getWorldPosition(headWorldPos);
  }
  const isAnime = rig.isVRMAnime;
  const crownBaseY = isAnime ? 1.486 : headWorldPos.y + 0.092;
  const crownCenterZ = isAnime ? -0.028 : headWorldPos.z - 0.008;

  capGroup.position.set(0, crownBaseY, crownCenterZ);
  capGroup.rotation.set(-0.045, 0, 0);
  rig.root.add(capGroup);
  capGroup.updateMatrixWorld(true);

  // 1A. C²-Smooth 6-Panel Structured Baseball Cap Crown (Zero Cone, Welded Normals)
  const domeGeo = buildSculptedBaseballCapCrownGeometry(64, 32);
  const domeMesh = new THREE.Mesh(domeGeo, capMainMaterial);
  domeMesh.castShadow = true;
  domeMesh.receiveShadow = true;
  capGroup.add(domeMesh);

  // 1B. Top Covered Crown Button (Squatchee) at the 6-Panel Apex
  const squatcheeGeo = new THREE.SphereGeometry(0.0085, 20, 12);
  squatcheeGeo.scale(1.0, 0.42, 1.0);
  const squatcheeMesh = new THREE.Mesh(squatcheeGeo, hoodieTrimMaterial);
  squatcheeMesh.position.set(0, 0.096, 0);
  capGroup.add(squatcheeMesh);

  // 1C. Flush Conformal Lower Sweatband / Trim Strip (No Bulky Torus Ring)
  const bandGeo = buildSculptedCapHeadbandTrimGeometry(64, 6);
  const bandMesh = new THREE.Mesh(bandGeo, hoodieTrimMaterial);
  capGroup.add(bandMesh);

  // 1D. Seamless Curved 3D Visor / Bill (Locked directly to the front headband arc of the crown!)
  const visorGeo = buildCurvedVisorGeometry(44, 20, 12);
  const visorMesh = new THREE.Mesh(visorGeo, capMainMaterial);
  visorMesh.castShadow = true;
  visorMesh.receiveShadow = true;
  capGroup.add(visorMesh);

  // 1E. Conformal Curved Front Compass Rose Emblem (Hugs the curved front panels seamlessly!)
  const capStarGeo = buildConformalCapEmblemGeometry(16);
  const capStarMesh = new THREE.Mesh(
    capStarGeo,
    new THREE.MeshBasicMaterial({
      map: compassStarTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    })
  );
  capGroup.add(capStarMesh);

  if (rig.bones.head) {
    rig.bones.head.attach(capGroup);
  }

  // ============================================================================
  // 2. ELARA ADVENTURER OUTFIT (Rigged to Chest, Spine, Arms, Hands, Legs, Feet)
  // ============================================================================
  const hoodieGroups: THREE.Group[] = [];

  // --- 2A. Sculpted Draped Adventurer Hood, Grey V-Undershirt & Compass Star Emblem (bones.chest) ---
  const chestHoodGroup = new THREE.Group();
  chestHoodGroup.name = 'Elara_Hood_Collar_And_Emblem';
  rig.root.add(chestHoodGroup);
  chestHoodGroup.updateMatrixWorld(true);

  const neckY = isAnime ? 1.298 : 1.292;
  const neckZ = isAnime ? -0.020 : -0.008;

  // 1. Grey Crew-Neck Undershirt Insert & Collar Band at front throat (visible inside the open V-neck hood collar!)
  const undershirtInsertGeo = new THREE.CylinderGeometry(0.050, 0.068, 0.068, 24, 1, false, -0.85, 1.70);
  const undershirtInsert = new THREE.Mesh(undershirtInsertGeo, greyUndershirtMaterial);
  undershirtInsert.position.set(0, neckY - 0.024, neckZ + 0.022);
  chestHoodGroup.add(undershirtInsert);

  const greyCollarRimCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.042, neckY - 0.002, neckZ + 0.056),
    new THREE.Vector3(-0.022, neckY - 0.012, neckZ + 0.072),
    new THREE.Vector3(0.0, neckY - 0.016, neckZ + 0.076),
    new THREE.Vector3(0.022, neckY - 0.012, neckZ + 0.072),
    new THREE.Vector3(0.042, neckY - 0.002, neckZ + 0.056),
  ]);
  const greyCollarRimGeo = new THREE.TubeGeometry(greyCollarRimCurve, 20, 0.0055, 8, false);
  const greyCollarRim = new THREE.Mesh(greyCollarRimGeo, greyUndershirtMaterial);
  chestHoodGroup.add(greyCollarRim);

  // 2. Sculpted Draped Back Adventurer Hood & Open-V Collar (with dynamic pivot at neck for cloth sway physics!)
  const drapedHoodDynamicGroup = buildSculptedDrapedBackHood(
    hoodieMainMaterial,
    hoodieTrimMaterial,
    hoodieInnerMaterial,
    neckY,
    neckZ
  );
  chestHoodGroup.add(drapedHoodDynamicGroup);

  // 4. Silver-White 8-Point Compass Rose Star Emblem on Left Chest (x = +0.054m, viewer's right!)
  const starMat = new THREE.MeshBasicMaterial({
    map: compassStarTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    side: THREE.DoubleSide,
  });
  const chestStarGeo = new THREE.PlaneGeometry(0.058, 0.058, 8, 8);
  const sPos = chestStarGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const sx = sPos.getX(i);
    const sy = sPos.getY(i);
    sPos.setZ(i, -(sx * sx + sy * sy) * 1.6);
  }
  chestStarGeo.computeVertexNormals();
  const chestStarMesh = new THREE.Mesh(chestStarGeo, starMat);
  chestStarMesh.position.set(0.054, neckY - 0.095, neckZ + 0.156);
  chestStarMesh.rotation.set(-0.08, 0.24, 0);
  chestHoodGroup.add(chestStarMesh);

  if (rig.bones.chest) {
    rig.bones.chest.attach(chestHoodGroup);
  }
  hoodieGroups.push(chestHoodGroup);

  // --- 2B. Seamless Waist Tunic Bridge, Flared Split-Front Tunic Skirt, Double Belt, Pouch & Brass Compass (bones.spine) ---
  const spineTunicGroup = new THREE.Group();
  spineTunicGroup.name = 'Elara_Tunic_Skirt_Belt_Pouch_Compass';
  rig.root.add(spineTunicGroup);
  spineTunicGroup.updateMatrixWorld(true);

  // 0. Compact Waist Tuck Band right inside the leather belt (y = 0.925m to 0.968m) so torso & skirt connect seamlessly without protruding behind her mid-back
  const waistBridgeGeo = new THREE.CylinderGeometry(0.118, 0.128, 0.044, 36, 2);
  waistBridgeGeo.scale(1.12, 1.0, 0.78);
  const waistBridgeMesh = new THREE.Mesh(waistBridgeGeo, hoodieMainMaterial);
  waistBridgeMesh.position.set(0, 0.946, 0.002);
  waistBridgeMesh.castShadow = true;
  spineTunicGroup.add(waistBridgeMesh);

  // 1. Flared Split-Front Lower Tunic Skirt (y = 0.730m to 0.950m) with sculpted A-line pleat folds
  const skirtGeo = new THREE.CylinderGeometry(
    0.132,
    0.184,
    0.220,
    44,
    10,
    false,
    0.22,
    Math.PI * 2 - 0.44
  );
  skirtGeo.scale(1.14, 1.0, 0.89);
  const skPos = skirtGeo.attributes.position;
  for (let i = 0; i < skPos.count; i++) {
    let sx = skPos.getX(i);
    const sy = skPos.getY(i);
    let sz = skPos.getZ(i);
    // t = 0 at top waist (sy = +0.11), t = 1 at bottom hem (sy = -0.11)
    const t = Math.max(0, Math.min(1, (0.11 - sy) / 0.22));
    const theta = Math.atan2(sx, sz);
    // Natural tailored drape pleats that deepen toward the bottom hem
    const pleat = Math.sin(theta * 6.0) * 0.0045 * Math.pow(t, 1.2);
    const bellCurve = 1.0 + Math.sin(t * Math.PI * 0.85) * 0.035;
    sx = sx * bellCurve + Math.sin(theta) * pleat;
    sz = sz * bellCurve + Math.cos(theta) * pleat;
    skPos.setXYZ(i, sx, sy, sz);
  }
  skirtGeo.computeVertexNormals();

  const skirtMesh = new THREE.Mesh(skirtGeo, hoodieMainMaterial);
  skirtMesh.position.set(0, 0.840, 0.002);
  skirtMesh.castShadow = true;
  skirtMesh.receiveShadow = true;
  spineTunicGroup.add(skirtMesh);

  skirtClothTargets.push({
    mesh: skirtMesh,
    basePositions: new Float32Array(skirtGeo.attributes.position.array),
    minY: -0.11,
    maxY: 0.11,
  });

  // Lighter Slate-Blue Bottom Hem Trim Ring around the Tunic Skirt (#415f7d)
  const hemTrimGeo = new THREE.CylinderGeometry(
    0.182,
    0.187,
    0.018,
    44,
    2,
    false,
    0.22,
    Math.PI * 2 - 0.44
  );
  hemTrimGeo.scale(1.15, 1.0, 0.90);
  const hemTrimMesh = new THREE.Mesh(hemTrimGeo, hoodieTrimMaterial);
  hemTrimMesh.position.set(0, 0.738, 0.002);
  spineTunicGroup.add(hemTrimMesh);

  skirtClothTargets.push({
    mesh: hemTrimMesh,
    basePositions: new Float32Array(hemTrimGeo.attributes.position.array),
    minY: -0.009,
    maxY: 0.009,
  });

  // Lighter Slate-Blue Trim Edges along the Front Center Inverted-V Split
  for (const side of [-1, 1]) {
    const splitEdgeGeo = new THREE.BoxGeometry(0.014, 0.218, 0.012, 2, 8, 2);
    const splitEdge = new THREE.Mesh(splitEdgeGeo, hoodieTrimMaterial);
    splitEdge.position.set(side * 0.036, 0.838, 0.138);
    splitEdge.rotation.set(-0.21, 0, -side * 0.11);
    spineTunicGroup.add(splitEdge);
  }

  // 2A. Primary Horizontal Saddle-Brown Waist Belt (wrapped snugly at y = 0.942m)
  const mainBeltGeo = buildConformalWaistBeltGeometry(0.138, 0.126, 0.038, 0.0042, 64, 0.0);
  mainBeltGeo.scale(1.14, 1.0, 0.91);
  const mainBeltMesh = new THREE.Mesh(mainBeltGeo, brownLeatherMaterial);
  mainBeltMesh.position.set(0, 0.942, 0.002);
  mainBeltMesh.castShadow = true;
  mainBeltMesh.receiveShadow = true;
  spineTunicGroup.add(mainBeltMesh);

  // Silver Center Belt Buckle Frame (w: 0.048m, h: 0.042m, d: 0.010m)
  const mainBuckleFrameGeo = buildSculptedBuckleGeometry(0.048, 0.042, 0.010, 0.0072);
  const mainBuckleFrame = new THREE.Mesh(mainBuckleFrameGeo, silverMetalMaterial);
  mainBuckleFrame.position.set(0, 0.942, 0.134);
  mainBuckleFrame.castShadow = true;
  spineTunicGroup.add(mainBuckleFrame);

  // Central Buckle Pin Pivot Bar
  const bucklePinGeo = new THREE.CylinderGeometry(0.0022, 0.0022, 0.038, 12);
  bucklePinGeo.rotateZ(Math.PI / 2);
  const bucklePin = new THREE.Mesh(bucklePinGeo, silverMetalMaterial);
  bucklePin.position.set(0, 0.942, 0.134);
  spineTunicGroup.add(bucklePin);

  // Buckle Tongue / Prong (resting horizontally across the lower frame)
  const buckleProngGeo = new THREE.CylinderGeometry(0.0018, 0.0014, 0.022, 10);
  buckleProngGeo.rotateX(Math.PI / 2);
  const buckleProng = new THREE.Mesh(buckleProngGeo, silverMetalMaterial);
  buckleProng.position.set(0.003, 0.942, 0.137);
  buckleProng.rotation.y = 0.12;
  spineTunicGroup.add(buckleProng);

  // Leather Belt Keeper Loop (holding the strap beside the buckle)
  const keeperLoopGeo = buildSculptedBuckleGeometry(0.014, 0.044, 0.014, 0.0038);
  const keeperLoop = new THREE.Mesh(keeperLoopGeo, brownLeatherMaterial);
  keeperLoop.position.set(0.032, 0.942, 0.132);
  keeperLoop.castShadow = true;
  spineTunicGroup.add(keeperLoop);

  // Draped Hanging Leather Tongue Strap (loops down across front right skirt)
  const tongueGeo = buildDrapedBeltTongueGeometry(0.030, 0.0040);
  const tongueMesh = new THREE.Mesh(tongueGeo, brownLeatherMaterial);
  tongueMesh.castShadow = true;
  tongueMesh.receiveShadow = true;
  spineTunicGroup.add(tongueMesh);

  // Punched Brass Eyelets along the hanging tongue strap
  for (const tHole of [0.45, 0.62, 0.78, 0.90]) {
    const eyeletGeo = new THREE.TorusGeometry(0.0032, 0.0012, 8, 14);
    const eyeletMesh = new THREE.Mesh(eyeletGeo, brassMetalMaterial);
    const ty = 0.942 - tHole * 0.125;
    const tx = 0.034 + tHole * 0.032;
    const tz = 0.136 + tHole * 0.018;
    eyeletMesh.position.set(tx, ty, tz);
    eyeletMesh.rotation.set(-0.2, 0.1, 0);
    spineTunicGroup.add(eyeletMesh);
  }

  // 2B. Secondary Overlapping Diagonal Utility Belt (#6e4930)
  // Extruded ribbon that physically overlaps ON TOP of the horizontal waist belt (radial clearance +0.0035m)
  const diagBeltGeo = buildSculptedOverlappingDiagonalBeltGeometry(0.027, 0.0042, 64, 6);
  const diagBeltMesh = new THREE.Mesh(diagBeltGeo, lightBrownLeatherMaterial);
  diagBeltMesh.castShadow = true;
  diagBeltMesh.receiveShadow = true;
  spineTunicGroup.add(diagBeltMesh);

  // Secondary Silver Adjustment Buckle on the diagonal strap (front right, x = -0.044m)
  const diagBuckleFrameGeo = buildSculptedBuckleGeometry(0.036, 0.032, 0.009, 0.0055);
  const diagBuckle = new THREE.Mesh(diagBuckleFrameGeo, silverMetalMaterial);
  diagBuckle.position.set(-0.044, 0.908, 0.144);
  diagBuckle.rotation.set(0.12, -0.25, -0.16);
  diagBuckle.castShadow = true;
  spineTunicGroup.add(diagBuckle);

  const diagBuckleProng = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0015, 0.0012, 0.016, 8),
    silverMetalMaterial
  );
  diagBuckleProng.position.set(-0.042, 0.908, 0.147);
  diagBuckleProng.rotation.set(Math.PI / 2 + 0.12, -0.25, -0.16);
  spineTunicGroup.add(diagBuckleProng);

  // Brass Reinforcement Rivets at Overlapping Belt Junctions
  const rivetGeo = new THREE.SphereGeometry(0.0035, 10, 8);
  rivetGeo.scale(1.0, 1.0, 0.5);

  // Right Hip Overlap Rivets (connecting horizontal & diagonal belts right above pouch)
  for (const dy of [-0.010, 0.010]) {
    const rivetR = new THREE.Mesh(rivetGeo, brassMetalMaterial);
    rivetR.position.set(-0.156, 0.946 + dy, 0.018);
    rivetR.rotation.y = -Math.PI / 2;
    spineTunicGroup.add(rivetR);
  }

  // Back Lumbar Overlap Rivet
  const rivetBack = new THREE.Mesh(rivetGeo, brassMetalMaterial);
  rivetBack.position.set(0.0, 0.900, -0.130);
  rivetBack.rotation.y = Math.PI;
  spineTunicGroup.add(rivetBack);

  // 2C. Right-Hip Sculpted Beveled Brown Leather Belt Pouch (x = -0.158m, viewer's LEFT)
  const pouchDynamicGroup = new THREE.Group();
  pouchDynamicGroup.position.set(-0.158, 0.885, 0.038);
  pouchDynamicGroup.rotation.set(0.06, -0.30, 0.10);

  // Dual Vertical Leather Hanging Loops holding pouch to both belts
  for (const dz of [-0.018, 0.018]) {
    const loopGeo = new THREE.BoxGeometry(0.006, 0.052, 0.014);
    const loopMesh = new THREE.Mesh(loopGeo, brownLeatherMaterial);
    loopMesh.position.set(0.012, 0.046, dz);
    loopMesh.castShadow = true;
    pouchDynamicGroup.add(loopMesh);

    const loopRivet = new THREE.Mesh(rivetGeo, brassMetalMaterial);
    loopRivet.position.set(0.016, 0.052, dz);
    loopRivet.rotation.y = Math.PI / 2;
    pouchDynamicGroup.add(loopRivet);
  }

  // Rounded leather pouch body with gusset
  const pouchShape = new THREE.Shape();
  const pw = 0.034;
  const ph = 0.042;
  const pr = 0.009;
  pouchShape.moveTo(-pw + pr, -ph);
  pouchShape.lineTo(pw - pr, -ph);
  pouchShape.quadraticCurveTo(pw, -ph, pw, -ph + pr);
  pouchShape.lineTo(pw, ph - pr);
  pouchShape.quadraticCurveTo(pw, ph, pw - pr, ph);
  pouchShape.lineTo(-pw + pr, ph);
  pouchShape.quadraticCurveTo(-pw, ph, -pw, ph - pr);
  pouchShape.lineTo(-pw, -ph + pr);
  pouchShape.quadraticCurveTo(-pw, -ph, -pw + pr, -ph);

  const pouchBodyGeo = new THREE.ExtrudeGeometry(pouchShape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 4,
  });
  pouchBodyGeo.center();
  pouchBodyGeo.rotateY(Math.PI / 2);
  computeSmoothWeldedNormals(pouchBodyGeo);
  const pouchBody = new THREE.Mesh(pouchBodyGeo, lightBrownLeatherMaterial);
  pouchBody.castShadow = true;
  pouchBody.receiveShadow = true;
  pouchDynamicGroup.add(pouchBody);

  // Curved Leather Top Flap
  const pouchFlapGeo = new THREE.BoxGeometry(0.050, 0.042, 0.076, 4, 6, 8);
  const pfPos = pouchFlapGeo.attributes.position;
  for (let i = 0; i < pfPos.count; i++) {
    const fz = pfPos.getZ(i);
    const fy = pfPos.getY(i);
    if (fy < 0) {
      pfPos.setY(i, fy - (0.038 * 0.038 - fz * fz) * 2.0);
    }
  }
  computeSmoothWeldedNormals(pouchFlapGeo);
  const pouchFlap = new THREE.Mesh(pouchFlapGeo, brownLeatherMaterial);
  pouchFlap.position.set(-0.004, 0.024, 0);
  pouchFlap.castShadow = true;
  pouchDynamicGroup.add(pouchFlap);

  // High-Polish Brass Snap Button Fastener
  const pouchButtonGeo = new THREE.CylinderGeometry(0.0072, 0.0072, 0.012, 16);
  pouchButtonGeo.rotateZ(Math.PI / 2);
  const pouchButton = new THREE.Mesh(pouchButtonGeo, brassMetalMaterial);
  pouchButton.position.set(-0.026, 0.008, 0);
  pouchDynamicGroup.add(pouchButton);

  spineTunicGroup.add(pouchDynamicGroup);

  // 2D. Left-Hip Hanging Antique Brass Pocket Compass with Pendulum Pivot at Belt (x = +0.144m, viewer's RIGHT)
  const compassPendulumGroup = new THREE.Group();
  compassPendulumGroup.position.set(0.144, 0.880, 0.116);
  compassPendulumGroup.rotation.set(-0.06, 0.22, -0.08);

  // Hanging Leather Tab with Brass Grommet
  const tabGeo = new THREE.BoxGeometry(0.014, 0.022, 0.005);
  const tabMesh = new THREE.Mesh(tabGeo, brownLeatherMaterial);
  tabMesh.position.set(0, -0.004, 0);
  compassPendulumGroup.add(tabMesh);

  const tabGrommet = new THREE.Mesh(new THREE.TorusGeometry(0.004, 0.0014, 8, 14), brassMetalMaterial);
  tabGrommet.position.set(0, -0.010, 0);
  compassPendulumGroup.add(tabGrommet);

  // Interlocking Split Brass Rings & Chain Links
  const ringGeo = new THREE.TorusGeometry(0.0085, 0.0022, 8, 18);
  const ringMesh = new THREE.Mesh(ringGeo, brassMetalMaterial);
  ringMesh.position.set(0, -0.018, 0);
  compassPendulumGroup.add(ringMesh);

  const linkGeo = new THREE.TorusGeometry(0.006, 0.0016, 6, 14);
  const linkMesh1 = new THREE.Mesh(linkGeo, brassMetalMaterial);
  linkMesh1.position.set(0, -0.026, 0);
  linkMesh1.rotation.y = Math.PI / 2;
  compassPendulumGroup.add(linkMesh1);

  // Top Knurled Winding Crown & Watch Bow Loop
  const crownGeo = new THREE.CylinderGeometry(0.0042, 0.0042, 0.006, 14);
  const crownMesh = new THREE.Mesh(crownGeo, brassMetalMaterial);
  crownMesh.position.set(0, -0.034, 0);
  compassPendulumGroup.add(crownMesh);

  const bowGeo = new THREE.TorusGeometry(0.008, 0.0018, 8, 16);
  const bowMesh = new THREE.Mesh(bowGeo, brassMetalMaterial);
  bowMesh.position.set(0, -0.033, 0);
  compassPendulumGroup.add(bowMesh);

  // Round Antique Brass Watch Casing
  const compassCaseGeo = new THREE.CylinderGeometry(0.029, 0.029, 0.014, 32);
  compassCaseGeo.rotateX(Math.PI / 2);
  computeSmoothWeldedNormals(compassCaseGeo);
  const compassCase = new THREE.Mesh(compassCaseGeo, brassMetalMaterial);
  compassCase.position.set(0, -0.054, 0);
  compassCase.castShadow = true;
  compassPendulumGroup.add(compassCase);

  // Beveled Brass Rim around Face
  const compassRimGeo = new THREE.TorusGeometry(0.027, 0.0032, 10, 32);
  const compassRim = new THREE.Mesh(compassRimGeo, brassMetalMaterial);
  compassRim.position.set(0, -0.054, 0.007);
  compassPendulumGroup.add(compassRim);

  // 8-Point Compass Rose Dial Face
  const compassFaceGeo = new THREE.CircleGeometry(0.025, 32);
  const compassFaceMat = new THREE.MeshBasicMaterial({ map: pocketDialTex });
  const compassFace = new THREE.Mesh(compassFaceGeo, compassFaceMat);
  compassFace.position.set(0, -0.054, 0.0076);
  compassPendulumGroup.add(compassFace);

  // Domed Mineral Crystal Glass Lens with Subtle Specular Sheen
  const lensGeo = new THREE.SphereGeometry(0.026, 24, 16, 0, Math.PI * 2, 0, 0.45);
  lensGeo.rotateX(Math.PI / 2);
  const lensMat = new THREE.MeshPhysicalMaterial({
    roughness: 0.05,
    transmission: 0.92,
    transparent: true,
    opacity: 0.65,
    ior: 1.52,
    reflectivity: 0.5,
  });
  const lensMesh = new THREE.Mesh(lensGeo, lensMat);
  lensMesh.position.set(0, -0.054, 0.008);
  compassPendulumGroup.add(lensMesh);

  spineTunicGroup.add(compassPendulumGroup);

  if (rig.bones.spine) {
    rig.bones.spine.attach(spineTunicGroup);
  }
  hoodieGroups.push(spineTunicGroup);

  // --- 2C. Arms & Hands: Seamless Short Slate-Blue Sleeve + Grey 3/4 Forearm Sleeve + Fingerless Leather Gloves ---
  const buildElaraArmAndGlove = (
    upperBone: THREE.Object3D | undefined,
    lowerBone: THREE.Object3D | undefined,
    handBone: THREE.Object3D | undefined,
    sideLabel: string
  ) => {
    if (!upperBone || !lowerBone || !handBone) return;

    const pShoulder = new THREE.Vector3();
    const pElbow = new THREE.Vector3();
    const pWrist = new THREE.Vector3();
    upperBone.getWorldPosition(pShoulder);
    lowerBone.getWorldPosition(pElbow);
    handBone.getWorldPosition(pWrist);

    // 1. Short Slate-Blue Tunic Sleeve & Lighter Slate Trim Band on Upper Arm
    const upperGroup = new THREE.Group();
    upperGroup.name = `Elara_ShortSleeve_${sideLabel}`;
    rig.root.add(upperGroup);
    upperGroup.updateMatrixWorld(true);

    const upperVec = pElbow.clone().sub(pShoulder);
    const upperLen = upperVec.length();
    const upperDir = upperVec.clone().normalize();
    const shortSleeveStart = pShoulder.clone().lerp(pElbow, -0.08);
    const shortSleeveEnd = pShoulder.clone().lerp(pElbow, 0.80);
    const shortSleeveMid = shortSleeveStart.clone().lerp(shortSleeveEnd, 0.5);

    // Slightly flared short sleeve cylinder with soft fabric folds
    const shortSleeveGeo = new THREE.CylinderGeometry(0.052, 0.047, upperLen * 0.88, 28, 6);
    const ssPos = shortSleeveGeo.attributes.position;
    for (let i = 0; i < ssPos.count; i++) {
      const sx = ssPos.getX(i);
      const sz = ssPos.getZ(i);
      const theta = Math.atan2(sx, sz);
      const wave = 1.0 + Math.sin(theta * 4.0) * 0.03;
      ssPos.setX(i, sx * wave);
      ssPos.setZ(i, sz * wave);
    }
    shortSleeveGeo.computeVertexNormals();

    const shortSleeveMesh = new THREE.Mesh(shortSleeveGeo, hoodieMainMaterial);
    shortSleeveMesh.position.copy(shortSleeveMid);
    shortSleeveMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), upperDir);
    shortSleeveMesh.castShadow = true;
    upperGroup.add(shortSleeveMesh);

    // Lighter Slate-Blue Cuff Trim Ring + Inner Dark Sleeve Recess
    const sleeveTrimGeo = new THREE.CylinderGeometry(0.053, 0.052, 0.020, 28);
    const sleeveTrimMesh = new THREE.Mesh(sleeveTrimGeo, hoodieTrimMaterial);
    sleeveTrimMesh.position.copy(shortSleeveEnd);
    sleeveTrimMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), upperDir);
    upperGroup.add(sleeveTrimMesh);

    const sleeveRecessGeo = new THREE.CylinderGeometry(0.038, 0.051, 0.012, 24);
    const sleeveRecess = new THREE.Mesh(sleeveRecessGeo, darkCuffRecessMaterial);
    sleeveRecess.position.copy(shortSleeveEnd);
    sleeveRecess.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), upperDir);
    upperGroup.add(sleeveRecess);

    // Grey Inner Sleeve Continuation inside the upper arm so the grey 3/4 sleeve emerges from inside the blue sleeve!
    const innerGreyStart = pShoulder.clone().lerp(pElbow, 0.45);
    const innerGreyMid = innerGreyStart.clone().lerp(pElbow, 0.5);
    const innerGreyGeo = new THREE.CylinderGeometry(0.038, 0.039, upperLen * 0.55, 22);
    const innerGreyMesh = new THREE.Mesh(innerGreyGeo, greyUndershirtMaterial);
    innerGreyMesh.position.copy(innerGreyMid);
    innerGreyMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), upperDir);
    upperGroup.add(innerGreyMesh);

    // Seamless Grey Elbow Joint Sphere
    const elbowCapGeo = new THREE.SphereGeometry(0.0385, 20, 16);
    const elbowCapMesh = new THREE.Mesh(elbowCapGeo, greyUndershirtMaterial);
    elbowCapMesh.position.copy(pElbow);
    upperGroup.add(elbowCapMesh);

    upperBone.attach(upperGroup);
    hoodieGroups.push(upperGroup);

    // 2. Grey 3/4 Forearm Undersleeve (t = 0.0 to 0.50) + Flared Brown Leather Glove Gauntlet (t = 0.68 to 1.04)
    const lowerGroup = new THREE.Group();
    lowerGroup.name = `Elara_ForearmAndGauntlet_${sideLabel}`;
    rig.root.add(lowerGroup);
    lowerGroup.updateMatrixWorld(true);

    const lowerVec = pWrist.clone().sub(pElbow);
    const lowerLen = lowerVec.length();
    const lowerDir = lowerVec.clone().normalize();

    const greyEnd = pElbow.clone().lerp(pWrist, 0.50);
    const greyMid = pElbow.clone().lerp(greyEnd, 0.5);
    const greySleeveGeo = new THREE.CylinderGeometry(0.034, 0.0385, lowerLen * 0.50, 24, 4);
    const greySleeveMesh = new THREE.Mesh(greySleeveGeo, greyUndershirtMaterial);
    greySleeveMesh.position.copy(greyMid);
    greySleeveMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lowerDir);
    greySleeveMesh.castShadow = true;
    lowerGroup.add(greySleeveMesh);

    // Rolled Grey Forearm Cuff Ring at t = 0.49
    const greyCuffGeo = new THREE.TorusGeometry(0.0345, 0.0065, 12, 24);
    greyCuffGeo.rotateX(Math.PI / 2);
    const greyCuffMesh = new THREE.Mesh(greyCuffGeo, greyUndershirtMaterial);
    greyCuffMesh.position.copy(greyEnd);
    greyCuffMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lowerDir);
    lowerGroup.add(greyCuffMesh);

    // Brown Leather Fingerless Glove Gauntlet Cuff (t = 0.68 to 1.04 of forearm)
    const gauntletStart = pElbow.clone().lerp(pWrist, 0.68);
    const gauntletEnd = pElbow.clone().lerp(pWrist, 1.04);
    const gauntletMid = gauntletStart.clone().lerp(gauntletEnd, 0.5);
    const gauntletGeo = new THREE.CylinderGeometry(0.031, 0.041, lowerLen * 0.36, 24);
    const gauntletMesh = new THREE.Mesh(gauntletGeo, brownLeatherMaterial);
    gauntletMesh.position.copy(gauntletMid);
    gauntletMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lowerDir);
    gauntletMesh.castShadow = true;
    lowerGroup.add(gauntletMesh);

    // Flared Leather Gauntlet Cuff Rim + Inner Recess at t = 0.68
    const gauntletRimGeo = new THREE.TorusGeometry(0.040, 0.006, 12, 24);
    gauntletRimGeo.rotateX(Math.PI / 2);
    const gauntletRim = new THREE.Mesh(gauntletRimGeo, lightBrownLeatherMaterial);
    gauntletRim.position.copy(gauntletStart);
    gauntletRim.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lowerDir);
    lowerGroup.add(gauntletRim);

    const wristStrapGeo = new THREE.TorusGeometry(0.032, 0.004, 10, 22);
    wristStrapGeo.rotateX(Math.PI / 2);
    const wristStrap = new THREE.Mesh(wristStrapGeo, lightBrownLeatherMaterial);
    wristStrap.position.copy(pElbow.clone().lerp(pWrist, 0.96));
    wristStrap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lowerDir);
    lowerGroup.add(wristStrap);

    lowerBone.attach(lowerGroup);
    hoodieGroups.push(lowerGroup);

    // 3. Fingerless Brown Leather Hand Cover (Parented to handBone)
    const handGroup = new THREE.Group();
    handGroup.name = `Elara_FingerlessGlove_${sideLabel}`;
    rig.root.add(handGroup);
    handGroup.updateMatrixWorld(true);

    const palmPos = pWrist.clone().add(lowerDir.clone().multiplyScalar(0.038));
    const palmGeo = new THREE.CylinderGeometry(0.031, 0.031, 0.068, 20);
    palmGeo.scale(0.68, 1.0, 1.15);
    const palmMesh = new THREE.Mesh(palmGeo, brownLeatherMaterial);
    palmMesh.position.copy(palmPos);
    palmMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lowerDir);
    palmMesh.castShadow = true;
    handGroup.add(palmMesh);

    handBone.attach(handGroup);
    hoodieGroups.push(handGroup);
  };

  buildElaraArmAndGlove(rig.bones.leftUpperArm, rig.bones.leftLowerArm, rig.bones.leftHand, 'L');
  buildElaraArmAndGlove(rig.bones.rightUpperArm, rig.bones.rightLowerArm, rig.bones.rightHand, 'R');

  // --- 2D. Legs & Feet: Anatomically Centered Olive Cargo Pants + Sculpted Leather Adventurer Boots ---
  const buildElaraLegAndBoot = (
    upperLeg: THREE.Object3D | undefined,
    lowerLeg: THREE.Object3D | undefined,
    footBone: THREE.Object3D | undefined,
    sideSign: number,
    sideLabel: string
  ) => {
    if (!upperLeg || !lowerLeg || !footBone) return;

    const pHip = new THREE.Vector3();
    const pKnee = new THREE.Vector3();
    const pAnkle = new THREE.Vector3();
    upperLeg.getWorldPosition(pHip);
    lowerLeg.getWorldPosition(pKnee);
    footBone.getWorldPosition(pAnkle);

    // 1. Upper Thigh Cargo Trouser + Contoured Side Thigh Cargo Pocket (Parented to upperLeg)
    const thighGroup = new THREE.Group();
    thighGroup.name = `Elara_CargoThigh_${sideLabel}`;
    rig.root.add(thighGroup);
    thighGroup.updateMatrixWorld(true);

    const thighVec = pKnee.clone().sub(pHip);
    const thighLen = thighVec.length();
    const thighDir = thighVec.clone().normalize();
    const thighStart = pHip.clone().lerp(pKnee, -0.08);
    const thighEnd = pHip.clone().lerp(pKnee, 1.02);
    const thighMid = thighStart.clone().lerp(thighEnd, 0.5);

    // Anatomically contoured baggy thigh trouser with fabric drape folds
    const thighGeo = new THREE.CylinderGeometry(0.068, 0.082, thighLen * 1.10, 28, 8);
    const thPos = thighGeo.attributes.position;
    for (let i = 0; i < thPos.count; i++) {
      let tx = thPos.getX(i);
      const ty = thPos.getY(i);
      let tz = thPos.getZ(i);
      const t = (ty + (thighLen * 1.10) / 2) / (thighLen * 1.10);
      const theta = Math.atan2(tx, tz);
      const drape = 1.0 + Math.sin(t * Math.PI) * 0.06 + Math.sin(theta * 5.0 + t * 2.0) * 0.025;
      tx *= drape;
      tz *= drape;
      thPos.setXYZ(i, tx, ty, tz);
    }
    thighGeo.computeVertexNormals();

    const thighMesh = new THREE.Mesh(thighGeo, cargoPantsMaterial);
    thighMesh.position.copy(thighMid);
    thighMesh.position.x = sideSign * 0.081;
    thighMesh.position.z = -0.004;
    thighMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), thighDir);
    thighMesh.castShadow = true;
    thighMesh.receiveShadow = true;
    thighGroup.add(thighMesh);

    // Seamless Knee Joint Sphere centered on the anatomical knee (x = ±0.081, z = -0.018)
    const kneeSphere = new THREE.Mesh(new THREE.SphereGeometry(0.068, 22, 16), cargoPantsMaterial);
    kneeSphere.position.set(sideSign * 0.081, pKnee.y, -0.018);
    thighGroup.add(kneeSphere);

    // Contoured Side Thigh Cargo Pocket with Pleat, Flap & Brass Button (matching OUTFIT DETAILS inset!)
    const cargoPocketGroup = new THREE.Group();
    const pocketPos = pHip.clone().lerp(pKnee, 0.55);
    pocketPos.x = sideSign * 0.142;
    pocketPos.z = -0.004;
    cargoPocketGroup.position.copy(pocketPos);

    const cBodyGeo = new THREE.BoxGeometry(0.032, 0.108, 0.078, 4, 6, 6);
    const cBody = new THREE.Mesh(cBodyGeo, cargoPantsMaterial);
    cBody.castShadow = true;
    cargoPocketGroup.add(cBody);

    // Center vertical box pleat on cargo pocket
    const pleatStripGeo = new THREE.BoxGeometry(0.035, 0.095, 0.016);
    const pleatStrip = new THREE.Mesh(pleatStripGeo, cargoCuffMaterial);
    cargoPocketGroup.add(pleatStrip);

    const cFlapGeo = new THREE.BoxGeometry(0.036, 0.034, 0.082, 4, 2, 6);
    const cFlap = new THREE.Mesh(cFlapGeo, cargoCuffMaterial);
    cFlap.position.set(sideSign * 0.002, 0.039, 0);
    cargoPocketGroup.add(cFlap);

    const cBtnGeo = new THREE.CylinderGeometry(0.0055, 0.0055, 0.009, 14);
    cBtnGeo.rotateZ(Math.PI / 2);
    const cBtn = new THREE.Mesh(cBtnGeo, brassMetalMaterial);
    cBtn.position.set(sideSign * 0.018, 0.027, 0);
    cargoPocketGroup.add(cBtn);

    thighGroup.add(cargoPocketGroup);

    upperLeg.attach(thighGroup);
    hoodieGroups.push(thighGroup);

    // 2. Lower Leg Bloused Cargo Pant + Gathered Cuff + Mid-Calf Leather Boot Shaft (Parented to lowerLeg)
    const shinGroup = new THREE.Group();
    shinGroup.name = `Elara_CargoShinAndBootShaft_${sideLabel}`;
    rig.root.add(shinGroup);
    shinGroup.updateMatrixWorld(true);

    const shinVec = pAnkle.clone().sub(pKnee);
    const shinLen = shinVec.length();
    const shinDir = shinVec.clone().normalize();

    // Baggy Bloused Lower Cargo Pant (from knee y=0.515m down to y=0.252m, centered on the real calf z=-0.036m!)
    const pantEnd = pKnee.clone().lerp(pAnkle, 0.64);
    const pantMid = pKnee.clone().lerp(pantEnd, 0.5);
    const pantHeight = shinLen * 0.65;
    const shinPantGeo = new THREE.CylinderGeometry(0.052, 0.068, pantHeight, 28, 12);
    const spPos = shinPantGeo.attributes.position;
    for (let i = 0; i < spPos.count; i++) {
      let sx = spPos.getX(i);
      const sy = spPos.getY(i);
      let sz = spPos.getZ(i);
      // t = 0 at bottom cuff, t = 1 at knee
      const t = (sy + pantHeight / 2) / pantHeight;
      const theta = Math.atan2(sx, sz);

      // Authentic baggy bloused gather just above the elastic ankle cuff (t ~ 0.15..0.45)
      const blouseBell =
        1.0 +
        Math.sin(t * Math.PI) * 0.18 +
        Math.exp(-Math.pow((t - 0.24) / 0.18, 2)) * 0.16;
      const foldCrease = Math.sin(theta * 6.0 + t * 4.0) * 0.0035 * (1 - t * 0.5);

      // Shift the cross-section slightly backward in the middle to wrap the calf muscle curve cleanly
      const calfCurveZ = -Math.sin(t * Math.PI) * 0.014;

      sx = sx * blouseBell + Math.sin(theta) * foldCrease;
      sz = sz * blouseBell + Math.cos(theta) * foldCrease + calfCurveZ;
      spPos.setXYZ(i, sx, sy, sz);
    }
    shinPantGeo.computeVertexNormals();

    const shinPantMesh = new THREE.Mesh(shinPantGeo, cargoPantsMaterial);
    shinPantMesh.position.set(sideSign * 0.081, pantMid.y, -0.028);
    shinPantMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shinDir);
    shinPantMesh.castShadow = true;
    shinPantMesh.receiveShadow = true;
    shinGroup.add(shinPantMesh);

    // Gathered Elastic Cargo Pant Cuff at t = 0.65 (y ~ 0.248m, centered on the lower shin z = -0.038m!)
    const pantCuffPos = pKnee.clone().lerp(pAnkle, 0.65);
    pantCuffPos.x = sideSign * 0.080;
    pantCuffPos.z = -0.038;

    const pantCuffGeo = new THREE.CylinderGeometry(0.043, 0.048, shinLen * 0.065, 26);
    const pantCuffMesh = new THREE.Mesh(pantCuffGeo, cargoCuffMaterial);
    pantCuffMesh.position.copy(pantCuffPos);
    pantCuffMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shinDir);
    shinGroup.add(pantCuffMesh);

    // Dark Inner Cuff Opening Recess so the bare lower shin emerges cleanly from inside the cargo pant cuff
    const pantRecessGeo = new THREE.CylinderGeometry(0.032, 0.042, 0.010, 24);
    const pantRecess = new THREE.Mesh(pantRecessGeo, darkCuffRecessMaterial);
    pantRecess.position.copy(pantCuffPos).add(new THREE.Vector3(0, -0.010, 0));
    pantRecess.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shinDir);
    shinGroup.add(pantRecess);

    // Note: y = 0.188m to 0.245m is intentionally left open so Elara's bare lower shin/ankle skin shows cleanly!

    // Contoured Mid-Calf Brown Leather Boot Shaft (y = 0.060m to 0.184m, overlapping seamlessly into the boot vamp!)
    const bootShaftStart = pKnee.clone().lerp(pAnkle, 0.76);
    const bootShaftEnd = pKnee.clone().lerp(pAnkle, 1.08);
    const bootShaftMid = bootShaftStart.clone().lerp(bootShaftEnd, 0.5);
    bootShaftMid.x = sideSign * 0.079;
    bootShaftMid.z = -0.032;

    const shaftHeight = shinLen * 0.32;
    const bootShaftGeo = new THREE.CylinderGeometry(0.047, 0.039, shaftHeight, 26, 6);
    const bsPos = bootShaftGeo.attributes.position;
    for (let i = 0; i < bsPos.count; i++) {
      const bx = bsPos.getX(i);
      const by = bsPos.getY(i);
      const bz = bsPos.getZ(i);
      const t = (by + shaftHeight / 2) / shaftHeight;
      // Subtle ankle pinch at bottom (t=0) and natural calf flare at top (t=1)
      const flare = 0.95 + 0.12 * Math.pow(t, 1.2);
      bsPos.setXYZ(i, bx * flare, by, bz * (flare * 1.06));
    }
    bootShaftGeo.computeVertexNormals();

    const bootShaftMesh = new THREE.Mesh(bootShaftGeo, brownLeatherMaterial);
    bootShaftMesh.position.copy(bootShaftMid);
    bootShaftMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shinDir);
    bootShaftMesh.castShadow = true;
    shinGroup.add(bootShaftMesh);

    // Sculpted Folded-Over Leather Boot Top Collar Cuff + Dark Inner Boot Opening Recess at y = 0.186m
    const bootTopPos = new THREE.Vector3(sideSign * 0.079, bootShaftStart.y, -0.036);
    const bootTopCollarGeo = new THREE.CylinderGeometry(0.051, 0.048, 0.028, 26);
    bootTopCollarGeo.scale(1.0, 1.0, 1.06);
    const bootTopCollar = new THREE.Mesh(bootTopCollarGeo, lightBrownLeatherMaterial);
    bootTopCollar.position.copy(bootTopPos).add(new THREE.Vector3(0, -0.008, 0));
    bootTopCollar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shinDir);
    shinGroup.add(bootTopCollar);

    const bootTopRimGeo = new THREE.TorusGeometry(0.049, 0.0065, 12, 26);
    bootTopRimGeo.rotateX(Math.PI / 2);
    bootTopRimGeo.scale(1.0, 1.06, 1.0);
    const bootTopRim = new THREE.Mesh(bootTopRimGeo, lightBrownLeatherMaterial);
    bootTopRim.position.copy(bootTopPos);
    bootTopRim.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shinDir);
    shinGroup.add(bootTopRim);

    const bootOpeningRecessGeo = new THREE.CircleGeometry(0.046, 24);
    bootOpeningRecessGeo.rotateX(-Math.PI / 2);
    const bootOpeningRecess = new THREE.Mesh(bootOpeningRecessGeo, darkCuffRecessMaterial);
    bootOpeningRecess.position.copy(bootTopPos).add(new THREE.Vector3(0, 0.002, 0));
    shinGroup.add(bootOpeningRecess);

    lowerLeg.attach(shinGroup);
    hoodieGroups.push(shinGroup);

    // 3. Sculpted Brown Leather Boot Foot & Contoured Figure-8 Lugged Tread Sole (Parented to footBone)
    const footGroup = new THREE.Group();
    footGroup.name = `Elara_BootFoot_${sideLabel}`;
    rig.root.add(footGroup);
    footGroup.updateMatrixWorld(true);

    const sculptedBoot = buildSculptedAdventurerBoot(
      sideSign,
      brownLeatherMaterial,
      lightBrownLeatherMaterial,
      darkBootSoleMaterial,
      brassMetalMaterial
    );
    sculptedBoot.position.set(sideSign * 0.078, 0.0, 0.0);
    footGroup.add(sculptedBoot);

    footBone.attach(footGroup);
    hoodieGroups.push(footGroup);
  };

  buildElaraLegAndBoot(rig.bones.leftUpperLeg, rig.bones.leftLowerLeg, rig.bones.leftFoot, 1, 'L');
  buildElaraLegAndBoot(rig.bones.rightUpperLeg, rig.bones.rightLowerLeg, rig.bones.rightFoot, -1, 'R');

  return {
    capGroup,
    hoodieGroups,
    elaraHairAddons,
    orangeLockGroup,
    drapedHoodDynamicGroup,
    compassPendulumGroup,
    pouchDynamicGroup,
    skirtClothTargets,
    confusedQuestionMark,
    hoodieMainMaterial,
    hoodieTrimMaterial,
    hoodieRibMaterial,
    hoodieInnerMaterial,
    capMainMaterial,
    capBrimUnderMaterial,
    accentMaterial,
  };
}

/**
 * Updates visibility and colors of Elara's Adventurer Outfit, Optional Cap,
 * and 2.5D Anime Cel-PBR Shader based on CharacterAppearance.
 */
export function updateHoodieCapAndAnimeMaterials(
  rig: LoadedCharacterRig,
  attachment: HoodieAndCapAttachment | undefined,
  app: CharacterAppearance
) {
  const hoodieCol = new THREE.Color(app.hoodieColor || '#2b4562');
  const darkTunicCol = hoodieCol.clone().multiplyScalar(0.75);
  const trimCol = hoodieCol.clone().lerp(new THREE.Color('#8ab4d8'), 0.28);
  const capCol = new THREE.Color(app.capColor || '#243b54');

  if (attachment) {
    attachment.capGroup.visible = app.wearCap;
    attachment.orangeLockGroup.position.set(
      0.008,
      app.wearCap ? 1.552 : 1.576,
      app.wearCap ? 0.060 : 0.056
    );
    for (const grp of attachment.hoodieGroups) {
      grp.visible = app.wearHoodie;
    }

    // Match hoodieMainMaterial to the exact same color as Tops_01_CLOTH so torso, sleeves, hood, and skirt are 100% seamless!
    attachment.hoodieMainMaterial.color.copy(darkTunicCol);
    attachment.hoodieMainMaterial.roughness = app.outfitRoughness;
    attachment.hoodieMainMaterial.metalness = app.outfitMetallic * 0.2;

    attachment.hoodieTrimMaterial.color.copy(trimCol);
    attachment.capMainMaterial.color.copy(capCol);
  }

  rig.root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const geo = obj.geometry;
    if (
      obj.name === 'Hair' &&
      geo?.userData?.sculptedBobPositions &&
      geo?.userData?.capTuckedBobPositions &&
      geo.userData.lastWearCapState !== app.wearCap
    ) {
      geo.userData.lastWearCapState = app.wearCap;
      const pos = geo.attributes.position;
      const targetBuf = app.wearCap
        ? (geo.userData.capTuckedBobPositions as Float32Array)
        : (geo.userData.sculptedBobPositions as Float32Array);
      (pos.array as Float32Array).set(targetBuf);
      pos.needsUpdate = true;
      computeSmoothWeldedNormals(geo);
    }

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
      const mName = mat.name || '';

      // 1. Retexture Tops_01_CLOTH to match Elara's Dark Slate-Blue Tunic seamlessly
      if (/Tops_01_CLOTH/i.test(mName)) {
        if (app.wearHoodie) {
          if (!mat.userData.origMapSaved) {
            mat.userData.origMapSaved = true;
            mat.userData.origMap = mat.map;
          }
          mat.map = getElaraTunicAlbedoTexture();
          mat.color.copy(darkTunicCol);
          mat.bumpMap = getFleeceBumpTexture();
          mat.bumpScale = 0.0022;
          mat.roughness = app.outfitRoughness;
          mat.metalness = 0.04;
          mat.emissive.copy(darkTunicCol).multiplyScalar(app.animeRealismBoost ? 0.06 : 0.02);
          mat.emissiveIntensity = 1.0;
          injectAnimeRimShader(mat, '#7dd3fc', app.animeRealismBoost ? 0.16 : 0.06);
          mat.needsUpdate = true;
        } else {
          if (mat.userData.origMapSaved) {
            mat.map = mat.userData.origMap;
          }
          const orig = rig.originalColors.get(mat);
          if (orig) mat.color.copy(orig);
          mat.bumpMap = null;
          mat.emissive.setHex(0x000000);
          mat.needsUpdate = true;
        }
      }

      // 2. Retexture Bottoms_01_CLOTH & Shoes_01_CLOTH for seamless pelvis cargo pants & boot interior
      if (/Bottoms_01_CLOTH/i.test(mName) && app.wearHoodie) {
        if (!mat.userData.origMapSaved) {
          mat.userData.origMapSaved = true;
          mat.userData.origMap = mat.map;
        }
        mat.map = getElaraCargoAlbedoTexture();
        mat.color.set('#5a5043');
        mat.bumpMap = getFleeceBumpTexture();
        mat.bumpScale = 0.0024;
        mat.roughness = 0.66;
        mat.metalness = 0.04;
        mat.emissive.set('#5a5043');
        mat.emissiveIntensity = 0.06;
        injectAnimeRimShader(mat, '#cbd5e1', 0.15);
        mat.needsUpdate = true;
      } else if (/Shoes_01_CLOTH/i.test(mName)) {
        // Hide the VRM's original bulky sneakers when Elara's sculpted leather adventurer boots are active!
        obj.visible = !app.wearHoodie;
      }

      // 3. 2.5D Anime Cel-PBR Realism Upgrade for Eyes, Skin, Face, and Silver-Blue Hair
      if (rig.isVRMAnime && !/Tops_01_CLOTH|Bottoms_01_CLOTH|Shoes_01_CLOTH/i.test(mName)) {
        if (/EyeIris/i.test(mName)) {
          mat.roughness = 0.08;
          mat.metalness = 0.04;
          mat.color.set('#ffffff');
          mat.envMapIntensity = 0.75;
          mat.emissiveMap = mat.map;
          mat.emissive.set('#ffffff');
          mat.emissiveIntensity = app.animeRealismBoost ? 0.32 : 0.18;
          mat.needsUpdate = true;
        } else if (/EyeHighlight/i.test(mName)) {
          mat.roughness = 0.02;
          mat.color.set('#ffffff');
          mat.emissive.set('#ffffff');
          mat.emissiveIntensity = app.animeRealismBoost ? 0.92 : 0.55;
          mat.needsUpdate = true;
        } else if (/FaceEyeline|FaceBrow/i.test(mName)) {
          mat.roughness = 0.55;
          mat.metalness = 0.02;
          mat.color.set('#1e293b');
          mat.envMapIntensity = 0.2;
          mat.emissive.set('#0f172a');
          mat.emissiveIntensity = 0.05;
          mat.needsUpdate = true;
        } else if (/EyeWhite/i.test(mName)) {
          mat.roughness = 0.35;
          mat.metalness = 0.0;
          mat.color.set('#f6f4f2');
          mat.envMapIntensity = 0.35;
          mat.emissive.set('#e2e8f0');
          mat.emissiveIntensity = 0.08;
          mat.needsUpdate = true;
        } else if (/FaceMouth/i.test(mName)) {
          mat.roughness = 0.48;
          mat.metalness = 0.0;
          mat.envMapIntensity = 0.25;
          mat.emissiveMap = mat.map;
          mat.emissive.set('#ffffff');
          mat.emissiveIntensity = 0.06;
          mat.needsUpdate = true;
        } else if (/Face_00_SKIN|Body_00_SKIN/i.test(mName)) {
          mat.roughness = app.animeRealismBoost ? 0.64 : app.skinRoughness;
          mat.metalness = 0.0;
          mat.color.set('#f5d5c0');
          mat.envMapIntensity = 0.32;
          mat.emissiveMap = mat.map;
          mat.emissive.set('#e8a888');
          mat.emissiveIntensity = app.animeRealismBoost ? 0.045 : 0.02;
          injectAnimeRimShader(mat, '#ffdfcc', app.animeRealismBoost ? 0.07 : 0.03);
          mat.needsUpdate = true;
        } else if (/Hair/i.test(mName)) {
          mat.roughness = app.animeRealismBoost ? 0.42 : app.hairRoughness;
          mat.metalness = app.animeRealismBoost ? 0.06 : app.hairMetallic;
          mat.color.set('#d0dced');
          mat.envMapIntensity = 0.45;
          mat.emissiveMap = mat.map;
          mat.emissive.set('#8fa4bd');
          mat.emissiveIntensity = app.animeRealismBoost ? 0.10 : 0.04;
          injectAnimeRimShader(mat, '#e2e8f0', app.animeRealismBoost ? 0.14 : 0.06);
          mat.needsUpdate = true;
        }
      }
    }
  });
}
