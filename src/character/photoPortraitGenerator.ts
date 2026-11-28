import * as THREE from 'three';
import { PhotoPresetType } from '../types/character';

/**
 * Generates high-resolution studio portrait textures and converts any 2D
 * Real Human Photo or Anime Character Picture into a 3D Bas-Relief Sculpted Mesh
 * mounted in a sleek 3D studio frame with 9 active facial expression blendshapes.
 */

export function generatePresetPortraitCanvas(preset: PhotoPresetType): HTMLCanvasElement {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size * 0.48;

  ctx.clearRect(0, 0, size, size);

  // Clip to an elegant studio medallion oval so there are no harsh square corners
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, size * 0.5, size * 0.44, size * 0.47, 0, 0, Math.PI * 2);
  ctx.clip();

  // Studio background inside oval
  const bg = ctx.createRadialGradient(cx, cy, size * 0.08, cx, cy, size * 0.52);
  if (preset === 'anime_portrait') {
    bg.addColorStop(0, '#2e1065');
    bg.addColorStop(1, '#090d16');
  } else if (preset === 'cyber_portrait') {
    bg.addColorStop(0, '#083344');
    bg.addColorStop(1, '#050811');
  } else {
    bg.addColorStop(0, '#292226');
    bg.addColorStop(1, '#0c0a0e');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  const isAnime = preset === 'anime_portrait';
  const isCyber = preset === 'cyber_portrait';

  // 1. Voluminous Back Hair
  const hairGrad = ctx.createLinearGradient(cx, size * 0.08, cx, size * 0.92);
  if (isAnime) {
    hairGrad.addColorStop(0, '#e879f9');
    hairGrad.addColorStop(0.5, '#a855f7');
    hairGrad.addColorStop(1, '#4c1d95');
  } else if (isCyber) {
    hairGrad.addColorStop(0, '#38bdf8');
    hairGrad.addColorStop(0.5, '#0284c7');
    hairGrad.addColorStop(1, '#0f172a');
  } else {
    hairGrad.addColorStop(0, '#2e1c16');
    hairGrad.addColorStop(0.5, '#1a0f0c');
    hairGrad.addColorStop(1, '#090504');
  }
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 30, 275, 370, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Neck & Shoulders
  const neckGrad = ctx.createLinearGradient(cx - 80, cy + 150, cx + 80, cy + 360);
  if (isAnime) {
    neckGrad.addColorStop(0, '#ffe8e0');
    neckGrad.addColorStop(1, '#f3c6b8');
  } else {
    neckGrad.addColorStop(0, '#f0c4a8');
    neckGrad.addColorStop(0.5, '#dfa888');
    neckGrad.addColorStop(1, '#b87d5e');
  }
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 68, cy + 145);
  ctx.lineTo(cx + 68, cy + 145);
  ctx.lineTo(cx + 85, cy + 285);
  ctx.lineTo(cx + 290, cy + 355);
  ctx.lineTo(cx + 310, size);
  ctx.lineTo(cx - 310, size);
  ctx.lineTo(cx - 290, cy + 355);
  ctx.lineTo(cx - 85, cy + 285);
  ctx.closePath();
  ctx.fill();

  // Soft chin shadow on neck
  const chinShadow = ctx.createRadialGradient(cx, cy + 195, 8, cx, cy + 195, 95);
  chinShadow.addColorStop(0, 'rgba(55, 22, 16, 0.5)');
  chinShadow.addColorStop(1, 'rgba(55, 22, 16, 0)');
  ctx.fillStyle = chinShadow;
  ctx.fillRect(cx - 100, cy + 140, 200, 120);

  // Stylish Neckline / Collar
  ctx.fillStyle = isCyber ? '#0284c7' : isAnime ? '#312e81' : '#18181b';
  ctx.beginPath();
  ctx.moveTo(cx - 155, cy + 310);
  ctx.quadraticCurveTo(cx, cy + 385, cx + 155, cy + 310);
  ctx.lineTo(cx + 320, cy + 365);
  ctx.lineTo(cx + 330, size);
  ctx.lineTo(cx - 330, size);
  ctx.lineTo(cx - 320, cy + 365);
  ctx.closePath();
  ctx.fill();

  // 3. Sculpted Female Face
  const faceGrad = ctx.createRadialGradient(cx, cy - 25, 25, cx, cy, 235);
  if (isAnime) {
    faceGrad.addColorStop(0, '#fff5f2');
    faceGrad.addColorStop(0.7, '#ffe4db');
    faceGrad.addColorStop(1, '#f4c2b2');
  } else {
    faceGrad.addColorStop(0, '#fce0ce');
    faceGrad.addColorStop(0.55, '#eec1a4');
    faceGrad.addColorStop(0.88, '#d69e7c');
    faceGrad.addColorStop(1, '#b67b5a');
  }
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 225);
  ctx.bezierCurveTo(cx + 155, cy - 225, cx + 182, cy - 85, cx + 162, cy + 32);
  ctx.bezierCurveTo(cx + 142, cy + 130, cx + 68, cy + 198, cx, cy + 212);
  ctx.bezierCurveTo(cx - 68, cy + 198, cx - 142, cy + 130, cx - 162, cy + 32);
  ctx.bezierCurveTo(cx - 182, cy - 85, cx - 155, cy - 225, cx, cy - 225);
  ctx.closePath();
  ctx.fill();

  // Cheek Blush
  for (const side of [-1, 1]) {
    const blush = ctx.createRadialGradient(cx + side * 92, cy + 28, 5, cx + side * 92, cy + 28, 68);
    blush.addColorStop(0, isAnime ? 'rgba(255, 105, 145, 0.42)' : 'rgba(225, 105, 95, 0.26)');
    blush.addColorStop(1, 'rgba(225, 105, 95, 0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cx + side * 92, cy + 28, 68, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Nose Shading
  if (!isAnime) {
    const noseBridge = ctx.createLinearGradient(cx - 20, cy - 40, cx + 20, cy - 40);
    noseBridge.addColorStop(0, 'rgba(140, 82, 56, 0.24)');
    noseBridge.addColorStop(0.5, 'rgba(255, 242, 232, 0.6)');
    noseBridge.addColorStop(1, 'rgba(140, 82, 56, 0.24)');
    ctx.fillStyle = noseBridge;
    ctx.beginPath();
    ctx.roundRect(cx - 16, cy - 50, 32, 98, 14);
    ctx.fill();

    ctx.fillStyle = 'rgba(90, 42, 28, 0.5)';
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy + 52, 6, 3.5, 0.3, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, cy + 52, 6, 3.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(195, 125, 110, 0.55)';
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy + 20);
    ctx.lineTo(cx - 7, cy + 42);
    ctx.lineTo(cx + 2, cy + 45);
    ctx.closePath();
    ctx.fill();
  }

  // 5. Eyes
  const eyeY = cy - 26;
  const eyeOffsetX = 72;
  const eyeW = isAnime ? 48 : 38;
  const eyeH = isAnime ? 36 : 18;

  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOffsetX;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ex - eyeW, eyeY + 2);
    ctx.quadraticCurveTo(ex, eyeY - eyeH * 1.15, ex + eyeW, eyeY + 2);
    ctx.quadraticCurveTo(ex, eyeY + eyeH * 0.95, ex - eyeW, eyeY + 2);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(ex - eyeW, eyeY - eyeH, eyeW * 2, eyeH * 2);

    const irisR = isAnime ? 26 : 16;
    const irisGrad = ctx.createRadialGradient(ex, eyeY, irisR * 0.2, ex, eyeY, irisR);
    if (isAnime) {
      irisGrad.addColorStop(0, '#1e1b4b');
      irisGrad.addColorStop(0.45, '#ec4899');
      irisGrad.addColorStop(0.82, '#8b5cf6');
      irisGrad.addColorStop(1, '#311042');
    } else if (isCyber) {
      irisGrad.addColorStop(0, '#000000');
      irisGrad.addColorStop(0.45, '#00e5ff');
      irisGrad.addColorStop(1, '#0369a1');
    } else {
      irisGrad.addColorStop(0, '#12100e');
      irisGrad.addColorStop(0.42, '#38bdf8');
      irisGrad.addColorStop(0.78, '#0284c7');
      irisGrad.addColorStop(1, '#0c4a6e');
    }
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ex, eyeY, irisR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(ex, eyeY, irisR * 0.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(ex - irisR * 0.32, eyeY - irisR * 0.32, isAnime ? 7 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + irisR * 0.28, eyeY + irisR * 0.28, isAnime ? 3.8 : 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Upper Eyelash
    ctx.strokeStyle = '#140f12';
    ctx.lineWidth = isAnime ? 6.5 : 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - eyeW - 3, eyeY + 3);
    ctx.quadraticCurveTo(ex, eyeY - eyeH * 1.18, ex + eyeW + 4, eyeY + 2);
    ctx.stroke();

    // Eyebrows
    ctx.strokeStyle = isAnime ? '#6b21a8' : '#231510';
    ctx.lineWidth = isAnime ? 4.5 : 6.5;
    ctx.beginPath();
    ctx.moveTo(ex - side * 38, eyeY - eyeH - 16);
    ctx.quadraticCurveTo(ex, eyeY - eyeH - 28, ex + side * 42, eyeY - eyeH - 12);
    ctx.stroke();
  }

  // 6. Lips
  const mouthY = cy + 112;
  const mouthW = isAnime ? 32 : 48;

  const upperLipGrad = ctx.createLinearGradient(cx, mouthY - 16, cx, mouthY + 4);
  upperLipGrad.addColorStop(0, isAnime ? '#fb7185' : '#e11d48');
  upperLipGrad.addColorStop(1, isAnime ? '#e11d48' : '#9f1239');
  ctx.fillStyle = upperLipGrad;
  ctx.beginPath();
  ctx.moveTo(cx - mouthW, mouthY);
  ctx.quadraticCurveTo(cx - mouthW * 0.4, mouthY - 16, cx, mouthY - 9);
  ctx.quadraticCurveTo(cx + mouthW * 0.4, mouthY - 16, cx + mouthW, mouthY);
  ctx.quadraticCurveTo(cx, mouthY + 4, cx - mouthW, mouthY);
  ctx.closePath();
  ctx.fill();

  const lowerLipGrad = ctx.createRadialGradient(cx, mouthY + 10, 3, cx, mouthY + 10, mouthW);
  lowerLipGrad.addColorStop(0, isAnime ? '#fda4af' : '#fb7185');
  lowerLipGrad.addColorStop(1, isAnime ? '#f43f5e' : '#be123c');
  ctx.fillStyle = lowerLipGrad;
  ctx.beginPath();
  ctx.moveTo(cx - mouthW, mouthY);
  ctx.quadraticCurveTo(cx, mouthY + 4, cx + mouthW, mouthY);
  ctx.quadraticCurveTo(cx, mouthY + (isAnime ? 20 : 26), cx - mouthW, mouthY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath();
  ctx.ellipse(cx, mouthY + 9, mouthW * 0.35, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // 7. Front Framing Hair Bangs (higher arch so eyes & brows are 100% unobstructed)
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 180, cy - 65);
  ctx.quadraticCurveTo(cx - 175, cy - 265, cx, cy - 275);
  ctx.quadraticCurveTo(cx + 175, cy - 265, cx + 180, cy - 65);
  ctx.quadraticCurveTo(cx + 135, cy - 175, cx + 65, cy - 125);
  ctx.quadraticCurveTo(cx, cy - 185, cx - 65, cy - 125);
  ctx.quadraticCurveTo(cx - 135, cy - 175, cx - 180, cy - 65);
  ctx.closePath();
  ctx.fill();

  // Medallion Glowing Rim Border
  ctx.strokeStyle = isCyber ? '#00e5ff' : isAnime ? '#c084fc' : '#f43f5e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(cx, size * 0.5, size * 0.435, size * 0.465, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
  return canvas;
}

