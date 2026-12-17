import * as THREE from 'three';

export interface ArchitecturalTextures {
  concreteMap: THREE.CanvasTexture;
  concreteRoughness: THREE.CanvasTexture;
  cedarMap: THREE.CanvasTexture;
  travertineMap: THREE.CanvasTexture;
  waterNormalMap: THREE.CanvasTexture;
  dispose: () => void;
}

function seededNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function createArchitecturalTextures(maxAnisotropy: number): ArchitecturalTextures {
  // 1. Board-formed architectural concrete albedo + roughness
  const concreteCanvas = document.createElement('canvas');
  concreteCanvas.width = 512;
  concreteCanvas.height = 512;
  const cCtx = concreteCanvas.getContext('2d')!;
  cCtx.fillStyle = '#D9D8D4';
  cCtx.fillRect(0, 0, 512, 512);

  // Subtle horizontal formwork bands
  const bandHeight = 64;
  for (let row = 0; row < 512 / bandHeight; row++) {
    const shade = 212 + Math.floor(seededNoise(row, 1.3) * 12 - 6);
    cCtx.fillStyle = `rgb(${shade}, ${shade - 1}, ${shade - 4})`;
    cCtx.fillRect(0, row * bandHeight, 512, bandHeight - 1);
    cCtx.fillStyle = 'rgba(120, 118, 112, 0.22)';
    cCtx.fillRect(0, (row + 1) * bandHeight - 1, 512, 1);
  }

  // Fine mineral grain
  for (let i = 0; i < 4500; i++) {
    const x = Math.floor(seededNoise(i, 2.1) * 512);
    const y = Math.floor(seededNoise(i, 7.9) * 512);
    const alpha = seededNoise(i, 3.7) * 0.055;
    cCtx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(80,82,86,${alpha})`;
    cCtx.fillRect(x, y, 2, 2);
  }

  const concreteMap = new THREE.CanvasTexture(concreteCanvas);
  concreteMap.colorSpace = THREE.SRGBColorSpace;
  concreteMap.wrapS = THREE.RepeatWrapping;
  concreteMap.wrapT = THREE.RepeatWrapping;
  concreteMap.repeat.set(2, 2);
  concreteMap.anisotropy = maxAnisotropy;

  // Concrete roughness map (linear)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 256;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = 'rgb(165, 165, 165)';
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    const x = Math.floor(seededNoise(i, 5.2) * 256);
    const y = Math.floor(seededNoise(i, 9.4) * 256);
    const v = 135 + Math.floor(seededNoise(i, 1.8) * 55);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(x, y, 4, 2);
  }
  const concreteRoughness = new THREE.CanvasTexture(roughCanvas);
  concreteRoughness.wrapS = THREE.RepeatWrapping;
  concreteRoughness.wrapT = THREE.RepeatWrapping;
  concreteRoughness.repeat.set(2, 2);
  concreteRoughness.anisotropy = maxAnisotropy;

  // 2. Warm western red cedar slat texture
  const cedarCanvas = document.createElement('canvas');
  cedarCanvas.width = 512;
  cedarCanvas.height = 512;
  const wCtx = cedarCanvas.getContext('2d')!;
  wCtx.fillStyle = '#9C6B46';
  wCtx.fillRect(0, 0, 512, 512);

  const slatCount = 16;
  const slatW = 512 / slatCount;
  for (let s = 0; s < slatCount; s++) {
    const r = 148 + Math.floor(seededNoise(s, 4.1) * 26 - 13);
    const g = 98 + Math.floor(seededNoise(s, 6.2) * 18 - 9);
    const b = 62 + Math.floor(seededNoise(s, 8.3) * 14 - 7);
    wCtx.fillStyle = `rgb(${r},${g},${b})`;
    wCtx.fillRect(s * slatW, 0, slatW - 2, 512);
    wCtx.fillStyle = 'rgba(42, 24, 14, 0.35)';
    wCtx.fillRect((s + 1) * slatW - 2, 0, 2, 512);
  }
  const cedarMap = new THREE.CanvasTexture(cedarCanvas);
  cedarMap.colorSpace = THREE.SRGBColorSpace;
  cedarMap.wrapS = THREE.RepeatWrapping;
  cedarMap.wrapT = THREE.RepeatWrapping;
  cedarMap.repeat.set(2, 1);
  cedarMap.anisotropy = maxAnisotropy;

  // 3. Travertine stone plinth / ground texture
  const travCanvas = document.createElement('canvas');
  travCanvas.width = 512;
  travCanvas.height = 512;
  const tCtx = travCanvas.getContext('2d')!;
  tCtx.fillStyle = '#E4E2DC';
  tCtx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const shade = 224 + Math.floor(seededNoise(row * 4 + col, 2.7) * 10 - 5);
      tCtx.fillStyle = `rgb(${shade}, ${shade - 2}, ${shade - 6})`;
      tCtx.fillRect(col * 128 + 1, row * 128 + 1, 126, 126);
    }
  }
  const travertineMap = new THREE.CanvasTexture(travCanvas);
  travertineMap.colorSpace = THREE.SRGBColorSpace;
  travertineMap.wrapS = THREE.RepeatWrapping;
  travertineMap.wrapT = THREE.RepeatWrapping;
  travertineMap.repeat.set(8, 8);
  travertineMap.anisotropy = maxAnisotropy;

  // 4. Subtle procedural water normal map (linear)
  const waterCanvas = document.createElement('canvas');
  waterCanvas.width = 256;
  waterCanvas.height = 256;
  const nCtx = waterCanvas.getContext('2d')!;
  const imgData = nCtx.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const u = (x / 256) * Math.PI * 2;
      const v = (y / 256) * Math.PI * 2;
      const dx =
        Math.cos(u * 4 + v * 2) * 0.35 +
        Math.cos(u * 7 - v * 5) * 0.2;
      const dy =
        Math.sin(v * 5 + u * 3) * 0.35 +
        Math.sin(v * 8 - u * 4) * 0.2;
      const idx = (y * 256 + x) * 4;
      imgData.data[idx] = Math.floor((dx * 0.5 + 0.5) * 255);
      imgData.data[idx + 1] = Math.floor((dy * 0.5 + 0.5) * 255);
      imgData.data[idx + 2] = 240;
      imgData.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(imgData, 0, 0);
  const waterNormalMap = new THREE.CanvasTexture(waterCanvas);
  waterNormalMap.wrapS = THREE.RepeatWrapping;
  waterNormalMap.wrapT = THREE.RepeatWrapping;
  waterNormalMap.repeat.set(4, 3);
  waterNormalMap.anisotropy = maxAnisotropy;

  return {
    concreteMap,
    concreteRoughness,
    cedarMap,
    travertineMap,
    waterNormalMap,
    dispose: () => {
      concreteMap.dispose();
      concreteRoughness.dispose();
      cedarMap.dispose();
      travertineMap.dispose();
      waterNormalMap.dispose();
    },
  };
}
