import * as THREE from 'three';
import { GROUND_Y, getRiverBanks, registerCollider } from './config.js';
import {
  createSkyscraperTextures,
  createBundFacadeTextures,
  createShanghaiLEDTexture,
  createClockTexture,
  createOrientalPearlSphereTextures,
  createPearlConcreteTexture,
  createPearlMastTexture
} from './textures.js';

export function buildLandmarks(scene) {
  const group = new THREE.Group();
  group.name = 'ShanghaiLandmarks';

  const glassTex0 = createSkyscraperTextures(0);
  const glassTex1 = createSkyscraperTextures(1);
  const glassTex2 = createSkyscraperTextures(2);
  const bundTex = createBundFacadeTextures();
  const citiLedTex = createShanghaiLEDTexture('citigroup');
  const auroraLedTex = createShanghaiLEDTexture('aurora');
  const clockTex = createClockTexture();

  const nightMaterials = [];
  const animatedLights = [];

  function trackNightMat(mat, dayIntensity, nightIntensity) {
    nightMaterials.push({ mat, dayIntensity, nightIntensity });
    return mat;
  }

  // =========================================================================
  // 1. SHANGHAI TOWER (上海中心大厦) — True 120° Helical Twisted Geometry!
  // =========================================================================
  {
    const tx = 430;
    const tz = 95;
    const totalH = 385;
    const rings = 44;
    const segs = 36;

    const positions = [];
    const uvs = [];
    const indices = [];

    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const y = GROUND_Y + t * totalH;
      const twist = t * (Math.PI * 0.68); // ~122° graceful twist
      const scale = 34 * (1 - t * 0.48);

      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        // Rounded Reuleaux triangle cross-section + iconic vertical V-notch seam
        const tri = 1.0 + 0.14 * Math.cos(3 * a);
        const notch = Math.abs(a - Math.PI) < 0.22 ? 0.86 : 1.0;
        const rad = scale * tri * notch;

        const px = tx + Math.cos(a + twist) * rad;
        const pz = tz + Math.sin(a + twist) * rad;
        // Slanted sculptural crown cut at top
        const crownDrop = t > 0.88 ? Math.sin(a + twist) * 14 * ((t - 0.88) / 0.12) : 0;

        positions.push(px, y + crownDrop, pz);
        uvs.push((s / segs) * 4, t * 14);
      }
    }

    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < segs; s++) {
        const a = r * (segs + 1) + s;
        const b = a + 1;
        const c = a + (segs + 1);
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const towerGeo = new THREE.BufferGeometry();
    towerGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    towerGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    towerGeo.setIndex(indices);
    towerGeo.computeVertexNormals();

    const stMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: glassTex0.map,
        emissiveMap: glassTex0.emissiveMap,
        emissive: new THREE.Color(0x9be7ff),
        emissiveIntensity: 1.0,
        roughnessMap: glassTex0.roughnessMap,
        bumpMap: glassTex0.bumpMap,
        bumpScale: 0.45,
        roughness: 0.3,
        metalness: 0.82,
        envMapIntensity: 1.6,
        side: THREE.DoubleSide
      }),
      0.06,
      1.15
    );

    const towerMesh = new THREE.Mesh(towerGeo, stMat);
    towerMesh.castShadow = true;
    group.add(towerMesh);

    // Helical glowing LED light band spiraling up the iconic seam
    const spiralPts = [];
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      const y = GROUND_Y + 8 + t * (totalH - 16);
      const twist = t * (Math.PI * 0.68) + Math.PI;
      const rad = 34 * (1 - t * 0.48) * 0.98;
      spiralPts.push(new THREE.Vector3(tx + Math.cos(twist) * rad, y, tz + Math.sin(twist) * rad));
    }
    const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
    const spiralGeo = new THREE.TubeGeometry(spiralCurve, 80, 1.0, 6, false);
    const spiralMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0x62f2ff,
        emissive: 0x26d8ff,
        emissiveIntensity: 2.6
      }),
      0.2,
      2.8
    );
    group.add(new THREE.Mesh(spiralGeo, spiralMat));
    animatedLights.push({ mat: spiralMat, mode: 'shanghaiTower' });

    // Glowing recessed crown halo
    const crownRing = new THREE.Mesh(
      new THREE.TorusGeometry(17.5, 1.1, 10, 32),
      spiralMat
    );
    crownRing.rotation.x = Math.PI / 2;
    crownRing.position.set(tx, GROUND_Y + totalH - 6, tz);
    group.add(crownRing);

    registerCollider(tx, tz, 34, 34, totalH);
  }

  // =========================================================================
  // 2. SHANGHAI WORLD FINANCIAL CENTER (上海环球金融中心 — "开瓶器" w/ TRUE HOLE!)
  // =========================================================================
  {
    const tx = 485;
    const tz = -15;
    const swfcGroup = new THREE.Group();
    swfcGroup.position.set(tx, GROUND_Y, tz);

    const swfcMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: glassTex1.map,
        emissiveMap: glassTex1.emissiveMap,
        emissive: new THREE.Color(0xbce8ff),
        emissiveIntensity: 0.95,
        roughnessMap: glassTex1.roughnessMap,
        bumpMap: glassTex1.bumpMap,
        bumpScale: 0.45,
        roughness: 0.28,
        metalness: 0.84,
        envMapIntensity: 1.6
      }),
      0.05,
      1.1
    );

    const trimMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0x56ecff,
        emissive: 0x28d6ff,
        emissiveIntensity: 2.5
      }),
      0.15,
      2.6
    );

    // Lower solid tapered shaft (y = 0 to 246m) — square base slicing into chisel profile
    const shaftH = 246;
    const shaftSegs = 20;
    const sPos = [];
    const sUvs = [];
    const sIdx = [];
    // 4 corners per horizontal slice, tapering X dramatically at top to create chisel blade!
    for (let i = 0; i <= shaftSegs; i++) {
      const t = i / shaftSegs;
      const y = t * shaftH;
      const hx = THREE.MathUtils.lerp(27, 13, Math.pow(t, 1.35));
      const hz = THREE.MathUtils.lerp(27, 23, t);
      const corners = [
        [-hx, y, -hz],
        [hx, y, -hz],
        [hx, y, hz],
        [-hx, y, hz],
        [-hx, y, -hz]
      ];
      for (let c = 0; c < 5; c++) {
        sPos.push(...corners[c]);
        sUvs.push(c * 0.75, t * 10);
      }
    }
    for (let i = 0; i < shaftSegs; i++) {
      for (let c = 0; c < 4; c++) {
        const a = i * 5 + c;
        const b = a + 1;
        const d = a + 5;
        const e = d + 1;
        sIdx.push(a, d, b, b, d, e);
      }
    }
    const shaftGeo = new THREE.BufferGeometry();
    shaftGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
    shaftGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sUvs, 2));
    shaftGeo.setIndex(sIdx);
    shaftGeo.computeVertexNormals();
    const shaftMesh = new THREE.Mesh(shaftGeo, swfcMat);
    shaftMesh.castShadow = true;
    swfcGroup.add(shaftMesh);

    // Top Cap under the aperture (floor of observation deck at y = 246)
    const apertureFloor = new THREE.Mesh(new THREE.BoxGeometry(26, 2, 46), swfcMat);
    apertureFloor.position.set(0, 246, 0);
    swfcGroup.add(apertureFloor);

    // TRUE OPEN TRAPEZOIDAL APERTURE (y = 246 to 294m) — Helicopter can fly straight through along X!
    // Left (North) and Right (South) piers flanking the open sky portal
    const pierGeo = new THREE.BoxGeometry(22, 48, 8.5);
    const northPier = new THREE.Mesh(pierGeo, swfcMat);
    northPier.position.set(0, 270, -18.5);
    northPier.rotation.x = 0.08;
    swfcGroup.add(northPier);

    const southPier = new THREE.Mesh(pierGeo, swfcMat);
    southPier.position.set(0, 270, 18.5);
    southPier.rotation.x = -0.08;
    swfcGroup.add(southPier);

    // Top Skybridge Lintel spanning over the aperture (y = 294 to 316m)
    const lintelGeo = new THREE.BoxGeometry(16, 22, 44);
    const lintel = new THREE.Mesh(lintelGeo, swfcMat);
    lintel.position.set(0, 304, 0);
    swfcGroup.add(lintel);

    // Glowing cyan architectural LED outline framing the iconic "bottle opener" aperture!
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(17.2, 1.5, 45), trimMat);
    topBar.position.set(0, 315, 0);
    swfcGroup.add(topBar);
    const holeTop = new THREE.Mesh(new THREE.BoxGeometry(18, 1.2, 32), trimMat);
    holeTop.position.set(0, 293, 0);
    swfcGroup.add(holeTop);
    const holeBot = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 36), trimMat);
    holeBot.position.set(0, 247, 0);
    swfcGroup.add(holeBot);

    group.add(swfcGroup);
    registerCollider(tx, tz, 27, 27, 245); // Note: above 245m collider ends so heli can fly through the hole!
  }

  // =========================================================================
  // 3. JIN MAO TOWER (金茂大厦) — 13-Tier Neo-Pagoda Setback Masterpiece
  // =========================================================================
  {
    const tx = 390;
    const tz = -55;
    const jmGroup = new THREE.Group();
    jmGroup.position.set(tx, GROUND_Y, tz);

    const jmMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: glassTex2.map,
        emissiveMap: glassTex2.emissiveMap,
        emissive: new THREE.Color(0xffdfa0),
        emissiveIntensity: 0.9,
        roughnessMap: glassTex2.roughnessMap,
        bumpMap: glassTex2.bumpMap,
        bumpScale: 0.55,
        roughness: 0.35,
        metalness: 0.76,
        envMapIntensity: 1.45
      }),
      0.05,
      1.05
    );
    const goldAccentMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd584,
        emissive: 0xffaa30,
        emissiveIntensity: 2.2,
        metalness: 0.6,
        roughness: 0.25
      }),
      0.15,
      2.3
    );

    // 11 proportional shrinking pagoda tiers
    const tiers = [
      { h: 48, w: 38 },
      { h: 38, w: 34.5 },
      { h: 32, w: 31 },
      { h: 26, w: 28 },
      { h: 22, w: 25 },
      { h: 19, w: 22 },
      { h: 16, w: 19.2 },
      { h: 14, w: 16.5 },
      { h: 12, w: 13.8 },
      { h: 10, w: 11.2 },
      { h: 10, w: 8.6 }
    ];

    let curY = 0;
    for (const tier of tiers) {
      // Cross-shaped pagoda tier (2 intersecting chamfered boxes)
      const mainBox = new THREE.Mesh(new THREE.BoxGeometry(tier.w, tier.h, tier.w * 0.78), jmMat);
      mainBox.position.y = curY + tier.h / 2;
      mainBox.castShadow = true;
      jmGroup.add(mainBox);

      const crossBox = new THREE.Mesh(new THREE.BoxGeometry(tier.w * 0.78, tier.h, tier.w), jmMat);
      crossBox.position.y = curY + tier.h / 2;
      jmGroup.add(crossBox);

      // Luminous golden pagoda cornice rim
      const rim = new THREE.Mesh(new THREE.BoxGeometry(tier.w + 0.6, 0.7, tier.w + 0.6), goldAccentMat);
      rim.position.y = curY + tier.h;
      jmGroup.add(rim);

      curY += tier.h;
    }

    // Iconic illuminated spire
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 2.4, 34, 8), goldAccentMat);
    spire.position.y = curY + 17;
    jmGroup.add(spire);

    group.add(jmGroup);
    registerCollider(tx, tz, 20, 20, curY);
  }

  // =========================================================================
  // 4. ORIENTAL PEARL TV TOWER (东方明珠广播电视塔) — Photorealistic Rebuild!
  // =========================================================================
  {
    const tx = 255;
    const tz = -115;
    const opGroup = new THREE.Group();
    opGroup.position.set(tx, GROUND_Y, tz);

    const concreteTex = createPearlConcreteTexture();
    const mastTex = createPearlMastTexture();
    const lowerSphereTex = createOrientalPearlSphereTextures('lower');
    const upperSphereTex = createOrientalPearlSphereTextures('upper');
    const podSphereTex = createOrientalPearlSphereTextures('pod');

    const concreteMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      color: 0xc8c7c2,
      roughness: 0.72,
      metalness: 0.1
    });

    const silverMetalMat = new THREE.MeshStandardMaterial({
      color: 0xbcc3cc,
      roughness: 0.34,
      metalness: 0.62
    });

    const darkMastMat = new THREE.MeshStandardMaterial({
      map: mastTex,
      color: 0x767c86,
      roughness: 0.45,
      metalness: 0.68
    });

    const lowerSphereMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: lowerSphereTex.map,
        emissiveMap: lowerSphereTex.emissiveMap,
        emissive: new THREE.Color(0xff4fa3),
        emissiveIntensity: 1.35,
        roughnessMap: lowerSphereTex.roughnessMap,
        roughness: 0.38,
        metalness: 0.48
      }),
      0.04,
      1.65
    );
    animatedLights.push({ mat: lowerSphereMat, mode: 'orientalPearl' });

    const upperSphereMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: upperSphereTex.map,
        emissiveMap: upperSphereTex.emissiveMap,
        emissive: new THREE.Color(0xff4fa3),
        emissiveIntensity: 1.35,
        roughnessMap: upperSphereTex.roughnessMap,
        roughness: 0.36,
        metalness: 0.5
      }),
      0.04,
      1.7
    );
    animatedLights.push({ mat: upperSphereMat, mode: 'orientalPearl' });

    const podSphereMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: podSphereTex.map,
        emissiveMap: podSphereTex.emissiveMap,
        emissive: new THREE.Color(0xff429a),
        emissiveIntensity: 1.2,
        roughnessMap: podSphereTex.roughnessMap,
        roughness: 0.35,
        metalness: 0.5
      }),
      0.03,
      1.5
    );

    const accentRingMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        emissive: 0x56e8ff,
        emissiveIntensity: 1.5,
        roughness: 0.3,
        metalness: 0.6
      }),
      0.0,
      1.9
    );

    // Helper: create a structural cylinder accurately spanning exact 3D points A -> B
    function addStrut(p1, p2, rTop, rBot, mat, radialSegs = 16) {
      const dir = new THREE.Vector3().subVectors(p2, p1);
      const len = dir.length();
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, radialSegs), mat);
      mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      opGroup.add(mesh);
      return mesh;
    }

    // 1. Stepped Circular Architectural Base Plaza (matching photo pedestal)
    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(39, 43, 4.5, 48), concreteMat);
    base1.position.y = 2.25;
    base1.receiveShadow = true;
    opGroup.add(base1);

    const base2 = new THREE.Mesh(new THREE.CylinderGeometry(34, 37, 3.8, 48), silverMetalMat);
    base2.position.y = 6.2;
    opGroup.add(base2);

    const baseRoofRim = new THREE.Mesh(new THREE.TorusGeometry(34.2, 0.55, 8, 48), accentRingMat);
    baseRoofRim.rotation.x = Math.PI / 2;
    baseRoofRim.position.y = 8.1;
    opGroup.add(baseRoofRim);

    // 2. Three Tall Tightly-Spaced Vertical Concrete Shafts (y = 6m to 190m)
    //    AND Three Monumental Angled Tripod Legs with 3 Metallic Knee Spheres + Cross-Braces!
    const shaftDist = 8.4; // Tight triangle so the 5 pods nestle cleanly INSIDE the 3 shafts!
    const lowerSphereY = 67;
    const upperSphereY = 194;
    const legAngles = [0.42, 0.42 + (Math.PI * 2) / 3, 0.42 + (Math.PI * 4) / 3];

    for (let i = 0; i < 3; i++) {
      const a = legAngles[i];
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);

      // Vertical inner concrete column running from pedestal straight up into Upper Sphere
      const pShaftBot = new THREE.Vector3(cosA * shaftDist, 6, sinA * shaftDist);
      const pShaftTop = new THREE.Vector3(cosA * shaftDist, upperSphereY - 6, sinA * shaftDist);
      addStrut(pShaftBot, pShaftTop, 3.35, 3.6, concreteMat, 18);

      // Monumental diagonal outer tripod buttress leg (base perimeter -> underside of Lower Sphere)
      const pLegFoot = new THREE.Vector3(cosA * 34.5, 6, sinA * 34.5);
      const pLegTop = new THREE.Vector3(cosA * 11.2, lowerSphereY - 12.5, sinA * 11.2);
      addStrut(pLegFoot, pLegTop, 3.35, 3.85, concreteMat, 18);

      // Iconic Metallic Silver-Grey Knee Sphere embedded ~35% up each diagonal leg!
      const pKnee = new THREE.Vector3().lerpVectors(pLegFoot, pLegTop, 0.34);
      const kneeSphere = new THREE.Mesh(new THREE.SphereGeometry(5.2, 24, 18), silverMetalMat);
      kneeSphere.position.copy(pKnee);
      kneeSphere.castShadow = true;
      opGroup.add(kneeSphere);

      // Diagonal structural concrete brace linking Knee Sphere back to inner column base
      const pInnerFoot = new THREE.Vector3(cosA * shaftDist, 9, sinA * shaftDist);
      addStrut(pKnee, pInnerFoot, 1.9, 2.1, concreteMat, 12);

      // Horizontal tie-beam between adjacent inner shafts at base level
      const aNext = legAngles[(i + 1) % 3];
      const pNextFoot = new THREE.Vector3(Math.cos(aNext) * shaftDist, 14, Math.sin(aNext) * shaftDist);
      addStrut(new THREE.Vector3(cosA * shaftDist, 14, sinA * shaftDist), pNextFoot, 1.6, 1.6, concreteMat, 10);
    }

    // 3. HUGE LOWER SPHERE (y = 67m, radius = 21.0m — Geodesic Magenta Lattice + Silver Shell!)
    const lowerSphere = new THREE.Mesh(new THREE.SphereGeometry(21.0, 48, 36), lowerSphereMat);
    lowerSphere.position.y = lowerSphereY;
    lowerSphere.castShadow = true;
    opGroup.add(lowerSphere);

    // Subtle metallic equatorial collar rings framing the lower sphere's observation belt
    const lowerTrimTop = new THREE.Mesh(new THREE.TorusGeometry(20.0, 0.42, 8, 48), silverMetalMat);
    lowerTrimTop.rotation.x = Math.PI / 2;
    lowerTrimTop.position.y = lowerSphereY + 6.6;
    opGroup.add(lowerTrimTop);

    const lowerTrimBot = new THREE.Mesh(new THREE.TorusGeometry(20.6, 0.42, 8, 48), silverMetalMat);
    lowerTrimBot.rotation.x = Math.PI / 2;
    lowerTrimBot.position.y = lowerSphereY - 3.9;
    opGroup.add(lowerTrimBot);

    // 4. FIVE CENTRALLY-STACKED PINK-BELTED PODS NESTLED BETWEEN THE 3 SHAFTS!
    //    (Matches the exact vertical ladder rhythm in the reference photo!)
    const coreElevator = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.6, upperSphereY - lowerSphereY - 24, 16),
      darkMastMat
    );
    coreElevator.position.y = (lowerSphereY + upperSphereY) * 0.5;
    opGroup.add(coreElevator);

    const podYs = [101, 117.5, 134, 150.5, 167];
    for (const py of podYs) {
      // Slightly oblate silver-and-magenta capsule nestled snugly inside the 3 shafts
      const pod = new THREE.Mesh(new THREE.SphereGeometry(6.4, 24, 18), podSphereMat);
      pod.scale.set(1.0, 0.72, 1.0);
      pod.position.y = py;
      opGroup.add(pod);

      // Structural silver floor/ceiling collar rings on each pod
      for (const dy of [-2.8, 2.8]) {
        const pRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.35, 8, 24), silverMetalMat);
        pRing.rotation.x = Math.PI / 2;
        pRing.position.y = py + dy;
        opGroup.add(pRing);
      }
    }

    // 5. UPPER OBSERVATION SPHERE (y = 194m, radius = 15.8m — Geodesic Dome + Panoramic Ring + Metal Collar!)
    const upperSphere = new THREE.Mesh(new THREE.SphereGeometry(15.8, 48, 36), upperSphereMat);
    upperSphere.position.y = upperSphereY;
    upperSphere.castShadow = true;
    opGroup.add(upperSphere);

    // Iconic sculpted metallic-grey observation deck skirt & collar ring below upper sphere equator
    const upperDeckCollar = new THREE.Mesh(new THREE.CylinderGeometry(16.2, 14.8, 3.2, 40), silverMetalMat);
    upperDeckCollar.position.y = upperSphereY - 3.8;
    opGroup.add(upperDeckCollar);

    const upperBaseRing = new THREE.Mesh(new THREE.TorusGeometry(15.0, 0.5, 8, 40), accentRingMat);
    upperBaseRing.rotation.x = Math.PI / 2;
    upperBaseRing.position.y = upperSphereY - 5.4;
    opGroup.add(upperBaseRing);

    // 6. DARK LATTICED UPPER NECK, SPACE CAPSULE SPHERE & STEPPED ANTENNA SPIRE!
    // Lower dark ribbed steel neck (y = 208 to 232)
    const lowerNeck = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.0, 25, 20), darkMastMat);
    lowerNeck.position.y = 220;
    opGroup.add(lowerNeck);

    // Flange rings along lower neck
    for (const ny of [211, 217, 224, 231]) {
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.85, 20), silverMetalMat);
      fl.position.y = ny;
      opGroup.add(fl);
    }

    // Space Capsule Sphere (太空舱 at y = 238, radius = 5.5m)
    const spaceCapsule = new THREE.Mesh(new THREE.SphereGeometry(5.5, 28, 22), podSphereMat);
    spaceCapsule.position.y = 238;
    opGroup.add(spaceCapsule);

    // Upper dark ribbed steel mast above Space Capsule (y = 244 to 264)
    const upperMast = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.7, 21, 16), darkMastMat);
    upperMast.position.y = 254;
    opGroup.add(upperMast);

    // Graceful multi-stage stepped silver-grey Broadcast Antenna Spire (y = 264 to 316m)
    const spireStages = [
      { y0: 264, y1: 279, rBot: 1.9, rTop: 1.25 },
      { y0: 279, y1: 296, rBot: 1.2, rTop: 0.72 },
      { y0: 296, y1: 316, rBot: 0.65, rTop: 0.18 }
    ];
    for (const st of spireStages) {
      const len = st.y1 - st.y0;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(st.rTop, st.rBot, len, 12), silverMetalMat);
      seg.position.y = st.y0 + len * 0.5;
      opGroup.add(seg);

      // Communication platform collar at stage transitions
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(st.rBot + 0.55, st.rBot + 0.55, 0.85, 14), darkMastMat);
      collar.position.y = st.y0;
      opGroup.add(collar);
    }

    // Pulsing aviation red warning light at summit (y = 317m)
    const tipLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff2442 })
    );
    tipLight.position.y = 317;
    opGroup.add(tipLight);

    group.add(opGroup);
    registerCollider(tx, tz, 36, 36, 250);
  }

  // =========================================================================
  // 5. CITIGROUP TOWER ("I ♥ SH" LED Wall), AURORA PLAZA & IFC TWIN TOWERS
  // =========================================================================
  {
    const baseGlassMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: glassTex0.map,
        emissiveMap: glassTex0.emissiveMap,
        emissive: new THREE.Color(0x9ce2ff),
        emissiveIntensity: 0.9,
        roughnessMap: glassTex0.roughnessMap,
        bumpMap: glassTex0.bumpMap,
        bumpScale: 0.45,
        roughness: 0.32,
        metalness: 0.78,
        envMapIntensity: 1.5
      }),
      0.05,
      1.0
    );

    const landmarkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x9aa4b2,
      roughness: 0.4,
      metalness: 0.68,
      envMapIntensity: 1.2
    });

    // Helper: meter-scaled UV box for hero waterfront towers (Citigroup, Aurora, IFC)
    function makeHeroTowerBox(w, h, d, mat, cx, cz) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const uv = geo.attributes.uv;
      const norm = geo.attributes.normal;
      for (let i = 0; i < uv.count; i++) {
        if (Math.abs(norm.getY(i)) > 0.5) uv.setXY(i, 0.02, 0.01);
        else if (Math.abs(norm.getX(i)) > 0.5) uv.setXY(i, uv.getX(i) * (d / 24), uv.getY(i) * (h / 36));
        else uv.setXY(i, uv.getX(i) * (w / 24), uv.getY(i) * (h / 36));
      }
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cx, GROUND_Y + h / 2, cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);

      // 3D corner structural piers & rooftop parapet crown!
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(1.8, h + 2.5, 1.8), landmarkTrimMat);
          pier.position.set(cx + sx * (w / 2 + 0.1), GROUND_Y + h / 2 + 1.0, cz + sz * (d / 2 + 0.1));
          group.add(pier);
        }
      }
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 2.2, d + 1.4), landmarkTrimMat);
      cap.position.set(cx, GROUND_Y + h + 1.1, cz);
      group.add(cap);
      return mesh;
    }

    // Citigroup Tower (花旗集团大厦) right on Lujiazui waterfront facing The Bund!
    const citiX = 205;
    const citiZ = 34;
    const citiH = 132;
    makeHeroTowerBox(36, citiH, 48, baseGlassMat, citiX, citiZ);

    // Giant "I ♥ SH" Media LED Facade facing West (-X) across the Huangpu River!
    const citiLedMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: citiLedTex,
        emissiveMap: citiLedTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 1.8,
        roughness: 0.2
      }),
      0.35,
      2.1
    );
    const citiScreen = new THREE.Mesh(new THREE.PlaneGeometry(44, 78), citiLedMat);
    citiScreen.position.set(citiX - 18.6, GROUND_Y + 78, citiZ);
    citiScreen.rotation.y = -Math.PI / 2;
    group.add(citiScreen);
    registerCollider(citiX, citiZ, 19, 25, citiH);

    // Aurora Plaza (震旦大厦) — Golden waterfront icon north of Citigroup
    const aurX = 198;
    const aurZ = -48;
    const aurH = 128;
    const aurMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0xd4a45a,
        map: glassTex2.map,
        emissiveMap: glassTex2.emissiveMap,
        emissive: new THREE.Color(0xffbd4f),
        emissiveIntensity: 1.0,
        roughnessMap: glassTex2.roughnessMap,
        bumpMap: glassTex2.bumpMap,
        bumpScale: 0.45,
        roughness: 0.3,
        metalness: 0.78,
        envMapIntensity: 1.5
      }),
      0.08,
      1.2
    );
    makeHeroTowerBox(34, aurH, 42, aurMat, aurX, aurZ);

    const aurLedMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: auroraLedTex,
        emissiveMap: auroraLedTex,
        emissive: new THREE.Color(0xffd78c),
        emissiveIntensity: 1.7
      }),
      0.3,
      1.95
    );
    const aurScreen = new THREE.Mesh(new THREE.PlaneGeometry(38, 66), aurLedMat);
    aurScreen.position.set(aurX - 17.6, GROUND_Y + 72, aurZ);
    aurScreen.rotation.y = -Math.PI / 2;
    group.add(aurScreen);
    registerCollider(aurX, aurZ, 18, 22, aurH);

    // IFC Twin Towers (国金中心双子塔) — diamond crystal tops
    const ifcCrownMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0x9cecff,
        emissive: 0x3ec8ff,
        emissiveIntensity: 1.6,
        roughness: 0.15,
        metalness: 0.78,
        envMapIntensity: 1.6
      }),
      0.15,
      1.9
    );
    const ifcSpecs = [
      { x: 318, z: 58, h: 178 },
      { x: 356, z: 22, h: 168 }
    ];
    for (const s of ifcSpecs) {
      makeHeroTowerBox(30, s.h, 30, baseGlassMat, s.x, s.z);
      // Diamond cut bevel crown
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(10, 21, 18, 4), ifcCrownMat);
      crown.rotation.y = Math.PI / 4;
      crown.position.set(s.x, GROUND_Y + s.h + 10.5, s.z);
      group.add(crown);
      registerCollider(s.x, s.z, 16, 16, s.h + 18);
    }
  }

  // =========================================================================
  // 6. THE BUND HERITAGE ROW (外滩万国建筑博览群 — West Bank facing Lujiazui)
  // =========================================================================
  {
    const bundWallMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: bundTex.map,
        emissiveMap: bundTex.emissiveMap,
        emissive: new THREE.Color(0xffb85c),
        emissiveIntensity: 1.15,
        bumpMap: bundTex.bumpMap,
        bumpScale: 0.65,
        roughness: 0.74,
        metalness: 0.12
      }),
      0.04,
      1.35
    );

    const copperRoofMat = new THREE.MeshStandardMaterial({
      color: 0x2e7d67,
      emissive: 0x164a3b,
      emissiveIntensity: 0.35,
      roughness: 0.42,
      metalness: 0.55
    });

    const graniteTrimMat = new THREE.MeshStandardMaterial({
      color: 0xb6a890,
      emissive: 0x5c3e18,
      emissiveIntensity: 0.4,
      roughness: 0.68
    });
    trackNightMat(graniteTrimMat, 0.0, 0.55);
    trackNightMat(copperRoofMat, 0.05, 0.55);

    const bundBuildings = [
      // Peace Hotel (和平饭店 / 沙逊大厦) — Iconic Art Deco green copper pyramid!
      { z: -60, w: 38, d: 44, h: 48, style: 'peace' },
      // Bank of China Shanghai (中国银行大楼)
      { z: -12, w: 36, d: 40, h: 52, style: 'pagodaRoof' },
      // Customs House (江海关大楼) — Iconic Illuminated Clock Tower!
      { z: 34, w: 38, d: 44, h: 42, style: 'customs' },
      // HSBC / SPD Bank Building (浦发银行大楼) — Iconic Neoclassical Copper Dome!
      { z: 88, w: 42, d: 54, h: 38, style: 'hsbc' },
      // North Bund Heritage Blocks
      { z: -115, w: 36, d: 48, h: 36, style: 'classical' },
      { z: -170, w: 38, d: 48, h: 34, style: 'domeSmall' },
      { z: -224, w: 36, d: 44, h: 32, style: 'classical' },
      // South Bund Heritage Blocks
      { z: 146, w: 38, d: 46, h: 36, style: 'classical' },
      { z: 202, w: 38, d: 48, h: 40, style: 'domeSmall' },
      { z: 256, w: 36, d: 44, h: 34, style: 'classical' },
      { z: 308, w: 38, d: 46, h: 38, style: 'classical' }
    ];

    const clockMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: clockTex,
        emissiveMap: clockTex,
        emissive: new THREE.Color(0xffe7a8),
        emissiveIntensity: 1.6
      }),
      0.2,
      1.9
    );

    for (const b of bundBuildings) {
      const { west } = getRiverBanks(b.z);
      const bx = west - 74; // Right behind Zhongshan East 1st Road!

      const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), bundWallMat);
      body.position.set(bx, GROUND_Y + b.h / 2, b.z);
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      // Decorative granite roofline cornice
      const cornice = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 2.2, 2.2, b.d + 2.2),
        graniteTrimMat
      );
      cornice.position.set(bx, GROUND_Y + b.h + 1.0, b.z);
      group.add(cornice);

      if (b.style === 'peace') {
        // Art Deco stepped central tower + iconic steep green copper pyramid!
        const step1 = new THREE.Mesh(new THREE.BoxGeometry(20, 14, 20), bundWallMat);
        step1.position.set(bx + 6, GROUND_Y + b.h + 7, b.z);
        group.add(step1);

        const pyramid = new THREE.Mesh(new THREE.ConeGeometry(13.5, 22, 4), copperRoofMat);
        pyramid.rotation.y = Math.PI / 4;
        pyramid.position.set(bx + 6, GROUND_Y + b.h + 25, b.z);
        group.add(pyramid);
      } else if (b.style === 'customs') {
        // Iconic Customs House Clock Tower!
        const tower = new THREE.Mesh(new THREE.BoxGeometry(14, 24, 14), bundWallMat);
        tower.position.set(bx + 8, GROUND_Y + b.h + 12, b.z);
        group.add(tower);

        // 4 illuminated clock faces
        const faceGeo = new THREE.CircleGeometry(4.6, 24);
        const offsets = [
          { dx: 7.2, dz: 0, ry: Math.PI / 2 },
          { dx: -7.2, dz: 0, ry: -Math.PI / 2 },
          { dx: 0, dz: 7.2, ry: 0 },
          { dx: 0, dz: -7.2, ry: Math.PI }
        ];
        for (const o of offsets) {
          const cf = new THREE.Mesh(faceGeo, clockMat);
          cf.position.set(bx + 8 + o.dx, GROUND_Y + b.h + 15, b.z + o.dz);
          cf.rotation.y = o.ry;
          group.add(cf);
        }

        const cap = new THREE.Mesh(new THREE.ConeGeometry(9.5, 11, 4), copperRoofMat);
        cap.rotation.y = Math.PI / 4;
        cap.position.set(bx + 8, GROUND_Y + b.h + 29.5, b.z);
        group.add(cap);
      } else if (b.style === 'hsbc') {
        // Iconic neoclassical dome & classical colonnade portico
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(12, 13, 8, 24), graniteTrimMat);
        drum.position.set(bx + 4, GROUND_Y + b.h + 4, b.z);
        group.add(drum);

        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(12.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
          copperRoofMat
        );
        dome.position.set(bx + 4, GROUND_Y + b.h + 8, b.z);
        group.add(dome);

        // Classical front columns facing East toward the Huangpu River
        for (let ci = -3; ci <= 3; ci++) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 18, 10), graniteTrimMat);
          col.position.set(bx + b.w / 2 + 1.2, GROUND_Y + 12, b.z + ci * 5.2);
          group.add(col);
        }
      } else if (b.style === 'pagodaRoof') {
        const roof = new THREE.Mesh(new THREE.ConeGeometry(22, 10, 4), copperRoofMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.set(bx, GROUND_Y + b.h + 6, b.z);
        group.add(roof);
      } else if (b.style === 'domeSmall') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(8.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          copperRoofMat
        );
        dome.position.set(bx + 6, GROUND_Y + b.h + 1, b.z);
        group.add(dome);
      }

      registerCollider(bx, b.z, b.w / 2 + 1, b.d / 2 + 1, b.h);
    }

    // Monument to the People's Heroes (上海市人民英雄纪念塔) at Huangpu Park tip
    const monX = -152;
    const monZ = -282;
    const monMat = new THREE.MeshStandardMaterial({
      color: 0xd6cfc2,
      emissive: 0x6b4e2a,
      emissiveIntensity: 0.45,
      roughness: 0.55
    });
    trackNightMat(monMat, 0.05, 0.7);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(3.2, 56, 7.5), monMat);
      blade.position.set(monX + Math.cos(a) * 3.8, GROUND_Y + 28, monZ + Math.sin(a) * 3.8);
      blade.rotation.y = -a;
      blade.rotation.z = 0.05;
      group.add(blade);
    }
    registerCollider(monX, monZ, 8, 8, 56);
  }

  scene.add(group);

  return {
    group,
    update(time, nightFactor) {
      for (const item of nightMaterials) {
        item.mat.emissiveIntensity = THREE.MathUtils.lerp(
          item.dayIntensity,
          item.nightIntensity,
          nightFactor
        );
      }
      // Subtle dynamic Shanghai evening light show on Oriental Pearl & Shanghai Tower!
      if (nightFactor > 0.25) {
        for (const al of animatedLights) {
          if (al.mode === 'orientalPearl') {
            const hue = (0.91 + 0.06 * Math.sin(time * 0.45)) % 1;
            al.mat.emissive.setHSL(hue, 0.92, 0.52);
          } else if (al.mode === 'shanghaiTower') {
            const hue = (0.53 + 0.05 * Math.sin(time * 0.35 + 1.2)) % 1;
            al.mat.emissive.setHSL(hue, 0.95, 0.55);
          }
        }
      }
    }
  };
}