/**
 * Builds a 3D Bas-Relief Sculpted Portrait Mesh from a 2D image canvas
 * with 9 active facial blendshapes.
 */
export function buildPortrait3DMeshFromSource(
  sourceCanvas: HTMLCanvasElement,
  depthStrength: number = 0.14
): THREE.Mesh {
  const segX = 96;
  const segY = 96;
  const width = 0.56;
  const height = 0.62;

  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const posAttr = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  const count = posAttr.count;

  const sampleSize = 128;
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = sampleSize;
  sampleCanvas.height = sampleSize;
  const sCtx = sampleCanvas.getContext('2d')!;
  sCtx.filter = 'blur(3px)';
  sCtx.drawImage(sourceCanvas, 0, 0, sampleSize, sampleSize);
  const imgData = sCtx.getImageData(0, 0, sampleSize, sampleSize).data;

  for (let i = 0; i < count; i++) {
    const u = uvAttr.getX(i);
    const v = uvAttr.getY(i);

    const px = Math.min(sampleSize - 1, Math.max(0, Math.floor(u * sampleSize)));
    const py = Math.min(sampleSize - 1, Math.max(0, Math.floor((1 - v) * sampleSize)));
    const idx = (py * sampleSize + px) * 4;
    const lum = (imgData[idx] * 0.299 + imgData[idx + 1] * 0.587 + imgData[idx + 2] * 0.114) / 255;

    const dx = (u - 0.5) * 2.1;
    const dy = (v - 0.52) * 1.9;
    const r2 = dx * dx + dy * dy;
    const domeZ = Math.max(0, Math.sqrt(Math.max(0, 1 - r2 * 0.85)) - 0.25) * 0.15;

    const noseBoost =
      Math.exp(-Math.pow((u - 0.5) / 0.08, 2) - Math.pow((v - 0.5) / 0.14, 2)) * 0.035;

    const z = domeZ + noseBoost + (lum - 0.35) * depthStrength * 0.45 * Math.max(0, 1 - r2 * 0.7);
    posAttr.setZ(i, z);
  }

  geo.computeVertexNormals();

  const smilePos: number[] = [];
  const mouthOpenPos: number[] = [];
  const blinkLPos: number[] = [];
  const blinkRPos: number[] = [];
  const browArchPos: number[] = [];
  const surprisePos: number[] = [];
  const poutPos: number[] = [];
  const smirkPos: number[] = [];
  const cheekPuffPos: number[] = [];

  for (let i = 0; i < count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const u = uvAttr.getX(i);
    const v = uvAttr.getY(i);

    const mouthCornerW = Math.exp(
      -Math.pow((Math.abs(u - 0.5) - 0.07) / 0.05, 2) - Math.pow((v - 0.4) / 0.05, 2)
    );
    const lowerJawW = Math.exp(
      -Math.pow((u - 0.5) / 0.12, 2) - Math.pow((v - 0.34) / 0.08, 2)
    );
    const leftEyeW = Math.exp(
      -Math.pow((u - 0.36) / 0.05, 2) - Math.pow((v - 0.55) / 0.035, 2)
    );
    const rightEyeW = Math.exp(
      -Math.pow((u - 0.64) / 0.05, 2) - Math.pow((v - 0.55) / 0.035, 2)
    );
    const browW = Math.exp(
      -Math.pow((Math.abs(u - 0.5) - 0.14) / 0.08, 2) - Math.pow((v - 0.62) / 0.04, 2)
    );
    const lipCenterW = Math.exp(
      -Math.pow((u - 0.5) / 0.06, 2) - Math.pow((v - 0.4) / 0.04, 2)
    );
    const cheekW = Math.exp(
      -Math.pow((Math.abs(u - 0.5) - 0.16) / 0.07, 2) - Math.pow((v - 0.46) / 0.06, 2)
    );

    smilePos.push(
      x + Math.sign(x) * mouthCornerW * 0.018,
      y + mouthCornerW * 0.022 + cheekW * 0.01,
      z + cheekW * 0.012
    );
    mouthOpenPos.push(x, y - lowerJawW * 0.028, z - lowerJawW * 0.006);
    blinkLPos.push(x, y - leftEyeW * 0.018, z - leftEyeW * 0.005);
    blinkRPos.push(x, y - rightEyeW * 0.018, z - rightEyeW * 0.005);
    browArchPos.push(x, y + browW * 0.022, z + browW * 0.005);
    surprisePos.push(x, y + browW * 0.025 - lowerJawW * 0.022, z + lipCenterW * 0.014);
    poutPos.push(x * (1 - lipCenterW * 0.1), y, z + lipCenterW * 0.026);
    const leftCornerW = u > 0.5 ? mouthCornerW : 0;
    smirkPos.push(
      x + leftCornerW * 0.018,
      y + leftCornerW * 0.022,
      z + leftCornerW * 0.008
    );
    cheekPuffPos.push(x + Math.sign(x) * cheekW * 0.02, y, z + cheekW * 0.024);
  }

  geo.morphAttributes.position = [
    new THREE.Float32BufferAttribute(smilePos, 3),
    new THREE.Float32BufferAttribute(mouthOpenPos, 3),
    new THREE.Float32BufferAttribute(blinkLPos, 3),
    new THREE.Float32BufferAttribute(blinkRPos, 3),
    new THREE.Float32BufferAttribute(browArchPos, 3),
    new THREE.Float32BufferAttribute(surprisePos, 3),
    new THREE.Float32BufferAttribute(poutPos, 3),
    new THREE.Float32BufferAttribute(smirkPos, 3),
    new THREE.Float32BufferAttribute(cheekPuffPos, 3),
  ];

  const tex = new THREE.CanvasTexture(sourceCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.MeshPhysicalMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.38,
    metalness: 0.04,
    sheen: 0.35,
    sheenColor: new THREE.Color('#ffd6c4'),
    clearcoat: 0.14,
    clearcoatRoughness: 0.25,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Photo3D_Relief_Mesh';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.morphTargetDictionary = {
    smile: 0,
    mouthOpen: 1,
    blinkLeft: 2,
    blinkRight: 3,
    eyebrowArch: 4,
    surprise: 5,
    pout: 6,
    smirk: 7,
    cheekPuff: 8,
  };
  mesh.morphTargetInfluences = [0, 0, 0, 0, 0, 0, 0, 0, 0];

  return mesh;
}
