import * as THREE from 'three';
import { GROUND_Y, JR_RESIDENCE, getJRResidenceFloorIdx, registerCollider } from './config.js';

function createJRPlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#12151c';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#38e8ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.strokeStyle = '#e6c57a';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 484, 132);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Helvetica Neue", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('J&R Residence', 256, 62);

  ctx.fillStyle = '#9be8ff';
  ctx.font = '600 19px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('JACKY & RICKY · 7-LEVEL DREAM HOUSE', 256, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSolidHardwoodTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8a5a36';
  ctx.fillRect(0, 0, 256, 256);
  const plankH = 32;
  const tones = ['#96623b', '#875632', '#9e6a42', '#7e4e2c', '#915e38'];
  for (let row = 0; row < 8; row++) {
    const shift = (row % 2) * 64;
    for (let col = -1; col <= 3; col++) {
      ctx.fillStyle = tones[Math.abs(row * 5 + col * 3) % tones.length];
      ctx.fillRect(col * 128 + shift + 1, row * plankH + 1, 126, plankH - 2);
      ctx.fillStyle = 'rgba(55, 30, 14, 0.14)';
      ctx.fillRect(col * 128 + shift + 4, row * plankH + 8, 118, 2);
      ctx.fillRect(col * 128 + shift + 8, row * plankH + 19, 110, 2);
    }
    ctx.fillStyle = 'rgba(42, 24, 12, 0.45)';
    ctx.fillRect(0, row * plankH, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPoolMosaicTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#28b8ff');
  grad.addColorStop(0.5, '#1995eb');
  grad.addColorStop(1, '#3cd4ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 12) {
    for (let x = 0; x < 256; x += 12) {
      const shimmer = Math.abs(Math.sin(x * 13.7 + y * 29.3) * 43758) % 1;
      ctx.fillStyle = shimmer > 0.65 ? 'rgba(210, 250, 255, 0.42)' : 'rgba(12, 96, 175, 0.25)';
      ctx.fillRect(x + 1, y + 1, 10, 10);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDanceFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const cols = ['#ff3b9a', '#38e8ff', '#a855f7', '#ffd166', '#ff6b52', '#2ee59d'];
  const sq = 32;
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 8; col++) {
      ctx.fillStyle = cols[(r * 3 + col * 5) % cols.length];
      ctx.fillRect(col * sq + 2, r * sq + 2, sq - 4, sq - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBerlinGraffitiTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#25242b';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#ff2e97';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(20, 95);
  ctx.bezierCurveTo(60, 20, 120, 110, 180, 35);
  ctx.stroke();
  ctx.strokeStyle = '#38e8ff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(45, 30);
  ctx.lineTo(230, 95);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 34px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('J&R BERLIN', 34, 78);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Jacky & Ricky's 7-Level Blueprint Dream Mansion ("J&R Residence")
 * Exact match to concept floorplan:
 *   B1   (-5.20m): Berlin-Style Underground Nightclub (Bar, Mirrorball Dance Floor, Restroom, Crimson Dark Room)
 *   1F   (+1.15m): Living Layer (Solid Hardwood Floor, Pure White Ceiling, Foyer, Living, Dining, Island Kitchen, Powder Room)
 *   2F   (+6.05m): Bedroom Layer A (Bedroom 1, Reading Lounge w/ Bookcase, Marble Bathroom, Bedroom 2)
 *   3F  (+10.95m): Indoor Forest Conservatory (Curved Firepit Sofa, Stepping-Stone Path, Giant Trees, Wicker Egg Chair)
 *   4F  (+15.85m): Bedroom Layer B (Bedroom 3, Marble Bathroom, Bedroom 4, Walk-In Dressing Closet)
 *   5F  (+20.75m): Media & Creative Studio Layer (U-Shaped Cinema Lounge, Recording Studio, Pantry/Bar)
 *   ROOF (+25.65m): Rooftop DJ Party Terrace (DJ Booth, RGB Dance Floor, Firepit Lounge, Bar, Crystal Chandeliers!)
 */
export function buildJRResidenceBlueprint(parentGroup, worldCx, worldCz, lx, lz, faceYaw = Math.PI) {
  const vg = new THREE.Group();
  vg.position.set(lx, 0, lz);
  vg.rotation.y = faceYaw;

  const W = 28.4; // 28.4m wide grand mansion!
  const D = 19.6; // 19.6m deep grand mansion!
  const hW = W * 0.5;
  const hD = D * 0.5;

  // Shared materials
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f8, roughness: 0.38, metalness: 0.08 });
  const pureWhiteCeilMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf4f4f0,
    emissiveIntensity: 0.2,
    roughness: 0.48,
    side: THREE.DoubleSide
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x31343c, roughness: 0.85, side: THREE.DoubleSide });
  const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x181b22, roughness: 0.36, metalness: 0.68 });
  const warmMarbleMat = new THREE.MeshStandardMaterial({ color: 0xe9e2d6, roughness: 0.34, metalness: 0.08 });
  const hardwoodMat = new THREE.MeshStandardMaterial({ map: createSolidHardwoodTexture(), roughness: 0.36, metalness: 0.06 });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x6f492e, roughness: 0.68 });
  const sofaCreamMat = new THREE.MeshStandardMaterial({ color: 0xf3ede4, roughness: 0.78 });
  const oliveBlanketMat = new THREE.MeshStandardMaterial({ color: 0x5b6b52, roughness: 0.85 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x8d4e2a, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6c373,
    emissive: 0x8c641c,
    emissiveIntensity: 0.42,
    roughness: 0.26,
    metalness: 0.88
  });
  const warmLedMat = new THREE.MeshBasicMaterial({ color: 0xfff0c9 });
  const crystalGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: 0xffd57a,
    emissiveIntensity: 2.2,
    roughness: 0.1
  });
  const clearGlassMat = new THREE.MeshStandardMaterial({
    color: 0xd8f1ff,
    roughness: 0.08,
    metalness: 0.22,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide
  });
  const poolGlowMat = new THREE.MeshBasicMaterial({ color: 0xb8f6ff });
  const poolWaterMat = new THREE.MeshStandardMaterial({
    map: createPoolMosaicTexture(),
    emissiveMap: createPoolMosaicTexture(),
    emissive: new THREE.Color(0x4ad8ff),
    emissiveIntensity: 0.72,
    roughness: 0.1,
    metalness: 0.28
  });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x2b6b36, roughness: 0.86 });

  const levels = JR_RESIDENCE.levels;

  // Helper: Potted indoor tropical plant
  function addPlant(x, y, z, s = 1.0) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * s, 0.24 * s, 0.52 * s, 8), whiteMat);
    pot.position.set(x, y + 0.26 * s, z);
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65 * s, 1), bushMat);
    foliage.position.set(x, y + 0.95 * s, z);
    vg.add(pot, foliage);
  }

  // Helper: Luxury King Bed (used in 2F Bedrooms 1-2 & 4F Bedrooms 3-4)
  function addKingBed(x, y, z, accentMat = oliveBlanketMat) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.52, 3.4), teakMat);
    frame.position.set(x, y + 0.26, z);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.35, 3.2), sofaCreamMat);
    mattress.position.set(x, y + 0.62, z);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.14, 1.5), accentMat);
    blanket.position.set(x, y + 0.82, z + 0.75);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.55, 0.24), teakMat);
    headboard.position.set(x, y + 0.95, z - 1.72);
    vg.add(frame, mattress, blanket, headboard);
    for (const sx of [-2.15, 2.15]) {
      const ns = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.55), teakMat);
      ns.position.set(x + sx, y + 0.28, z - 1.35);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), warmLedMat);
      lamp.position.set(x + sx, y + 0.78, z - 1.35);
      vg.add(ns, lamp);
    }
  }

  // Helper: Luxury Marble Bathroom (freestanding tub + double vanity)
  function addBathroom(x, y, z) {
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.95, 0.78, 16), whiteMat);
    tub.scale.set(1.35, 1, 0.78);
    tub.position.set(x, y + 0.4, z - 2.6);
    const vanity = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.88, 0.75), warmMarbleMat);
    vanity.position.set(x, y + 0.44, z + 1.6);
    const mirror = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), poolGlowMat);
    mirror.position.set(x, y + 1.8, z + 1.98);
    mirror.rotation.y = Math.PI;
    vg.add(tub, vanity, mirror);
  }

  // =========================================================================
  // 0. FRONT INFINITY POOL, FLOATING STONE FIRE-BOWL & ORGANIC BIOPHILIC EXTERIOR SHELL!
  //    (Exact match to "Ricky & Me · Private Mansion" sculptural render!)
  // =========================================================================
  const travertineMat = new THREE.MeshStandardMaterial({
    color: 0xebe6dd,
    emissive: 0x2e261c,
    emissiveIntensity: 0.16,
    roughness: 0.42,
    metalness: 0.08,
    side: THREE.DoubleSide
  });
  const warmRibbonLedMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8 });
  const purpleUfoMat = new THREE.MeshStandardMaterial({
    color: 0x4b1d7a,
    emissive: 0x9b4dff,
    emissiveIntensity: 1.45,
    roughness: 0.22,
    side: THREE.DoubleSide
  });
  const purpleRingMat = new THREE.MeshBasicMaterial({ color: 0xd8a8ff });

  // Helper: Organic undulating white travertine floor slab + continuous glowing warm-gold LED contour ribbon!
  function addOrganicRibbonEdge(pts, slabThick = 0.72, ledOffsetY = -0.14) {
    const curve = new THREE.CatmullRomCurve3(pts);
    // Thick sculptural travertine fascia band
    const band = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, slabThick * 0.55, 8, false), travertineMat);
    band.scale.set(1, 0.75, 1);
    vg.add(band);
    // Continuous razor-sharp warm-gold LED light line tracing the exact curve!
    const ledPts = pts.map((p) => new THREE.Vector3(p.x, p.y + ledOffsetY, p.z + 0.18));
    const ledCurve = new THREE.CatmullRomCurve3(ledPts);
    const ledTube = new THREE.Mesh(new THREE.TubeGeometry(ledCurve, 64, 0.075, 6, false), warmRibbonLedMat);
    vg.add(ledTube);
  }

  // Front Stone Pool Deck + Infinity Reflecting Pool (18m x 7.6m) + FLOATING STONE FIRE-BOWL!
  const patioDeck = new THREE.Mesh(new THREE.BoxGeometry(34.0, 0.18, 16.5), new THREE.MeshStandardMaterial({ color: 0x8f8c86, roughness: 0.68 }));
  patioDeck.position.set(0, 0.12, hD + 7.2);
  vg.add(patioDeck);

  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.24, 8.2), travertineMat);
  poolRim.position.set(2.2, 0.16, hD + 8.6);
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(19.0, 7.6), poolWaterMat);
  poolWater.rotation.x = -Math.PI * 0.5;
  poolWater.position.set(2.2, 0.30, hD + 8.6);
  vg.add(poolRim, poolWater);

  // Iconic Sculptural Floating Concrete Fire-Bowl right on the right side of the pool (exact match to photo!)
  const bowlGrp = new THREE.Group();
  bowlGrp.position.set(8.6, 0.55, hD + 7.6);
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 20, 12, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48),
    new THREE.MeshStandardMaterial({ color: 0x5c5b59, roughness: 0.72, side: THREE.DoubleSide })
  );
  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.05, 8), new THREE.MeshBasicMaterial({ color: 0xffb833 }));
  flameCore.position.y = 0.48;
  const flameGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c24, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  flameGlow.position.y = 0.52;
  bowlGrp.add(bowl, flameCore, flameGlow);
  vg.add(bowlGrp);

  // 2 Sleek Low Poolside Sun Loungers on the left poolside deck (exact match to photo!)
  for (let i = 0; i < 2; i++) {
    const lxOff = -6.8 + i * 2.1;
    const ch = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, 2.35), sofaCreamMat);
    ch.position.set(lxOff, 0.38, hD + 7.8);
    ch.rotation.y = 0.25;
    vg.add(ch);
  }

  // Grand Wide Front Granite Entry Stairs climbing into 1F (x in [-4..+4])
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.24, 0.56), warmMarbleMat);
    step.position.set(0, 0.24 + s * 0.22, hD + 2.4 - s * 0.48);
    vg.add(step);
  }

  // ── SIGNATURE ORGANIC SCULPTURAL EXTERIOR SHELL (Matching Photo Curve-for-Curve!) ──
  // 1) Left Sculpted Organic Fluted Tree-Trunk Mega-Pier (rising from ground into the grand sweeping arch!)
  const megaPier = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 1.55, 14.8, 18), travertineMat);
  megaPier.scale.set(1.25, 1, 0.85);
  megaPier.position.set(-8.6, 7.6, hD - 0.8);
  // Sculptural flared capital merging seamlessly into the upper wave ribbon
  const pierCap = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 2.2, 3.6, 20), travertineMat);
  pierCap.scale.set(1.15, 1, 0.72);
  pierCap.position.set(-8.6, 14.8, hD - 0.6);
  vg.add(megaPier, pierCap);

  // 2) Lower-Left Swooping Curved Travertine Ramp-Arch (curving from left 2F overhang right down to poolside!)
  addOrganicRibbonEdge(
    [
      new THREE.Vector3(-15.8, 5.8, hD - 1.2),
      new THREE.Vector3(-12.2, 6.0, hD + 1.2),
      new THREE.Vector3(-8.2, 5.4, hD + 1.8),
      new THREE.Vector3(-5.2, 3.0, hD + 2.4),
      new THREE.Vector3(-3.0, 0.35, hD + 3.2)
    ],
    0.72,
    -0.12
  );

  // 3) Grand Hero S-Wave Organic Travertine Ribbon sweeping across the 3-Story Glass Forest Atrium (y = 15.8m!)
  addOrganicRibbonEdge(
    [
      new THREE.Vector3(-16.2, 6.2, hD - 1.6),
      new THREE.Vector3(-12.6, 12.6, hD + 0.4),
      new THREE.Vector3(-8.4, 16.4, hD + 1.4),
      new THREE.Vector3(-1.5, 15.4, hD + 1.6),
      new THREE.Vector3(6.8, 13.6, hD + 1.2),
      new THREE.Vector3(14.8, 12.4, hD + 0.2),
      new THREE.Vector3(15.2, 12.4, hD - 6.5)
    ],
    1.15,
    -0.2
  );

  // 4) Upper 4F & 5F Undulating Cantilevered Travertine Ribbons with Glowing Warm-Gold Edge Contours!
  addOrganicRibbonEdge(
    [
      new THREE.Vector3(-12.5, 19.6, hD - 1.2),
      new THREE.Vector3(-4.5, 20.6, hD + 0.8),
      new THREE.Vector3(5.5, 20.2, hD + 1.6),
      new THREE.Vector3(14.2, 19.8, hD + 1.4),
      new THREE.Vector3(14.6, 19.8, hD - 5.2)
    ],
    0.85,
    -0.14
  );
  addOrganicRibbonEdge(
    [
      new THREE.Vector3(-11.0, 24.8, hD - 1.4),
      new THREE.Vector3(-2.0, 25.4, hD + 0.6),
      new THREE.Vector3(8.0, 25.2, hD + 1.2),
      new THREE.Vector3(13.6, 24.6, hD - 2.4)
    ],
    0.82,
    -0.14
  );

  // 5) Right-Side Rounded 2F Cantilevered Balcony Slab (matching right wing of photo!)
  addOrganicRibbonEdge(
    [
      new THREE.Vector3(6.2, 6.0, hD + 0.4),
      new THREE.Vector3(11.8, 6.0, hD + 1.6),
      new THREE.Vector3(15.2, 6.0, hD - 1.2),
      new THREE.Vector3(15.2, 6.0, hD - 7.5)
    ],
    0.78,
    -0.12
  );

  // 6) Soaring Panoramic Curved Glass Curtain Wall with 20 Slender Dark-Bronze Vertical Mullions (revealing Indoor Forest!)
  const wallH5 = levels[6].y - levels[1].y;
  const backExt = new THREE.Mesh(new THREE.BoxGeometry(W, wallH5, 0.38), travertineMat);
  backExt.position.set(0, levels[1].y + wallH5 * 0.5, -hD);
  const leftExt = new THREE.Mesh(new THREE.BoxGeometry(0.38, wallH5, D), travertineMat);
  leftExt.position.set(-hW, levels[1].y + wallH5 * 0.5, 0);
  const rightExt = new THREE.Mesh(new THREE.BoxGeometry(0.38, wallH5, D), travertineMat);
  rightExt.position.set(hW, levels[1].y + wallH5 * 0.5, 0);
  const frontGlassUpper = new THREE.Mesh(new THREE.PlaneGeometry(W, wallH5 - 4.5), clearGlassMat);
  frontGlassUpper.position.set(0, levels[2].y + (wallH5 - 4.5) * 0.5, hD - 0.05);
  vg.add(backExt, leftExt, rightExt, frontGlassUpper);

  for (let m = 0; m <= 18; m++) {
    const mx = -hW + (m / 18) * W;
    const isDoor = Math.abs(mx) < 3.6;
    const mH = isDoor ? wallH5 - 4.4 : wallH5;
    const mY = isDoor ? levels[2].y + mH * 0.5 : levels[1].y + mH * 0.5;
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.14, mH, 0.22), darkFrameMat);
    mull.position.set(mx, mY, hD + 0.05);
    vg.add(mull);
  }

  // Hero Tall Glass-Atrium Tropical Trees visible straight through the soaring 1F–3F front glass (exact match to photo!)
  const atriumTrunkMat = new THREE.MeshStandardMaterial({ color: 0x523b2a, roughness: 0.9 });
  const atriumLeafMat = new THREE.MeshStandardMaterial({
    color: 0x2d7838,
    emissive: 0x16381a,
    emissiveIntensity: 0.35,
    roughness: 0.78
  });
  for (const [ax, az, ah, cr] of [[-1.6, hD - 2.6, 12.6, 2.8], [2.4, hD - 3.2, 11.4, 2.5], [5.2, hD - 2.4, 9.8, 2.1]]) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, ah * 0.7, 7), atriumTrunkMat);
    tr.position.set(ax, levels[1].y + ah * 0.35, az);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), atriumLeafMat);
    crown.scale.set(1.2, 0.85, 1.1);
    crown.position.set(ax, levels[1].y + ah * 0.78, az);
    vg.add(tr, crown);
  }

  // =========================================================================
  // LEVEL B1 (-5.20m): 柏林风地下夜店 (BERLIN-STYLE NIGHTCLUB + DARK ROOM!)
  // =========================================================================
  {
    const y = levels[0].y;
    const b1H = 5.4;
    const b1Floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.25, D), concreteMat);
    b1Floor.position.set(0, y - 0.12, 0);
    const b1Ceil = new THREE.Mesh(new THREE.BoxGeometry(W, 0.25, D), concreteMat);
    b1Ceil.position.set(0, y + b1H, 0);
    const b1Back = new THREE.Mesh(new THREE.BoxGeometry(W, b1H, 0.4), concreteMat);
    b1Back.position.set(0, y + b1H * 0.5, -hD);
    const b1Front = b1Back.clone();
    b1Front.position.z = hD;
    const b1Left = new THREE.Mesh(new THREE.BoxGeometry(0.4, b1H, D), concreteMat);
    b1Left.position.set(-hW, y + b1H * 0.5, 0);
    const b1Right = b1Left.clone();
    b1Right.position.x = hW;
    vg.add(b1Floor, b1Ceil, b1Back, b1Front, b1Left, b1Right);

    // Graffiti accent wall on left concrete wall
    const graf = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 3.6), new THREE.MeshBasicMaterial({ map: createBerlinGraffitiTexture() }));
    graf.rotation.y = Math.PI * 0.5;
    graf.position.set(-hW + 0.25, y + 2.4, 2.5);
    vg.add(graf);

    // Left: Glowing Berlin Cocktail Bar + Backlit Liquor Arch + 5 Barstools
    const barBack = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.4, 0.45), new THREE.MeshBasicMaterial({ color: 0xd946ef }));
    barBack.position.set(-8.8, y + 1.8, -5.2);
    const barDesk = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.15, 1.2), darkFrameMat);
    barDesk.position.set(-8.8, y + 0.58, -2.6);
    const barNeon = new THREE.Mesh(new THREE.BoxGeometry(7.25, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: 0xff2e97 }));
    barNeon.position.set(-8.8, y + 1.15, -1.98);
    vg.add(barBack, barDesk, barNeon);
    for (let i = 0; i < 5; i++) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.78, 8), darkFrameMat);
      stool.position.set(-11.4 + i * 1.3, y + 0.4, -1.4);
      vg.add(stool);
    }

    // Center: Berlin Dance Floor + Giant Spinning Mirrorball + 6 Magenta/Red/Violet Volumetric Spotlights!
    const mBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xe6f7ff, emissive: 0xff80cc, emissiveIntensity: 0.65, metalness: 0.95, roughness: 0.1 })
    );
    mBall.position.set(-0.5, y + 4.2, 0.5);
    vg.add(mBall);
    const beamGeo = new THREE.ConeGeometry(1.4, 5.2, 10, 1, true);
    const beamCols = [0xff1e7a, 0xa855f7, 0xff1438, 0x38e8ff, 0xff1e7a, 0xd946ef];
    for (let b = 0; b < 6; b++) {
      const bm = new THREE.Mesh(
        beamGeo,
        new THREE.MeshBasicMaterial({
          color: beamCols[b],
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      bm.position.set(-4.2 + b * 1.5, y + 2.6, 0.5);
      bm.rotation.z = (b - 2.5) * 0.22;
      vg.add(bm);
    }
    // Twin Berlin PA Speaker Stacks
    for (const sx of [-4.6, 3.6]) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 1.0), darkFrameMat);
      spk.position.set(sx, y + 1.2, -4.6);
      vg.add(spk);
    }

    // Far-Right: Crimson-Portal Dark Room (暗室!) + Industrial Restroom
    const drPartition = new THREE.Mesh(new THREE.BoxGeometry(0.3, b1H, D - 4), concreteMat);
    drPartition.position.set(8.6, y + b1H * 0.5, -1.5);
    const drPortal = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 2.2), new THREE.MeshBasicMaterial({ color: 0xff1438 }));
    drPortal.position.set(8.6, y + 1.4, 6.2);
    const drGlow = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.1, 8.0), new THREE.MeshBasicMaterial({ color: 0x990b1f }));
    drGlow.position.set(11.4, y + 4.8, 0);
    vg.add(drPartition, drPortal, drGlow);
  }

  // =========================================================================
  // LEVEL 1F (+1.15m): 起居生活层 (SOLID HARDWOOD FLOOR + PURE WHITE CEILING!)
  // =========================================================================
  {
    const y = levels[1].y;
    const f1Floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.22, D), hardwoodMat);
    f1Floor.position.set(0, y - 0.11, 0);
    const f1Ceil = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, D - 0.4), pureWhiteCeilMat);
    f1Ceil.rotation.x = Math.PI * 0.5;
    f1Ceil.position.set(0, levels[2].y - 0.22, 0);
    vg.add(f1Floor, f1Ceil);

    // Living Room (Center-Left: L-shaped cream sofa, rug, marble coffee table, arched floor lamp)
    const rug1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.04, 5.2), new THREE.MeshStandardMaterial({ color: 0xd6cab8, roughness: 0.95 }));
    rug1.position.set(-5.8, y + 0.02, 1.4);
    const s1A = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.78, 1.2), sofaCreamMat);
    s1A.position.set(-5.8, y + 0.39, -0.4);
    const s1B = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.78, 3.2), sofaCreamMat);
    s1B.position.set(-3.9, y + 0.39, 1.1);
    const cTbl = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 1.25), warmMarbleMat);
    cTbl.position.set(-6.1, y + 0.22, 1.7);
    vg.add(rug1, s1A, s1B, cTbl);

    // Dining Room (Center: Long Walnut Dining Table + 6 Chairs)
    const dTbl = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.65), teakMat);
    dTbl.position.set(1.6, y + 0.82, 1.5);
    const dBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.78, 0.65), darkFrameMat);
    dBase.position.set(1.6, y + 0.39, 1.5);
    vg.add(dTbl, dBase);
    for (const sz of [0.35, 2.65]) {
      for (const sx of [0.1, 1.6, 3.1]) {
        const ch = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 0.65), sofaCreamMat);
        ch.position.set(sx, y + 0.36, sz);
        vg.add(ch);
      }
    }

    // Open Island Kitchen (Right: Marble Island Counter + Cabinets)
    const kIsland = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.98, 5.4), warmMarbleMat);
    kIsland.position.set(7.4, y + 0.49, 0.5);
    const kBack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.8, 7.6), teakMat);
    kBack.position.set(10.6, y + 1.4, 0.5);
    vg.add(kIsland, kBack);

    addPlant(-11.8, y, 6.2, 1.2);
    addPlant(-11.8, y, -4.5, 1.1);
    addPlant(5.2, y, 6.4, 1.1);
  }

  // =========================================================================
  // LEVEL 2F (+6.05m): 卧室层 A (BEDROOM 1 + READING LOUNGE + BATHROOM + BEDROOM 2)
  // =========================================================================
  {
    const y = levels[2].y;
    const f2Slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.26, D), warmMarbleMat);
    f2Slab.position.set(0, y - 0.13, 0);
    vg.add(f2Slab);

    addKingBed(-10.2, y, 0.8, oliveBlanketMat); // Bedroom 1 (Left)
    addKingBed(10.2, y, 0.8, sofaCreamMat);     // Bedroom 2 (Right)
    addBathroom(3.8, y, 1.2);                   // Luxury Marble Bathroom (Center-Right)

    // Reading Lounge (Center-Left: Floor-to-ceiling walnut bookcase + leather armchair + globe lamp!)
    const bookcase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 0.55), teakMat);
    bookcase.position.set(-4.0, y + 1.8, -4.2);
    const armChair = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.88, 1.15), leatherMat);
    armChair.position.set(-4.4, y + 0.44, 0.4);
    armChair.rotation.y = 0.4;
    const rLamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), warmLedMat);
    rLamp.position.set(-5.4, y + 1.65, -0.4);
    vg.add(bookcase, armChair, rLamp);
    addPlant(-12.5, y, 6.5, 1.0);
    addPlant(12.5, y, 6.5, 1.0);
  }

  // =========================================================================
  // LEVEL 3F (+10.95m): 室内森林花园层 (FULL-FLOOR INDOOR BOTANICAL FOREST!)
  // =========================================================================
  {
    const y = levels[3].y;
    const f3Slab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.28, D + 0.6), whiteMat);
    f3Slab.position.set(0, y - 0.14, 0);
    const f3Grass = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 0.1, D - 0.4), new THREE.MeshStandardMaterial({ color: 0x2a6933, roughness: 0.92 }));
    f3Grass.position.set(0, y + 0.05, 0);
    vg.add(f3Slab, f3Grass);

    // Winding Natural Stepping-Stone Garden Path weaving across the entire 3F Indoor Forest!
    for (let i = 0; i < 14; i++) {
      const u = i / 13;
      const sx = -10.5 + u * 21.0;
      const sz = Math.sin(u * Math.PI * 2.2) * 3.4 + 1.4;
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.12, 8), warmMarbleMat);
      stone.position.set(sx, y + 0.1, sz);
      vg.add(stone);
    }

    // Left: Curved Sunken Circular Garden Sofa & Glowing Firepit Coffee Table!
    const fSofa = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.55, 8, 20, Math.PI * 1.25), sofaCreamMat);
    fSofa.rotation.x = Math.PI * 0.5;
    fSofa.rotation.z = 0.6;
    fSofa.position.set(-9.4, y + 0.55, 2.2);
    const fFire = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.48, 14), darkFrameMat);
    fFire.position.set(-9.4, y + 0.34, 2.2);
    const fFlame = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), warmLedMat);
    fFlame.position.set(-9.4, y + 0.68, 2.2);
    vg.add(fSofa, fFire, fFlame);

    // Right: Hanging Wicker Egg Chair (吊篮秋千!)
    const eggStand = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 6, 18, Math.PI * 1.3), teakMat);
    eggStand.position.set(9.8, y + 1.35, 2.5);
    const eggBasket = new THREE.Mesh(new THREE.SphereGeometry(0.78, 12, 10), sofaCreamMat);
    eggBasket.scale.set(0.85, 1.15, 0.8);
    eggBasket.position.set(9.8, y + 1.15, 2.5);
    vg.add(eggStand, eggBasket);

    // 2 Giant Overarching Indoor Canopy Trees + 8 Multi-Species Botanical Trees + 24 Seasonal Flowers!
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4432, roughness: 0.9 });
    const canopyCols = [0x267336, 0x3b8c47, 0xff7eb3, 0xe6a832, 0xd64545];
    const forestTrees = [
      [-5.2, -1.8, 4.2, 2.6, 0], [5.8, -1.6, 4.3, 2.7, 1], // 2 Hero giant overarching canopy trees!
      [-11.8, -4.5, 3.4, 1.5, 2], [-11.5, 5.8, 3.2, 1.4, 1], [-1.5, -5.2, 3.5, 1.6, 3],
      [2.2, 5.8, 3.1, 1.4, 0], [11.8, -4.2, 3.5, 1.6, 4], [11.6, 6.2, 3.2, 1.4, 2]
    ];
    for (const [tx, tz, th, crR, cIdx] of forestTrees) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, th * 0.65, 7), trunkMat);
      tr.position.set(tx, y + th * 0.32, tz);
      const cr = new THREE.Mesh(
        new THREE.DodecahedronGeometry(crR, 1),
        new THREE.MeshStandardMaterial({ color: canopyCols[cIdx], roughness: 0.82 })
      );
      cr.scale.set(1.25, 0.72, 1.25);
      cr.position.set(tx, y + th * 0.78, tz);
      vg.add(tr, cr);
    }
    const flCols = [0xff5ca8, 0xfff0f5, 0xffd166, 0xc084fc, 0x34d399];
    for (let i = 0; i < 24; i++) {
      const fx = -12.5 + (i % 8) * 3.5;
      const fz = -6.2 + Math.floor(i / 8) * 6.0;
      const fl = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.38, 0),
        new THREE.MeshStandardMaterial({ color: flCols[i % flCols.length], emissive: flCols[i % flCols.length], emissiveIntensity: 0.25 })
      );
      fl.position.set(fx, y + 0.42, fz);
      vg.add(fl);
    }
  }

  // =========================================================================
  // LEVEL 4F (+15.85m): 卧室层 B (BEDROOM 3 + BATHROOM + BEDROOM 4 + WALK-IN CLOSET)
  // =========================================================================
  {
    const y = levels[4].y;
    const f4Slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.26, D), warmMarbleMat);
    f4Slab.position.set(0, y - 0.13, 0);
    vg.add(f4Slab);

    addKingBed(-10.2, y, 0.8, sofaCreamMat);   // Bedroom 3 (Left)
    addBathroom(-3.8, y, 1.2);                 // Marble Bathroom (Center-Left)
    addKingBed(4.4, y, 0.8, oliveBlanketMat);  // Bedroom 4 (Center-Right)

    // Far-Right: Glowing Walk-In Dressing & Storage Room (更衣/收纳间!)
    for (const wz of [-4.6, 5.2]) {
      const ward = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.4, 0.75), teakMat);
      ward.position.set(11.0, y + 1.7, wz);
      const wLed = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.08), warmLedMat);
      wLed.position.set(11.0, y + 3.2, wz + (wz < 0 ? 0.4 : -0.4));
      vg.add(ward, wLed);
    }
    const dressIsland = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.92, 2.8), warmMarbleMat);
    dressIsland.position.set(11.0, y + 0.46, 0.4);
    vg.add(dressIsland);
  }

  // =========================================================================
  // LEVEL 5F (+20.75m): 休闲创作层 (HOME CINEMA + RECORDING STUDIO + PANTRY/BAR!)
  // =========================================================================
  {
    const y = levels[5].y;
    const f5Slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.26, D), warmMarbleMat);
    f5Slab.position.set(0, y - 0.13, 0);
    vg.add(f5Slab);

    // Left: Home Cinema Media Lounge (Giant Curved U-Shaped White Sofa + Glowing 4K Movie Screen!)
    const cineScreen = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.4), new THREE.MeshBasicMaterial({ color: 0x9ec5ff }));
    cineScreen.rotation.y = Math.PI * 0.5;
    cineScreen.position.set(-hW + 0.35, y + 2.2, 0.8);
    const uSofa = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.65, 8, 22, Math.PI * 1.15), sofaCreamMat);
    uSofa.rotation.x = Math.PI * 0.5;
    uSofa.rotation.z = -Math.PI * 0.58;
    uSofa.position.set(-7.6, y + 0.58, 0.8);
    const uTable = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.42, 16), warmMarbleMat);
    uTable.position.set(-8.2, y + 0.22, 0.8);
    vg.add(cineScreen, uSofa, uTable);

    // Center-Right: Creative Music / Recording Studio (Dual-Monitor Desk + Synth + Speakers!)
    const sDesk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.86, 1.35), teakMat);
    sDesk.position.set(4.6, y + 0.43, -2.2);
    const sMon = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 0.1), new THREE.MeshBasicMaterial({ color: 0x38e8ff }));
    sMon.position.set(4.6, y + 1.35, -2.5);
    const sChair = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.1, 0.85), darkFrameMat);
    sChair.position.set(4.6, y + 0.55, -0.5);
    vg.add(sDesk, sMon, sChair);

    // Far-Right: Pantry & Light Cocktail Bar (茶水吧/轻酒吧)
    const pBar = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.05, 1.1), teakMat);
    pBar.position.set(10.8, y + 0.52, 2.0);
    const pShelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.4, 0.35), warmLedMat);
    pShelf.position.set(10.8, y + 1.9, -2.5);
    vg.add(pBar, pShelf);
  }

  // =========================================================================
  // LEVEL ROOF (+25.65m): 屋顶 DJ 派对露台 (DJ BOOTH + RGB DANCE FLOOR + FIREPIT LOUNGE + BAR + CRYSTAL CHANDELIERS!)
  // =========================================================================
  {
    const y = levels[6].y;
    const rSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.34, D + 0.6), whiteMat);
    rSlab.position.set(0, y - 0.17, 0);
    const rFloor = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, D - 0.2), teakMat);
    rFloor.rotation.x = -Math.PI * 0.5;
    rFloor.position.set(0, y + 0.02, 0);
    vg.add(rSlab, rFloor);

    // Full Perimeter Frameless Glass Safety Balustrade + Warm Champagne LED Halo!
    const railF = new THREE.Mesh(new THREE.BoxGeometry(W, 1.12, 0.1), clearGlassMat);
    railF.position.set(0, y + 0.58, hD);
    const railB = railF.clone();
    railB.position.z = -hD;
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.12, D), clearGlassMat);
    railL.position.set(-hW, y + 0.58, 0);
    const railR = railL.clone();
    railR.position.x = hW;
    vg.add(railF, railB, railL, railR);

    // Center: Glowing RGB LED Dance Floor + Pro Rooftop DJ Booth & Twin PA Speaker Stacks!
    const danceFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 7.6),
      new THREE.MeshBasicMaterial({ map: createDanceFloorTexture() })
    );
    danceFloor.rotation.x = -Math.PI * 0.5;
    danceFloor.position.set(0, y + 0.06, 2.2);
    const djBooth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.25, 1.65), darkFrameMat);
    djBooth.position.set(0, y + 0.62, -4.4);
    const djDeckGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.85), new THREE.MeshBasicMaterial({ color: 0xff3b9a }));
    djDeckGlow.position.set(0, y + 0.68, -3.55);
    for (const sx of [-3.6, 3.6]) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.6, 1.05), darkFrameMat);
      spk.position.set(sx, y + 1.3, -4.4);
      vg.add(spk);
    }
    vg.add(danceFloor, djBooth, djDeckGlow);

    // Left: Curved Rooftop Lounge Sofa circling a Glowing Firepit!
    const rSofa = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.62, 8, 22, Math.PI * 1.3), sofaCreamMat);
    rSofa.rotation.x = Math.PI * 0.5;
    rSofa.rotation.z = 0.5;
    rSofa.position.set(-9.4, y + 0.56, 0.6);
    const rFire = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.5, 14), darkFrameMat);
    rFire.position.set(-9.4, y + 0.35, 0.6);
    const rFlame = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), warmLedMat);
    rFlame.position.set(-9.4, y + 0.72, 0.6);
    vg.add(rSofa, rFire, rFlame);

    // Right: Curved Rooftop Cocktail Bar + Resort Parasol + Sun Lounger!
    const rBar = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.52, 8, 18, Math.PI), teakMat);
    rBar.rotation.x = Math.PI * 0.5;
    rBar.rotation.z = Math.PI;
    rBar.position.set(9.4, y + 0.58, -1.8);
    const rParaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.8, 6), whiteMat);
    rParaPole.position.set(10.8, y + 1.4, 4.8);
    const rParaTop = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.55, 8), whiteMat);
    rParaTop.position.set(10.8, y + 2.8, 4.8);
    vg.add(rBar, rParaPole, rParaTop);

    // ICONIC FLOATING OVAL UFO ROOFTOP CANOPY WITH GLOWING PURPLE DJ CEILING & WARM-GOLD RIM RING! (Exact top of photo!)
    const ufoY = y + 4.85;
    const ufoOuter = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 12.2, 0.72, 36), travertineMat);
    ufoOuter.scale.set(1.12, 1, 0.74);
    ufoOuter.position.set(1.8, ufoY, 0);
    const ufoPurpleCeil = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 10.8, 0.14, 36), purpleUfoMat);
    ufoPurpleCeil.scale.set(1.1, 1, 0.72);
    ufoPurpleCeil.position.set(1.8, ufoY - 0.36, 0);
    const ufoGoldRim = new THREE.Mesh(new THREE.TorusGeometry(11.7, 0.11, 8, 48), warmRibbonLedMat);
    ufoGoldRim.rotation.x = Math.PI * 0.5;
    ufoGoldRim.scale.set(1.12, 0.74, 1);
    ufoGoldRim.position.set(1.8, ufoY - 0.24, 0);
    const ufoPurpleRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.09, 6, 36), purpleRingMat);
    ufoPurpleRing.rotation.x = Math.PI * 0.5;
    ufoPurpleRing.scale.set(1.1, 0.72, 1);
    ufoPurpleRing.position.set(1.8, ufoY - 0.44, 0);
    vg.add(ufoOuter, ufoPurpleCeil, ufoGoldRim, ufoPurpleRing);

    // Slender sculptural support columns holding the floating oval UFO rooftop canopy!
    for (const [cxOff, czOff] of [[-7.2, -3.5], [10.4, -3.5], [10.8, 3.8], [-6.8, 3.8]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.85, 10), darkFrameMat);
      col.position.set(cxOff, y + 2.42, czOff);
      vg.add(col);
    }

    // 3 Multi-Tier Glowing Crystal Halo Chandeliers + Starlight Fairy Lights under the purple-lit oval canopy!
    for (const [cxOff, czOff, bigR] of [[-4.8, 0, 1.5], [1.8, 0.8, 1.85], [7.8, 0, 1.5]]) {
      const ch = new THREE.Group();
      ch.position.set(cxOff, y + 3.85, czOff);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(bigR, 0.08, 8, 28), crystalGlowMat);
      r1.rotation.x = Math.PI * 0.5;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(bigR * 0.62, 0.06, 8, 22), crystalGlowMat);
      r2.rotation.x = Math.PI * 0.5;
      r2.position.y = -0.45;
      ch.add(r1, r2);
      vg.add(ch);
    }
    addPlant(-12.8, y, 7.6, 1.3);
    addPlant(12.8, y, 7.6, 1.3);
    addPlant(-12.8, y, -7.6, 1.3);
    addPlant(12.8, y, -7.6, 1.3);
  }

  // =========================================================================
  // CENTRAL PANORAMIC GLASS HOME ELEVATOR SHAFT (B1 <-> 1F <-> 2F <-> 3F <-> 4F <-> 5F <-> ROOF!)
  // =========================================================================
  const elevX = 0;
  const elevZ = -5.8;
  const shaftH = levels[6].y - levels[0].y + 3.2;
  const shaftMidY = (levels[6].y + levels[0].y) * 0.5 + 1.4;
  const shaftGlass = new THREE.Mesh(new THREE.BoxGeometry(3.2, shaftH, 3.2), clearGlassMat);
  shaftGlass.position.set(elevX, shaftMidY, elevZ);
  for (const sx of [-1.6, 1.6]) {
    for (const sz of [-1.6, 1.6]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, shaftH, 6), goldMat);
      post.position.set(elevX + sx, shaftMidY, elevZ + sz);
      vg.add(post);
    }
  }
  const jrElevCab = new THREE.Group();
  jrElevCab.position.set(elevX, levels[1].y, elevZ);
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 2.9), darkFrameMat);
  const cabCeil = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 2.9), goldMat);
  cabCeil.position.y = 3.0;
  const cabLight = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 2.2), warmLedMat);
  cabLight.position.y = 2.88;
  jrElevCab.add(cabFloor, cabCeil, cabLight);
  vg.add(shaftGlass, jrElevCab);

  // Illuminated "J&R Residence" Monument Plaque at Poolside Entrance!
  const jrPlaque = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.45, 0.32), darkFrameMat);
  jrPlaque.position.set(6.8, 0.95, hD + 4.4);
  jrPlaque.rotation.y = -0.15;
  const jrFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.15, 1.22),
    new THREE.MeshBasicMaterial({ map: createJRPlaqueTexture() })
  );
  jrFace.position.set(0, 0.03, 0.18);
  jrPlaque.add(jrFace);
  vg.add(jrPlaque);

  parentGroup.add(vg);

  // Hollow Walk-In Perimeter Wall Colliders (Front 1F center doorway x in [-590..-582] is 100% OPEN!)
  const wCx = worldCx + lx;
  const wCz = worldCz + lz;
  registerCollider(wCx, wCz + hD, hW, 0.5, 34.0, GROUND_Y - 6.0);       // South back wall
  registerCollider(wCx - hW, wCz, 0.5, hD, 34.0, GROUND_Y - 6.0);       // West side wall
  registerCollider(wCx + hW, wCz, 0.5, hD, 34.0, GROUND_Y - 6.0);       // East side wall
  registerCollider(wCx, wCz - hD, hW, 0.5, 29.0, GROUND_Y + 5.2);       // Upper front safety glass (2F–ROOF)
  registerCollider(wCx, wCz - hD, hW, 0.5, 5.4, GROUND_Y - 6.0);        // B1 front wall

  return { elevCab: jrElevCab };
}
