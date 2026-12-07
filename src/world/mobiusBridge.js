import * as THREE from 'three';
import { GROUND_Y, WATER_Y, MOBIUS_BRIDGE, getMobiusBridgeHeight } from './config.js';
import { createRoadTexture } from './textures.js';

/**
 * Möbius Halo Bridge (莫比乌斯星环大桥 · Northern Huangpu River Signature Landmark)
 * Spans Puxi North Bund <-> Pudong North Lujiazui at z = -515 (just north of Lujiazui Miami Beach & W Shanghai!)
 *
 * Architectural Highlights:
 *   - 570m smooth drivable & walkable arched bridge deck (x in [-155..+415], peak y = 28.0m)
 *   - Twin asymmetric intertwining pure-white 3D Möbius steel arches soaring 78m above Huangpu River
 *   - Dynamic Aurora Gradient LED light ribbons flowing along both arches & deck edges
 *   - Suspended 37m-diameter tilted Panoramic Glass Sky Halo Ring floating at the heart of the crossing arches
 *   - Dual cantilevered mid-river elliptical glass viewing balconies & sculptural V-shaped river piers
 */
export function buildMobiusBridge(scene) {
  const group = new THREE.Group();
  group.name = 'MobiusHaloBridge';

  const bz = MOBIUS_BRIDGE.z;
  const xStart = MOBIUS_BRIDGE.xStart;
  const xEnd = MOBIUS_BRIDGE.xEnd;
  const cx = MOBIUS_BRIDGE.cx;

  // Shared high-craft materials
  const pearlWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7fc,
    roughness: 0.24,
    metalness: 0.32
  });
  const concreteUnderMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ee,
    roughness: 0.52,
    metalness: 0.18
  });
  const glassRailMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.22,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide
  });
  const skywalkGlassMat = new THREE.MeshStandardMaterial({
    color: 0x99f6e4,
    emissive: 0x0d9488,
    emissiveIntensity: 0.28,
    roughness: 0.12,
    metalness: 0.2,
    transparent: true,
    opacity: 0.56,
    side: THREE.DoubleSide
  });
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.28,
    metalness: 0.82
  });

  // Dynamic Aurora LED Materials (smoothly animated hue cycling in update()!)
  const auroraMatA = new THREE.MeshStandardMaterial({
    color: 0x22f5e6,
    emissive: 0x22f5e6,
    emissiveIntensity: 2.0,
    roughness: 0.2
  });
  const auroraMatB = new THREE.MeshStandardMaterial({
    color: 0xff4fa3,
    emissive: 0xff4fa3,
    emissiveIntensity: 2.0,
    roughness: 0.2
  });
  const haloGoldMat = new THREE.MeshStandardMaterial({
    color: 0xffe066,
    emissive: 0xffc83d,
    emissiveIntensity: 1.8,
    roughness: 0.22
  });

  // =========================================================================
  // 1. DRIVABLE ARCHED ROADWAY DECK, AERODYNAMIC BOX GIRDER & GLASS SKYWALKS
  // =========================================================================
  const roadTex = createRoadTexture();
  roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping;
  roadTex.repeat.set(1, 24);
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.72,
    metalness: 0.08
  });

  const segs = 72;
  const roadHalfW = 10.6;
  const walkOuterW = 14.2;

  function buildRibbon(zMinOff, zMaxOff, yOff, mat, uvScaleX = 1) {
    const pos = [];
    const uvs = [];
    const idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = xStart + t * (xEnd - xStart);
      const y = getMobiusBridgeHeight(x, bz) + yOff;
      pos.push(x, y, bz + zMinOff);
      pos.push(x, y, bz + zMaxOff);
      uvs.push(0, t * uvScaleX);
      uvs.push(1, t * uvScaleX);
      if (i < segs) {
        const b = i * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.receiveShadow = true;
    return m;
  }

  // Main 4-lane asphalt roadway surface
  group.add(buildRibbon(-roadHalfW, roadHalfW, 0.02, roadMat, 1));
  // White aerodynamic box-girder underside & side fascias
  group.add(buildRibbon(-walkOuterW, walkOuterW, -1.65, concreteUnderMat, 1));

  // Side vertical girder skirts + glass wind-deflector parapets + wavy glass pedestrian skywalks
  for (const s of [-1, 1]) {
    // Translucent glass pedestrian skywalk along both flanks of the bridge
    group.add(
      buildRibbon(
        s > 0 ? roadHalfW : -walkOuterW,
        s > 0 ? walkOuterW : -roadHalfW,
        0.16,
        skywalkGlassMat,
        1
      )
    );

    // Side edge fascia & glass parapet wall
    const skirtPos = [];
    const railPos = [];
    const edgeIdx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = xStart + t * (xEnd - xStart);
      const y = getMobiusBridgeHeight(x, bz);
      const zEdge = bz + s * walkOuterW;
      skirtPos.push(x, y - 1.65, zEdge, x, y + 0.18, zEdge);
      railPos.push(x, y + 0.18, zEdge, x, y + 1.55, zEdge);
      if (i < segs) {
        const b = i * 2;
        edgeIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      }
    }
    const skirtGeo = new THREE.BufferGeometry();
    skirtGeo.setAttribute('position', new THREE.Float32BufferAttribute(skirtPos, 3));
    skirtGeo.setIndex(edgeIdx);
    skirtGeo.computeVertexNormals();
    const skirtMat = new THREE.MeshStandardMaterial({
      color: 0xf4f7fc,
      roughness: 0.3,
      metalness: 0.25,
      side: THREE.DoubleSide
    });
    group.add(new THREE.Mesh(skirtGeo, skirtMat));

    const railGeo = new THREE.BufferGeometry();
    railGeo.setAttribute('position', new THREE.Float32BufferAttribute(railPos, 3));
    railGeo.setIndex(edgeIdx);
    railGeo.computeVertexNormals();
    group.add(new THREE.Mesh(railGeo, glassRailMat));

    // Continuous glowing Aurora LED tube tracing the bridge deck edge!
    const ledPts = [];
    for (let i = 0; i <= 36; i++) {
      const x = xStart + (i / 36) * (xEnd - xStart);
      const y = getMobiusBridgeHeight(x, bz) - 0.15;
      ledPts.push(new THREE.Vector3(x, y, bz + s * (walkOuterW + 0.22)));
    }
    const ledCurve = new THREE.CatmullRomCurve3(ledPts);
    const ledTube = new THREE.Mesh(
      new THREE.TubeGeometry(ledCurve, 64, 0.24, 6, false),
      s > 0 ? auroraMatA : auroraMatB
    );
    group.add(ledTube);
  }

  // =========================================================================
  // 2. TWIN ASYMMETRIC INTERTWINING 3D MÖBIUS STEEL ARCHES (78m PEAK!)
  // =========================================================================
  function buildMobiusArch(dirSign, neonMat) {
    const pts = [];
    const ledPts = [];
    const steps = 40;
    const archStart = -28;
    const archEnd = 288;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = archStart + u * (archEnd - archStart);
      // Graceful soaring arch profile peaking at 78m above water!
      const rise = Math.pow(Math.sin(u * Math.PI), 0.92);
      const y = WATER_Y + 2.0 + rise * 76.0;
      // 3D Möbius figure-S lateral twist: starts on one flank, crosses over centerline, sweeps to opposite side & returns!
      const lateralTwist = dirSign * (18.0 * Math.cos(u * Math.PI) + 12.5 * Math.sin(u * Math.PI * 2));
      const z = bz + lateralTwist;
      pts.push(new THREE.Vector3(x, y, z));
      ledPts.push(new THREE.Vector3(x, y - 2.25, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const archMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 84, 2.05, 12, false), pearlWhiteMat);
    archMesh.castShadow = true;
    group.add(archMesh);

    // Glowing Aurora LED Spine Ribbon hugging the underside of the Möbius arch
    const ledCurve = new THREE.CatmullRomCurve3(ledPts);
    const ledMesh = new THREE.Mesh(new THREE.TubeGeometry(ledCurve, 84, 0.42, 8, false), neonMat);
    group.add(ledMesh);

    // 15 Taut Steel Suspender Cables connecting this Möbius arch down to the bridge deck!
    for (let k = 2; k <= 16; k++) {
      const u = k / 18;
      const pTop = curve.getPoint(u);
      const deckY = getMobiusBridgeHeight(pTop.x, bz);
      if (deckY === null) continue;
      const deckZ = bz + (pTop.z >= bz ? walkOuterW - 0.6 : -(walkOuterW - 0.6));
      const pBot = new THREE.Vector3(pTop.x, deckY + 0.1, deckZ);
      const len = pTop.distanceTo(pBot);
      const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, len, 6), cableMat);
      cab.position.copy(pTop).add(pBot).multiplyScalar(0.5);
      cab.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pTop.clone().sub(pBot).normalize());
      group.add(cab);
    }

    return curve;
  }

  const archCurveA = buildMobiusArch(1, auroraMatA);
  const archCurveB = buildMobiusArch(-1, auroraMatB);

  // =========================================================================
  // 3. SUSPENDED PANORAMIC GLASS SKY HALO RING (悬吊全景空中观景星环!)
  // =========================================================================
  const skyHalo = new THREE.Group();
  skyHalo.position.set(cx, 45.5, bz);
  skyHalo.rotation.x = 0.22; // Elegantly tilted toward Lujiazui Beach & The Bund!
  skyHalo.rotation.z = -0.06;

  // Outer sculptural pearl-white structural torus (37m diameter!)
  const haloOuter = new THREE.Mesh(new THREE.TorusGeometry(18.5, 1.15, 14, 48), pearlWhiteMat);
  haloOuter.rotation.x = Math.PI * 0.5;
  skyHalo.add(haloOuter);

  // Inner structural ring
  const haloInner = new THREE.Mesh(new THREE.TorusGeometry(13.2, 0.65, 12, 48), pearlWhiteMat);
  haloInner.rotation.x = Math.PI * 0.5;
  skyHalo.add(haloInner);

  // Transparent luminous glass observation deck floor inside the Sky Ring
  const haloGlass = new THREE.Mesh(new THREE.RingGeometry(13.3, 18.2, 48), skywalkGlassMat);
  haloGlass.rotation.x = -Math.PI * 0.5;
  skyHalo.add(haloGlass);

  // Double glowing Aurora & Champagne-Gold Halo Rim Rings
  const haloGlowTop = new THREE.Mesh(new THREE.TorusGeometry(18.9, 0.32, 8, 48), haloGoldMat);
  haloGlowTop.rotation.x = Math.PI * 0.5;
  haloGlowTop.position.y = 0.75;
  skyHalo.add(haloGlowTop);

  const haloGlowBot = new THREE.Mesh(new THREE.TorusGeometry(18.9, 0.34, 8, 48), auroraMatA);
  haloGlowBot.rotation.x = Math.PI * 0.5;
  haloGlowBot.position.y = -0.75;
  skyHalo.add(haloGlowBot);

  // 8 Tension cables tethering the Sky Halo Ring up to the twin crossing Möbius arches!
  const archApexA = archCurveA.getPoint(0.5);
  const archApexB = archCurveB.getPoint(0.5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const localRingPt = new THREE.Vector3(Math.cos(a) * 18.0, 0.5, Math.sin(a) * 18.0);
    localRingPt.applyEuler(skyHalo.rotation).add(skyHalo.position);
    const anchor = i % 2 === 0 ? archApexA : archApexB;
    const len = localRingPt.distanceTo(anchor);
    const tether = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, len, 6), cableMat);
    tether.position.copy(localRingPt).add(anchor).multiplyScalar(0.5);
    tether.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), anchor.clone().sub(localRingPt).normalize());
    group.add(tether);
  }
  group.add(skyHalo);

  // =========================================================================
  // 4. CANTILEVERED MID-RIVER GLASS VIEWING BALCONIES & V-SHAPED RIVER PIERS
  // =========================================================================
  const midY = getMobiusBridgeHeight(cx, bz);
  for (const s of [-1, 1]) {
    const balc = new THREE.Group();
    balc.position.set(cx, midY + 0.16, bz + s * (walkOuterW + 2.8));
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.2, 0.55, 24), pearlWhiteMat);
    pad.scale.set(1.6, 1.0, 0.72);
    balc.add(pad);
    const glassFloor = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 0.12, 24), skywalkGlassMat);
    glassFloor.scale.set(1.5, 1.0, 0.65);
    glassFloor.position.y = 0.28;
    balc.add(glassFloor);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.22, 8, 32), s > 0 ? auroraMatA : auroraMatB);
    rim.rotation.x = Math.PI * 0.5;
    rim.scale.set(1.55, 0.68, 1.0);
    rim.position.y = 0.1;
    balc.add(rim);
    group.add(balc);
  }

  // Sculptural V-Shaped River Bank Piers (x = 16 Puxi, x = 244 Pudong) + glowing waterline rings
  for (const px of [16, 244]) {
    const py = getMobiusBridgeHeight(px, bz) - 1.5;
    const h = py - WATER_Y;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.8, 3.2, 18), pearlWhiteMat);
    base.position.set(px, WATER_Y + 1.4, bz);
    group.add(base);

    const waterRing = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.26, 8, 28), auroraMatA);
    waterRing.rotation.x = Math.PI * 0.5;
    waterRing.position.set(px, WATER_Y + 2.8, bz);
    group.add(waterRing);

    for (const sz of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 2.4), pearlWhiteMat);
      strut.position.set(px, WATER_Y + h * 0.5 + 1.2, bz + sz * 6.5);
      strut.rotation.x = -sz * 0.34;
      group.add(strut);
    }
  }

  // =========================================================================
  // 5. APPROACH GATEWAY PORTAL SIGNS (Puxi @ x=-108, Pudong @ x=+368)
  // =========================================================================
  function makeBridgeSignTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 112;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0d1528';
    ctx.fillRect(0, 0, 512, 112);
    ctx.strokeStyle = '#22f5e6';
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 500, 100);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "PingFang SC", sans-serif';
    ctx.fillText('莫比乌斯星环大桥', 256, 48);
    ctx.fillStyle = '#5ce1e6';
    ctx.font = '600 22px "Helvetica Neue", sans-serif';
    ctx.fillText('MÖBIUS HALO BRIDGE · PUDONG ↔ PUXI', 256, 86);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const signTex = makeBridgeSignTex();
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.72,
    roughness: 0.45
  });
  for (const gx of [-108, 368]) {
    const gy = getMobiusBridgeHeight(gx, bz);
    const portal = new THREE.Mesh(new THREE.TorusGeometry(13.8, 0.55, 8, 28, Math.PI), pearlWhiteMat);
    portal.rotation.y = Math.PI * 0.5;
    portal.position.set(gx, gy, bz);
    group.add(portal);

    const board = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.2, 11.2), signMat);
    board.position.set(gx, gy + 12.6, bz);
    group.add(board);
  }

  scene.add(group);

  // =========================================================================
  // 6. DYNAMIC AURORA LIGHT FLOW ANIMATION
  // =========================================================================
  const colA = new THREE.Color();
  const colB = new THREE.Color();

  function update(time, nightFactor) {
    // Smooth iridescent aurora gradient cycling across the twin Möbius arches & Sky Halo Ring!
    const hueA = (0.5 + Math.sin(time * 0.25) * 0.14 + 1) % 1; // Cyan <-> Electric Violet
    const hueB = (0.91 + Math.cos(time * 0.22) * 0.08 + 1) % 1; // Flamingo Pink <-> Sunset Coral
    colA.setHSL(hueA, 0.92, 0.58);
    colB.setHSL(hueB, 0.92, 0.6);

    auroraMatA.color.copy(colA);
    auroraMatA.emissive.copy(colA);
    auroraMatA.emissiveIntensity = 0.55 + nightFactor * 2.2;

    auroraMatB.color.copy(colB);
    auroraMatB.emissive.copy(colB);
    auroraMatB.emissiveIntensity = 0.55 + nightFactor * 2.2;

    haloGoldMat.emissiveIntensity = 0.45 + nightFactor * 1.9 + Math.sin(time * 2.0) * 0.25;
    skyHalo.position.y = 45.5 + Math.sin(time * 0.85) * 0.32;
  }

  return { group, update };
}
