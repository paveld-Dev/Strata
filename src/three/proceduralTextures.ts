import * as THREE from 'three';

export interface ProceduralTextureSet {
  concreteAlbedo: THREE.CanvasTexture;
  darkConcreteAlbedo: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  gridFloor: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  techwearAlbedo: THREE.CanvasTexture;
  techwearBump: THREE.CanvasTexture;
  scarfAlbedo: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. Light Architectural Concrete Albedo
  const concreteCanvas = document.createElement('canvas');
  concreteCanvas.width = 512;
  concreteCanvas.height = 512;
  const cCtx = concreteCanvas.getContext('2d')!;
  cCtx.fillStyle = '#E4E2DC';
  cCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const size = 1 + Math.random() * 2.2;
    const shade = 212 + Math.floor(Math.random() * 26);
    cCtx.fillStyle = `rgb(${shade}, ${shade - 2}, ${shade - 6})`;
    cCtx.fillRect(x, y, size, size);
  }

  cCtx.strokeStyle = 'rgba(20, 21, 23, 0.06)';
  cCtx.lineWidth = 2;
  cCtx.strokeRect(1, 1, 510, 510);
  cCtx.beginPath();
  cCtx.moveTo(0, 256);
  cCtx.lineTo(512, 256);
  cCtx.moveTo(256, 0);
  cCtx.lineTo(256, 512);
  cCtx.stroke();

  const concreteAlbedo = new THREE.CanvasTexture(concreteCanvas);
  concreteAlbedo.colorSpace = THREE.SRGBColorSpace;
  concreteAlbedo.wrapS = THREE.RepeatWrapping;
  concreteAlbedo.wrapT = THREE.RepeatWrapping;
  concreteAlbedo.repeat.set(2, 2);
  concreteAlbedo.anisotropy = aniso;

  // 2. Dark Monolithic Slate Concrete
  const darkCanvas = document.createElement('canvas');
  darkCanvas.width = 512;
  darkCanvas.height = 512;
  const dCtx = darkCanvas.getContext('2d')!;
  dCtx.fillStyle = '#25272C';
  dCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const size = 1 + Math.random() * 2;
    const shade = 30 + Math.floor(Math.random() * 18);
    dCtx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 6})`;
    dCtx.fillRect(x, y, size, size);
  }

  dCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  dCtx.lineWidth = 1.5;
  dCtx.strokeRect(2, 2, 508, 508);

  const darkConcreteAlbedo = new THREE.CanvasTexture(darkCanvas);
  darkConcreteAlbedo.colorSpace = THREE.SRGBColorSpace;
  darkConcreteAlbedo.wrapS = THREE.RepeatWrapping;
  darkConcreteAlbedo.wrapT = THREE.RepeatWrapping;
  darkConcreteAlbedo.repeat.set(2, 2);
  darkConcreteAlbedo.anisotropy = aniso;

  // 3. Linear Concrete Micro-Bump Map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const v = 110 + Math.floor(Math.random() * 36);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const concreteBump = new THREE.CanvasTexture(bumpCanvas);
  concreteBump.wrapS = THREE.RepeatWrapping;
  concreteBump.wrapT = THREE.RepeatWrapping;
  concreteBump.repeat.set(2, 2);
  concreteBump.anisotropy = aniso;

  // 4. Architectural Horizon Grid Floor
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = 512;
  gridCanvas.height = 512;
  const gCtx = gridCanvas.getContext('2d')!;
  gCtx.fillStyle = '#EAE8E2';
  gCtx.fillRect(0, 0, 512, 512);
  gCtx.strokeStyle = 'rgba(20, 21, 23, 0.075)';
  gCtx.lineWidth = 2;
  gCtx.strokeRect(0, 0, 512, 512);
  gCtx.strokeStyle = 'rgba(20, 21, 23, 0.03)';
  gCtx.lineWidth = 1;
  for (let k = 128; k < 512; k += 128) {
    gCtx.beginPath();
    gCtx.moveTo(k, 0);
    gCtx.lineTo(k, 512);
    gCtx.moveTo(0, k);
    gCtx.lineTo(512, k);
    gCtx.stroke();
  }

  const gridFloor = new THREE.CanvasTexture(gridCanvas);
  gridFloor.colorSpace = THREE.SRGBColorSpace;
  gridFloor.wrapS = THREE.RepeatWrapping;
  gridFloor.wrapT = THREE.RepeatWrapping;
  gridFloor.repeat.set(90, 90);
  gridFloor.anisotropy = aniso;

  // 5. Soft Radial Contact Shadow Texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(14, 15, 18, 0.58)');
  grad.addColorStop(0.5, 'rgba(14, 15, 18, 0.24)');
  grad.addColorStop(1, 'rgba(14, 15, 18, 0.0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 6. Techwear Ripstop & Twill Fabric Albedo + Bump
  const fabricCanvas = document.createElement('canvas');
  fabricCanvas.width = 256;
  fabricCanvas.height = 256;
  const fCtx = fabricCanvas.getContext('2d')!;
  fCtx.fillStyle = '#1C1E23';
  fCtx.fillRect(0, 0, 256, 256);

  // Diagonal micro-twill weave
  fCtx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  fCtx.lineWidth = 1;
  for (let i = -256; i < 512; i += 4) {
    fCtx.beginPath();
    fCtx.moveTo(i, 0);
    fCtx.lineTo(i + 256, 256);
    fCtx.stroke();
  }
  // Subtle ripstop grid
  fCtx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  for (let k = 0; k < 256; k += 16) {
    fCtx.beginPath();
    fCtx.moveTo(k, 0);
    fCtx.lineTo(k, 256);
    fCtx.moveTo(0, k);
    fCtx.lineTo(256, k);
    fCtx.stroke();
  }

  const techwearAlbedo = new THREE.CanvasTexture(fabricCanvas);
  techwearAlbedo.colorSpace = THREE.SRGBColorSpace;
  techwearAlbedo.wrapS = THREE.RepeatWrapping;
  techwearAlbedo.wrapT = THREE.RepeatWrapping;
  techwearAlbedo.repeat.set(4, 4);
  techwearAlbedo.anisotropy = aniso;

  const fabricBumpCanvas = document.createElement('canvas');
  fabricBumpCanvas.width = 256;
  fabricBumpCanvas.height = 256;
  const fbCtx = fabricBumpCanvas.getContext('2d')!;
  fbCtx.fillStyle = '#7E7E7E';
  fbCtx.fillRect(0, 0, 256, 256);
  fbCtx.strokeStyle = '#9E9E9E';
  fbCtx.lineWidth = 1;
  for (let i = -256; i < 512; i += 4) {
    fbCtx.beginPath();
    fbCtx.moveTo(i, 0);
    fbCtx.lineTo(i + 256, 256);
    fbCtx.stroke();
  }
  fbCtx.strokeStyle = '#606060';
  for (let k = 0; k < 256; k += 16) {
    fbCtx.beginPath();
    fbCtx.moveTo(k, 0);
    fbCtx.lineTo(k, 256);
    fbCtx.moveTo(0, k);
    fbCtx.lineTo(256, k);
    fbCtx.stroke();
  }
  const techwearBump = new THREE.CanvasTexture(fabricBumpCanvas);
  techwearBump.wrapS = THREE.RepeatWrapping;
  techwearBump.wrapT = THREE.RepeatWrapping;
  techwearBump.repeat.set(4, 4);
  techwearBump.anisotropy = aniso;

  // 7. Flowing Orange Scarf Albedo (woven texture + dual diagonal light-orange tip stripes)
  const scarfCanvas = document.createElement('canvas');
  scarfCanvas.width = 512;
  scarfCanvas.height = 128;
  const scCtx = scarfCanvas.getContext('2d')!;
  const scGrad = scCtx.createLinearGradient(0, 0, 512, 0);
  scGrad.addColorStop(0, '#DF5614');
  scGrad.addColorStop(0.55, '#F26B1D');
  scGrad.addColorStop(1, '#E65E15');
  scCtx.fillStyle = scGrad;
  scCtx.fillRect(0, 0, 512, 128);

  // Subtle cloth weave lines
  scCtx.strokeStyle = 'rgba(0, 0, 0, 0.07)';
  scCtx.lineWidth = 1;
  for (let x = 0; x < 512; x += 4) {
    scCtx.beginPath();
    scCtx.moveTo(x, 0);
    scCtx.lineTo(x, 128);
    scCtx.stroke();
  }
  for (let y = 0; y < 128; y += 4) {
    scCtx.beginPath();
    scCtx.moveTo(0, y);
    scCtx.lineTo(512, y);
    scCtx.stroke();
  }

  // Two crisp diagonal peach-orange stripes near the trailing tip (u = 0.78..0.94)
  scCtx.fillStyle = '#FFA45B';
  scCtx.beginPath();
  scCtx.moveTo(395, 0);
  scCtx.lineTo(418, 0);
  scCtx.lineTo(445, 128);
  scCtx.lineTo(422, 128);
  scCtx.closePath();
  scCtx.fill();

  scCtx.beginPath();
  scCtx.moveTo(432, 0);
  scCtx.lineTo(455, 0);
  scCtx.lineTo(482, 128);
  scCtx.lineTo(459, 128);
  scCtx.closePath();
  scCtx.fill();

  const scarfAlbedo = new THREE.CanvasTexture(scarfCanvas);
  scarfAlbedo.colorSpace = THREE.SRGBColorSpace;
  scarfAlbedo.anisotropy = aniso;

  return {
    concreteAlbedo,
    darkConcreteAlbedo,
    concreteBump,
    gridFloor,
    contactShadow,
    techwearAlbedo,
    techwearBump,
    scarfAlbedo,
    dispose: () => {
      concreteAlbedo.dispose();
      darkConcreteAlbedo.dispose();
      concreteBump.dispose();
      gridFloor.dispose();
      contactShadow.dispose();
      techwearAlbedo.dispose();
      techwearBump.dispose();
      scarfAlbedo.dispose();
    },
  };
}
