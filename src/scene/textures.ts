import * as THREE from 'three';

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export interface ProceduralTextureSet {
  roadColor: THREE.CanvasTexture;
  roadRoughness: THREE.CanvasTexture;
  grassColor: THREE.CanvasTexture;
  shoulderColor: THREE.CanvasTexture;
  curbColor: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  highwaySign: THREE.CanvasTexture;
  licensePlate: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const anisotropy = Math.max(1, Math.min(maxAnisotropy, 16));

  // 1. Stylized Cartoon Asphalt Highway Texture (4 lanes with crisp white lines!)
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = 1024;
  roadCanvas.height = 1024;
  const rctx = roadCanvas.getContext('2d')!;
  const rand = createSeededRandom(42);

  // Clean stylized slate-charcoal asphalt (high contrast for bright white lines)
  const roadGrad = rctx.createLinearGradient(0, 0, 1024, 0);
  roadGrad.addColorStop(0.0, '#3f4756');
  roadGrad.addColorStop(0.06, '#485263');
  roadGrad.addColorStop(0.5, '#434c5d');
  roadGrad.addColorStop(0.94, '#485263');
  roadGrad.addColorStop(1.0, '#3f4756');
  rctx.fillStyle = roadGrad;
  rctx.fillRect(0, 0, 1024, 1024);

  // Subtle tire-wear tracks down each of the 4 lane centers (x = -7.5, -2.5, 2.5, 7.5 on 22m road)
  const lanePx = [163, 396, 628, 861];
  rctx.fillStyle = 'rgba(26, 33, 45, 0.16)';
  for (const cx of lanePx) {
    rctx.fillRect(cx - 46, 0, 28, 1024);
    rctx.fillRect(cx + 18, 0, 28, 1024);
  }

  // Subtle stylized asphalt pebble flecks
  for (let i = 0; i < 5200; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const size = 1 + rand() * 2.2;
    const bright = rand() > 0.48;
    rctx.fillStyle = bright
      ? `rgba(218, 232, 248, ${0.04 + rand() * 0.05})`
      : `rgba(18, 24, 34, ${0.06 + rand() * 0.07})`;
    rctx.fillRect(x, y, size, size * (0.8 + rand() * 0.5));
  }

  // Crisp subtle shoulder edge shadow strip inside curbs
  rctx.fillStyle = 'rgba(18, 24, 34, 0.22)';
  rctx.fillRect(0, 0, 22, 1024);
  rctx.fillRect(1002, 0, 22, 1024);

  // Solid crisp pure white outer boundary lines
  rctx.fillStyle = '#ffffff';
  rctx.fillRect(36, 0, 20, 1024);
  rctx.fillRect(968, 0, 20, 1024);

  // Subtle soft glow casing around outer edge lines
  rctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  rctx.fillRect(56, 0, 5, 1024);
  rctx.fillRect(963, 0, 5, 1024);

  // 3 bright pure white dashed lane divider lines separating the 4 lanes (-5m, 0m, +5m)
  const dividerPx = [279, 512, 745];
  const dashCount = 2;
  const cell = 1024 / dashCount;
  const dashLen = 285;
  const dashStartOffset = (cell - dashLen) * 0.5;

  for (const dx of dividerPx) {
    const isCenter = dx === 512;
    const w = isCenter ? 22 : 18;
    for (let i = 0; i < dashCount; i++) {
      const y = i * cell + dashStartOffset;

      // Soft dark outline behind dashes for extra crisp highway readability
      rctx.fillStyle = 'rgba(18, 26, 38, 0.42)';
      rctx.beginPath();
      rctx.roundRect(dx - w * 0.5 - 4, y - 4, w + 8, dashLen + 8, 9);
      rctx.fill();

      // Bright luminous white lane line
      rctx.fillStyle = '#ffffff';
      rctx.beginPath();
      rctx.roundRect(dx - w * 0.5, y, w, dashLen, 6);
      rctx.fill();

      // Extra-crisp pure white core highlight
      rctx.fillStyle = '#f0f9ff';
      rctx.beginPath();
      rctx.roundRect(dx - w * 0.25, y + 8, w * 0.5, dashLen - 16, 4);
      rctx.fill();
    }
  }

  const roadColor = new THREE.CanvasTexture(roadCanvas);
  roadColor.colorSpace = THREE.SRGBColorSpace;
  roadColor.wrapS = THREE.ClampToEdgeWrapping;
  roadColor.wrapT = THREE.RepeatWrapping;
  roadColor.anisotropy = anisotropy;

  // 2. Road roughness map (paint lines slightly smoother/glossier than matte asphalt)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rgCtx = roughCanvas.getContext('2d')!;
  rgCtx.fillStyle = '#d4d4d4'; // ~0.83 matte stylized asphalt
  rgCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    const v = 190 + Math.floor(rand() * 48);
    rgCtx.fillStyle = `rgb(${v},${v},${v})`;
    rgCtx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  // Slightly lower roughness on painted stripes
  rgCtx.fillStyle = '#888888';
  rgCtx.fillRect(23, 0, 13, 512);
  rgCtx.fillRect(476, 0, 13, 512);
  for (let i = 0; i < dashCount; i++) {
    const y = (i * cell + dashStartOffset) * 0.5;
    rgCtx.fillRect(247, y, 18, dashLen * 0.5);
  }
  const roadRoughness = new THREE.CanvasTexture(roughCanvas);
  roadRoughness.wrapS = THREE.ClampToEdgeWrapping;
  roadRoughness.wrapT = THREE.RepeatWrapping;
  roadRoughness.anisotropy = anisotropy;

  // 3. Vibrant Cartoon Meadow Grass Texture (subtle alternating sunlit mowing bands + clover tufts)
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 512;
  grassCanvas.height = 512;
  const gctx = grassCanvas.getContext('2d')!;
  const gRand = createSeededRandom(101);

  gctx.fillStyle = '#56c447';
  gctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal stripes give a super satisfying sense of speed & classic cartoon charm
  gctx.fillStyle = '#63d14d';
  gctx.fillRect(0, 0, 512, 128);
  gctx.fillRect(0, 256, 512, 128);

  // Soft grass patches
  for (let i = 0; i < 140; i++) {
    const x = gRand() * 512;
    const y = gRand() * 512;
    const r = 10 + gRand() * 26;
    gctx.fillStyle =
      gRand() > 0.5 ? 'rgba(130, 230, 80, 0.2)' : 'rgba(42, 148, 48, 0.16)';
    gctx.beginPath();
    gctx.arc(x, y, r, 0, Math.PI * 2);
    gctx.fill();
  }

  // Stylized tiny grass blade ticks
  for (let i = 0; i < 900; i++) {
    const x = gRand() * 512;
    const y = gRand() * 512;
    gctx.fillStyle =
      gRand() > 0.45 ? 'rgba(165, 242, 104, 0.35)' : 'rgba(38, 130, 42, 0.28)';
    gctx.fillRect(x, y, 2, 5 + gRand() * 5);
  }

  const grassColor = new THREE.CanvasTexture(grassCanvas);
  grassColor.colorSpace = THREE.SRGBColorSpace;
  grassColor.wrapS = THREE.RepeatWrapping;
  grassColor.wrapT = THREE.RepeatWrapping;
  grassColor.anisotropy = anisotropy;

  // 4. Cartoon sandy shoulder gravel texture
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 256;
  shCanvas.height = 256;
  const sctx = shCanvas.getContext('2d')!;
  const sRand = createSeededRandom(222);
  sctx.fillStyle = '#e7cf9c';
  sctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = sRand() * 256;
    const y = sRand() * 256;
    sctx.fillStyle =
      sRand() > 0.5 ? 'rgba(255, 247, 224, 0.45)' : 'rgba(181, 145, 92, 0.32)';
    sctx.beginPath();
    sctx.arc(x, y, 1 + sRand() * 2.6, 0, Math.PI * 2);
    sctx.fill();
  }
  const shoulderColor = new THREE.CanvasTexture(shCanvas);
  shoulderColor.colorSpace = THREE.SRGBColorSpace;
  shoulderColor.wrapS = THREE.RepeatWrapping;
  shoulderColor.wrapT = THREE.RepeatWrapping;
  shoulderColor.anisotropy = anisotropy;

  // 5. Classic Cartoon Red & White Racing Curb Texture
  const curbCanvas = document.createElement('canvas');
  curbCanvas.width = 128;
  curbCanvas.height = 512;
  const cctx = curbCanvas.getContext('2d')!;
  const stripes = 8;
  const sh = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    cctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#f8fafc';
    cctx.fillRect(0, i * sh, 128, sh);
    // Subtle dark groove separating rumble blocks
    cctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    cctx.fillRect(0, i * sh, 128, 3);
  }
  // Subtle rounded edge highlight
  cctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  cctx.fillRect(10, 0, 14, 512);
  const curbColor = new THREE.CanvasTexture(curbCanvas);
  curbColor.colorSpace = THREE.SRGBColorSpace;
  curbColor.wrapS = THREE.ClampToEdgeWrapping;
  curbColor.wrapT = THREE.RepeatWrapping;
  curbColor.anisotropy = anisotropy;

  // 6. Soft radial contact shadow decal texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shdCtx = shadowCanvas.getContext('2d')!;
  const rad = shdCtx.createRadialGradient(128, 128, 18, 128, 128, 120);
  rad.addColorStop(0.0, 'rgba(15, 32, 22, 0.62)');
  rad.addColorStop(0.55, 'rgba(15, 32, 22, 0.28)');
  rad.addColorStop(1.0, 'rgba(15, 32, 22, 0.0)');
  shdCtx.fillStyle = rad;
  shdCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);

  // 7. Crisp Cartoon Green Highway Overhead Sign Texture
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 1024;
  signCanvas.height = 256;
  const sgCtx = signCanvas.getContext('2d')!;
  sgCtx.fillStyle = '#0f8a4b';
  sgCtx.beginPath();
  sgCtx.roundRect(8, 8, 1008, 240, 26);
  sgCtx.fill();
  sgCtx.lineWidth = 14;
  sgCtx.strokeStyle = '#ffffff';
  sgCtx.beginPath();
  sgCtx.roundRect(22, 22, 980, 212, 18);
  sgCtx.stroke();

  // Route shield badge on left
  sgCtx.fillStyle = '#facc15';
  sgCtx.beginPath();
  sgCtx.roundRect(68, 56, 130, 144, 24);
  sgCtx.fill();
  sgCtx.strokeStyle = '#0f172a';
  sgCtx.lineWidth = 8;
  sgCtx.stroke();
  sgCtx.fillStyle = '#0f172a';
  sgCtx.font = 'bold 84px Outfit, sans-serif';
  sgCtx.textAlign = 'center';
  sgCtx.textBaseline = 'middle';
  sgCtx.fillText('1', 133, 132);

  // Highway text
  sgCtx.fillStyle = '#ffffff';
  sgCtx.font = '800 72px Outfit, sans-serif';
  sgCtx.textAlign = 'left';
  sgCtx.fillText('SUNNY PASS', 240, 102);
  sgCtx.fillStyle = '#d1fae5';
  sgCtx.font = '700 42px "Plus Jakarta Sans", sans-serif';
  sgCtx.fillText('ALPINE OVERLOOK  ·  ENDLESS', 240, 172);

  // Upward lane arrows on right
  sgCtx.strokeStyle = '#ffffff';
  sgCtx.lineWidth = 14;
  sgCtx.lineCap = 'round';
  sgCtx.lineJoin = 'round';
  for (const ax of [845, 920]) {
    sgCtx.beginPath();
    sgCtx.moveTo(ax, 182);
    sgCtx.lineTo(ax, 76);
    sgCtx.moveTo(ax - 24, 108);
    sgCtx.lineTo(ax, 72);
    sgCtx.lineTo(ax + 24, 108);
    sgCtx.stroke();
  }

  const highwaySign = new THREE.CanvasTexture(signCanvas);
  highwaySign.colorSpace = THREE.SRGBColorSpace;
  highwaySign.anisotropy = anisotropy;

  // 8. Car license plate
  const plateCanvas = document.createElement('canvas');
  plateCanvas.width = 256;
  plateCanvas.height = 96;
  const pCtx = plateCanvas.getContext('2d')!;
  pCtx.fillStyle = '#f8fafc';
  pCtx.beginPath();
  pCtx.roundRect(4, 4, 248, 88, 12);
  pCtx.fill();
  pCtx.fillStyle = '#2563eb';
  pCtx.fillRect(4, 4, 248, 22);
  pCtx.strokeStyle = '#1e293b';
  pCtx.lineWidth = 6;
  pCtx.beginPath();
  pCtx.roundRect(6, 6, 244, 84, 10);
  pCtx.stroke();
  pCtx.fillStyle = '#0f172a';
  pCtx.font = '800 46px "JetBrains Mono", monospace';
  pCtx.textAlign = 'center';
  pCtx.textBaseline = 'middle';
  pCtx.fillText('SUN-01', 128, 60);
  const licensePlate = new THREE.CanvasTexture(plateCanvas);
  licensePlate.colorSpace = THREE.SRGBColorSpace;
  licensePlate.anisotropy = anisotropy;

  return {
    roadColor,
    roadRoughness,
    grassColor,
    shoulderColor,
    curbColor,
    contactShadow,
    highwaySign,
    licensePlate,
    dispose: () => {
      roadColor.dispose();
      roadRoughness.dispose();
      grassColor.dispose();
      shoulderColor.dispose();
      curbColor.dispose();
      contactShadow.dispose();
      highwaySign.dispose();
      licensePlate.dispose();
    },
  };
}
