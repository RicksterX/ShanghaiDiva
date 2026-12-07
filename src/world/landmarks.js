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
    nightMaterials.push({
      mat,
      dayIntensity,
      nightIntensity,
      baseEmissive: mat.emissive ? mat.emissive.clone() : new THREE.Color(0xffffff)
    });
    return mat;
  }

  // =========================================================================
  // 1. SHANGHAI TOWER (上海中心大厦) — True 120° Helical Twisted Geometry!
  //    Real Map: Southernmost & tallest of the Lujiazui Big Three (right side of skyline!)
  // =========================================================================
  {
    const tx = 470;
    const tz = 212;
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

    // Split tower collider cleanly around walkable 118F Top of Shanghai Observatory (y in [331..340])!
    registerCollider(tx, tz, 34, 34, 330.0, GROUND_Y);
    registerCollider(tx, tz, 34, 34, totalH - 340.0, GROUND_Y + 340.0);
  }

  // =========================================================================
  // 2. SHANGHAI WORLD FINANCIAL CENTER (上海环球金融中心 — "开瓶器" w/ TRUE HOLE!)
  //    Real Map: East-Southeast of Jin Mao, North-East of Shanghai Tower!
  // =========================================================================
  {
    const tx = 536;
    const tz = 122;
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
  //    Real Map: South-East of IFC Twins, West-Northwest of SWFC, North of Shanghai Tower!
  // =========================================================================
  {
    const tx = 462;
    const tz = 84;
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
  //    Real Map: North-West of Mingzhu Roundabout (left hero of Lujiazui skyline!)
  // =========================================================================
  {
    const tx = 262;
    const tz = -118;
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

    // Citigroup Tower (花旗集团大厦) — South Lujiazui waterfront facing The Bund (far right of skyline!)
    const citiX = 248;
    const citiZ = 198;
    const citiH = 132;
    makeHeroTowerBox(34, citiH, 42, baseGlassMat, citiX, citiZ);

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
    const citiScreen = new THREE.Mesh(new THREE.PlaneGeometry(38, 74), citiLedMat);
    citiScreen.position.set(citiX - 17.6, GROUND_Y + 76, citiZ);
    citiScreen.rotation.y = -Math.PI / 2;
    group.add(citiScreen);
    registerCollider(citiX, citiZ, 18, 22, citiH);

    // Aurora Plaza (震旦大厦) — Iconic dazzling BRIGHT GOLDEN waterfront tower directly in front of Shanghai Tower!
    const aurX = 242;
    const aurZ = 124;
    const aurH = 138;
    const aurMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4c842,
        map: glassTex2.map,
        emissiveMap: glassTex2.emissiveMap,
        emissive: new THREE.Color(0xffc938),
        emissiveIntensity: 1.15,
        roughnessMap: glassTex2.roughnessMap,
        bumpMap: glassTex2.bumpMap,
        bumpScale: 0.42,
        roughness: 0.22,
        metalness: 0.86,
        envMapIntensity: 1.8
      }),
      0.24,
      1.35
    );
    const aurTrimMat = new THREE.MeshStandardMaterial({
      color: 0xffd966,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.7
    });
    makeHeroTowerBox(32, aurH, 34, aurMat, aurX, aurZ);
    // Iconic rounded golden glass front bow & top golden crown band (matches skyline photo!)
    const aurBow = new THREE.Mesh(
      new THREE.CylinderGeometry(16.2, 16.2, aurH - 2, 20, 1, false, Math.PI * 0.5, Math.PI),
      aurMat
    );
    aurBow.position.set(aurX - 11, GROUND_Y + (aurH - 2) * 0.5, aurZ);
    aurBow.castShadow = true;
    group.add(aurBow);
    const aurCrown = new THREE.Mesh(new THREE.CylinderGeometry(16.6, 16.6, 5.5, 20), aurTrimMat);
    aurCrown.position.set(aurX - 6, GROUND_Y + aurH + 1.5, aurZ);
    group.add(aurCrown);

    const aurLedMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: auroraLedTex,
        emissiveMap: auroraLedTex,
        emissive: new THREE.Color(0xffd78c),
        emissiveIntensity: 1.7
      }),
      0.22,
      1.95
    );
    const aurScreen = new THREE.Mesh(new THREE.PlaneGeometry(24, 54), aurLedMat);
    aurScreen.position.set(aurX - 27.4, GROUND_Y + 66, aurZ);
    aurScreen.rotation.y = -Math.PI / 2;
    group.add(aurScreen);
    registerCollider(aurX, aurZ, 22, 18, aurH);

    // IFC Twin Towers (上海国金中心双子塔) — Center of skyline directly behind Super Brand Mall & north-west of Jin Mao!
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
      { x: 342, z: 24, h: 178 },
      { x: 372, z: 58, h: 168 }
    ];
    for (const s of ifcSpecs) {
      makeHeroTowerBox(28, s.h, 28, baseGlassMat, s.x, s.z);
      // Iconic angled slanted diamond crystal tops (matches skyline photo!)
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(11, 20, 18, 4), ifcCrownMat);
      crown.rotation.y = Math.PI / 4;
      crown.position.set(s.x, GROUND_Y + s.h + 10.5, s.z);
      group.add(crown);
      registerCollider(s.x, s.z, 15, 15, s.h + 18);
    }

    // =========================================================================
    // 5B. REAL-SKYLINE FRONTLINE LANDMARKS (From User's Map & Lujiazui Photo!)
    //     1) 上海国际会议中心 (Twin Turquoise Glass Globes — Far Left Waterfront!)
    //     2) 正大广场 (Super Brand Mall — Colorful Curved Center Mall!)
    //     3) 浦东香格里拉大酒店 (Terracotta Pitched-Roof Hotel — Center-Right!)
    // =========================================================================

    // 1) Shanghai International Conference Center (上海国际会议中心) at (186, -158)
    {
      const iccX = 186;
      const iccZ = -158;
      const iccGroup = new THREE.Group();
      iccGroup.position.set(iccX, GROUND_Y, iccZ);

      const iccBaseMat = new THREE.MeshStandardMaterial({ color: 0xd8dde4, roughness: 0.55, metalness: 0.18 });
      const iccGlobeMat = trackNightMat(
        new THREE.MeshStandardMaterial({
          color: 0x268da6,
          emissive: new THREE.Color(0x1db8d8),
          emissiveIntensity: 0.9,
          roughness: 0.18,
          metalness: 0.72,
          envMapIntensity: 1.7
        }),
        0.14,
        1.15
      );
      const iccRibMat = new THREE.MeshStandardMaterial({
        color: 0xcfd9e2,
        roughness: 0.35,
        metalness: 0.75,
        wireframe: true
      });
      const iccContinentMat = new THREE.MeshStandardMaterial({
        color: 0xc2483e,
        emissive: 0x992822,
        emissiveIntensity: 0.35,
        roughness: 0.4
      });

      // Sleek white-stone exhibition podium linking the twin globes
      const podium = new THREE.Mesh(new THREE.BoxGeometry(36, 13, 44), iccBaseMat);
      podium.position.set(2, 6.5, 0);
      podium.castShadow = true;
      iccGroup.add(podium);

      // Large West Waterfront Turquoise Globe (d ~ 33m) + geodesic wireframe + red sculptural continent patches!
      const bigGlobe = new THREE.Mesh(new THREE.SphereGeometry(16.5, 24, 18), iccGlobeMat);
      bigGlobe.position.set(-4, 21.5, -5);
      bigGlobe.castShadow = true;
      iccGroup.add(bigGlobe);

      const bigCage = new THREE.Mesh(new THREE.SphereGeometry(16.75, 16, 12), iccRibMat);
      bigCage.position.copy(bigGlobe.position);
      iccGroup.add(bigCage);

      // Subtle iconic red/coral world-map sculptural reliefs on the globe (visible in photo!)
      for (const a of [-0.5, 0.35, 2.5]) {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(16.82, 8, 6, a, 0.55, 0.75, 0.55), iccContinentMat);
        patch.position.copy(bigGlobe.position);
        iccGroup.add(patch);
      }

      // Secondary East Turquoise Globe (d ~ 25m)
      const smallGlobe = new THREE.Mesh(new THREE.SphereGeometry(12.2, 20, 14), iccGlobeMat);
      smallGlobe.position.set(11, 18.5, 12);
      smallGlobe.castShadow = true;
      iccGroup.add(smallGlobe);

      const smallCage = new THREE.Mesh(new THREE.SphereGeometry(12.42, 14, 10), iccRibMat);
      smallCage.position.copy(smallGlobe.position);
      iccGroup.add(smallCage);

      group.add(iccGroup);
      registerCollider(iccX, iccZ, 22, 24, 38);
    }

    // 2) Super Brand Mall (正大广场) — Center waterfront colorful curved terraced mall right in front of IFC!
    {
      const sbmX = 232;
      const sbmZ = 14;
      const sbmGroup = new THREE.Group();
      sbmGroup.position.set(sbmX, GROUND_Y, sbmZ);

      const sbmBodyMat = trackNightMat(
        new THREE.MeshStandardMaterial({
          color: 0xc97046,
          emissive: new THREE.Color(0xd96b38),
          emissiveIntensity: 0.75,
          roughness: 0.45,
          metalness: 0.25
        }),
        0.08,
        0.95
      );
      const sbmGoldCrownMat = trackNightMat(
        new THREE.MeshStandardMaterial({
          color: 0xf2c94c,
          emissive: new THREE.Color(0xffbe2e),
          emissiveIntensity: 1.0,
          roughness: 0.32,
          metalness: 0.45
        }),
        0.16,
        1.25
      );
      const sbmBlueGlassMat = trackNightMat(
        new THREE.MeshStandardMaterial({
          color: 0x3b86b8,
          emissive: new THREE.Color(0x3298db),
          emissiveIntensity: 0.85,
          roughness: 0.22,
          metalness: 0.72
        }),
        0.1,
        1.1
      );

      // Main broad retail block + curved west drum facade facing Huangpu River
      const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(30, 36, 46), sbmBodyMat);
      mainBlock.position.set(2, 18, 0);
      mainBlock.castShadow = true;
      sbmGroup.add(mainBlock);

      const curvedDrum = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 38, 22), sbmBodyMat);
      curvedDrum.position.set(-5, 19, -4);
      curvedDrum.castShadow = true;
      sbmGroup.add(curvedDrum);

      // Horizontal colorful architectural bands & glass atrium stripes (signature Super Brand Mall silhouette!)
      for (const bandY of [10, 18, 26, 33]) {
        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(20.45, 20.45, 2.2, 22),
          bandY === 33 ? sbmGoldCrownMat : bandY === 18 ? sbmBlueGlassMat : sbmGoldCrownMat
        );
        band.position.set(-5, bandY, -4);
        sbmGroup.add(band);
      }
      // Iconic sunny-yellow upper roof rim & north blue-glass commercial wing
      const roofRim = new THREE.Mesh(new THREE.CylinderGeometry(20.9, 20.9, 3.6, 22), sbmGoldCrownMat);
      roofRim.position.set(-5, 38.5, -4);
      sbmGroup.add(roofRim);

      const northWing = new THREE.Mesh(new THREE.BoxGeometry(24, 30, 18), sbmBlueGlassMat);
      northWing.position.set(-2, 15, -24);
      sbmGroup.add(northWing);

      group.add(sbmGroup);
      registerCollider(sbmX, sbmZ, 24, 30, 40);
    }

    // 3) Pudong Shangri-La Hotel (浦东香格里拉大酒店) — Warm terracotta hotel w/ orange pitched roof!
    {
      const shX = 234;
      const shZ = 74;
      const shGroup = new THREE.Group();
      shGroup.position.set(shX, GROUND_Y, shZ);

      const terracottaMat = trackNightMat(
        new THREE.MeshStandardMaterial({
          color: 0xc28a70,
          map: bundTex.map,
          emissiveMap: bundTex.emissiveMap,
          emissive: new THREE.Color(0xffb470),
          emissiveIntensity: 0.95,
          roughness: 0.58,
          metalness: 0.14
        }),
        0.06,
        1.15
      );
      const orangeRoofMat = trackNightMat(
        new THREE.MeshStandardMaterial({
          color: 0xd96832,
          emissive: new THREE.Color(0xc95520),
          emissiveIntensity: 0.65,
          roughness: 0.45,
          metalness: 0.25
        }),
        0.08,
        0.85
      );

      // River Wing (famous warm pink-terracotta block with stepped sloped orange roof in the photo!)
      const riverWingH = 74;
      const riverWing = new THREE.Mesh(new THREE.BoxGeometry(26, riverWingH, 32), terracottaMat);
      riverWing.position.set(-4, riverWingH * 0.5, 0);
      riverWing.castShadow = true;
      shGroup.add(riverWing);

      const roofSlope = new THREE.Mesh(new THREE.CylinderGeometry(12, 20.5, 11, 4), orangeRoofMat);
      roofSlope.rotation.y = Math.PI / 4;
      roofSlope.position.set(-4, riverWingH + 5.5, 0);
      shGroup.add(roofSlope);

      // Grand Tower (sleek curved blue-green glass wing right behind/south of River Wing!)
      const grandTowerH = 114;
      const grandTower = new THREE.Mesh(new THREE.CylinderGeometry(14, 15, grandTowerH, 16), baseGlassMat);
      grandTower.position.set(12, grandTowerH * 0.5, 8);
      grandTower.castShadow = true;
      shGroup.add(grandTower);

      group.add(shGroup);
      registerCollider(shX, shZ, 22, 22, grandTowerH);
    }
  }

  // =========================================================================
  // 6. THE BUND HERITAGE ROW (外滩万国建筑博览群 — Photorealistic Reference Rebuild!)
  // =========================================================================
  {
    const bundWallMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: bundTex.map,
        emissiveMap: bundTex.emissiveMap,
        emissive: new THREE.Color(0xffbd59),
        emissiveIntensity: 1.55,
        bumpMap: bundTex.bumpMap,
        bumpScale: 0.72,
        roughness: 0.7,
        metalness: 0.1
      }),
      0.03,
      1.65
    );

    // Rusticated warm granite ground-floor plinth material
    const plinthMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0x9b8c76,
        emissive: new THREE.Color(0x9a6220),
        emissiveIntensity: 0.75,
        roughness: 0.82,
        metalness: 0.06
      }),
      0.02,
      0.95
    );

    // Warm golden-lit carved stone columns, pediments, balustrades & cornices (matches Photo #2!)
    const graniteTrimMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0xcabaa2,
        emissive: new THREE.Color(0xd99232),
        emissiveIntensity: 0.85,
        roughness: 0.62,
        metalness: 0.1
      }),
      0.02,
      1.15
    );

    // Iconic Peace Hotel Emerald-Green Oxidized Copper Roof (glowing vividly like Photo #1!)
    const emeraldCopperMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e8f5a,
        emissive: new THREE.Color(0x1fd46e),
        emissiveIntensity: 1.45,
        roughness: 0.35,
        metalness: 0.45
      }),
      0.08,
      1.65
    );

    // Classic Oxidized Verdigris Copper Roof & Domes
    const copperRoofMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0x3a7d68,
        emissive: new THREE.Color(0x286652),
        emissiveIntensity: 0.6,
        roughness: 0.4,
        metalness: 0.55
      }),
      0.04,
      0.75
    );

    // Iconic HSBC Golden-Illuminated Neoclassical Dome (glows bright amber gold like Photo #1!)
    const goldenDomeMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        color: 0xd4b686,
        emissive: new THREE.Color(0xffba4a),
        emissiveIntensity: 1.85,
        roughness: 0.32,
        metalness: 0.52
      }),
      0.05,
      2.1
    );

    // Bank of China Shanghai Traditional Chinese Roof & Warm Cream Art Deco Facade
    const bocMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: bundTex.map,
        emissiveMap: bundTex.emissiveMap,
        color: 0xd6c7ae,
        emissive: new THREE.Color(0xffc970),
        emissiveIntensity: 1.5,
        bumpMap: bundTex.bumpMap,
        bumpScale: 0.65,
        roughness: 0.66
      }),
      0.03,
      1.6
    );

    const flagMat = new THREE.MeshStandardMaterial({
      color: 0xd91c24,
      emissive: 0x801015,
      emissiveIntensity: 0.5,
      side: THREE.DoubleSide
    });

    // Helper: meter-scaled UV Bund heritage block with rusticated plinth, 3D columns, pediments & rooftop balustrade!
    function buildBundPalace(bx, bz, w, h, d, wallMaterial, opts = {}) {
      const pg = new THREE.Group();
      pg.position.set(bx, GROUND_Y, bz);

      // 1. Rusticated Stone Ground-Floor Plinth (height ~7.5m)
      const plinthH = 7.5;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, plinthH, d + 1.2), plinthMat);
      plinth.position.y = plinthH * 0.5;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      pg.add(plinth);

      // Horizontal string-course stone belt above plinth
      const belt1 = new THREE.Mesh(new THREE.BoxGeometry(w + 2.2, 1.1, d + 2.0), graniteTrimMat);
      belt1.position.y = plinthH + 0.4;
      pg.add(belt1);

      // 2. Main Classical Body with Meter-Scaled UVs
      const bodyH = h - plinthH;
      const bodyGeo = new THREE.BoxGeometry(w, bodyH, d);
      const uv = bodyGeo.attributes.uv;
      const norm = bodyGeo.attributes.normal;
      for (let i = 0; i < uv.count; i++) {
        if (Math.abs(norm.getY(i)) > 0.5) uv.setXY(i, 0.02, 0.01);
        else if (Math.abs(norm.getX(i)) > 0.5) uv.setXY(i, uv.getX(i) * (d / 28), uv.getY(i) * (bodyH / 26));
        else uv.setXY(i, uv.getX(i) * (w / 28), uv.getY(i) * (bodyH / 26));
      }
      const body = new THREE.Mesh(bodyGeo, wallMaterial);
      body.position.y = plinthH + bodyH * 0.5;
      body.castShadow = true;
      body.receiveShadow = true;
      pg.add(body);

      // 3. Protruding 3D Fluted Corinthian Stone Columns along East Waterfront Facade (+X)!
      const colCount = Math.max(4, Math.floor(d / 6.2));
      const colH = bodyH * 0.72;
      const colBaseY = plinthH + 1.2;
      for (let i = 0; i <= colCount; i++) {
        const cz = -d * 0.46 + (i / colCount) * (d * 0.92);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, colH, 10), graniteTrimMat);
        col.position.set(w * 0.5 + 0.55, colBaseY + colH * 0.5, cz);
        pg.add(col);

        // Carved classical column capital
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.9, 1.65), graniteTrimMat);
        cap.position.set(w * 0.5 + 0.55, colBaseY + colH + 0.35, cz);
        pg.add(cap);
      }

      // 4. Grand Classical Triangular Entrance Pediment (山花) facing East (+X)
      if (opts.pediment !== false) {
        const pedW = Math.min(18, d * 0.42);
        const ped = new THREE.Mesh(new THREE.ConeGeometry(pedW * 0.62, 4.6, 3), graniteTrimMat);
        ped.rotation.y = Math.PI / 6;
        ped.scale.set(0.28, 1, 1.15);
        ped.position.set(w * 0.5 + 1.1, h + 2.2, 0);
        pg.add(ped);
      }

      // 5. Elaborate Multi-Tiered Roof Cornice & Carved Balustrade Parapet!
      const cornice1 = new THREE.Mesh(new THREE.BoxGeometry(w + 2.6, 1.4, d + 2.6), graniteTrimMat);
      cornice1.position.y = h + 0.5;
      pg.add(cornice1);

      const cornice2 = new THREE.Mesh(new THREE.BoxGeometry(w + 3.4, 0.9, d + 3.4), graniteTrimMat);
      cornice2.position.y = h + 1.5;
      pg.add(cornice2);

      // Rooftop balustrade parapet rim + corner stone urns/finials
      const balH = 1.9;
      const balWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, balH, d + 1.4), graniteTrimMat);
      balWall.position.set(w * 0.5 + 0.4, h + 2.6, 0);
      pg.add(balWall);

      for (const sz of [-1, 1]) {
        const finial = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.2, 1.8), graniteTrimMat);
        finial.position.set(w * 0.5 + 0.5, h + 3.2, sz * (d * 0.48));
        pg.add(finial);
      }

      // Optional iconic red flag on rooftop flagpole (visible in Photo #2!)
      if (opts.flag) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 11, 6), graniteTrimMat);
        pole.position.set(w * 0.35, h + 7.5, 0);
        pg.add(pole);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.4), flagMat);
        flag.position.set(w * 0.35 - 1.9, h + 11.4, 0);
        pg.add(flag);
      }

      group.add(pg);
      registerCollider(bx, bz, w / 2 + 1.4, d / 2 + 1.2, h);
      return pg;
    }

    // Individual Bund Heritage Blocks separated by real Shanghai East-West cross-streets!
    // Every pair of palaces has a 18m-42m paved street corridor (Beijing Rd, Dianchi Rd, Nanjing Rd,
    // Jiujiang Rd, Hankou Rd, Fuzhou Rd, Yan'an Rd, Jinling Rd) running straight into Puxi!
    const bundBuildings = [
      // North of Beijing Rd E (z = -210)
      { z: -242, w: 36, d: 32, h: 32, style: 'classical', flag: false },
      // Between Beijing Rd E (-210) & Dianchi Rd (-146)
      { z: -176, w: 36, d: 32, h: 36, style: 'domeSmall', flag: true },
      // Bank of China Shanghai (中国银行大楼) — Between Dianchi Rd (-146) & Nanjing Rd E (-60)
      { z: -114, w: 36, d: 32, h: 66, style: 'boc', flag: false },
      // Peace Hotel / Sassoon House (和平饭店北楼) — Iconic South corner of Nanjing Rd E (-60) & Jiujiang Rd (-2)
      { z: -30, w: 38, d: 34, h: 52, style: 'peace', flag: true },
      // Palace Hotel / AIA Mansion (汇中饭店) — Between Jiujiang Rd (-2) & Hankou Rd (+46)
      { z: 23, w: 36, d: 28, h: 34, style: 'turrets', flag: false },
      // Customs House (江海关大楼 — Big Ching Clock Tower) — Between Hankou Rd (+46) & Fuzhou Rd (+98)
      { z: 72, w: 38, d: 32, h: 46, style: 'customs', flag: true },
      // HSBC / SPD Bank Building (浦发银行大楼 — Golden Dome) — Between Fuzhou Rd (+98) & Yan'an Rd (+165)
      { z: 126, w: 40, d: 36, h: 40, style: 'hsbc', flag: true },
      // South Bund Palaces (Waldorf Astoria / Bund No. 2 / Bund No. 1) separated by Jinling & Xinyongan Rds!
      { z: 204, w: 36, d: 32, h: 34, style: 'classical', flag: false },
      { z: 262, w: 36, d: 32, h: 38, style: 'domeSmall', flag: true },
      { z: 320, w: 36, d: 32, h: 36, style: 'turrets', flag: false }
    ];

    const clockMat = trackNightMat(
      new THREE.MeshStandardMaterial({
        map: clockTex,
        emissiveMap: clockTex,
        emissive: new THREE.Color(0xfff0c2),
        emissiveIntensity: 2.1
      }),
      0.2,
      2.4
    );

    for (const b of bundBuildings) {
      const { west } = getRiverBanks(b.z);
      const bx = west - 74;
      const mat = b.style === 'boc' ? bocMat : bundWallMat;
      const pg = buildBundPalace(bx, b.z, b.w, b.h, b.d, mat, {
        pediment: b.style !== 'peace' && b.style !== 'boc',
        flag: b.flag
      });

      if (b.style === 'peace') {
        // Iconic Peace Hotel Stepped Art Deco Tower + Vivid Emerald-Green Copper Pyramid Spire!
        const step1 = new THREE.Mesh(new THREE.BoxGeometry(24, 14, 24), bundWallMat);
        step1.position.set(5, b.h + 7, 0);
        pg.add(step1);

        const stepCornice = new THREE.Mesh(new THREE.BoxGeometry(26, 1.5, 26), graniteTrimMat);
        stepCornice.position.set(5, b.h + 14.5, 0);
        pg.add(stepCornice);

        const pyramid = new THREE.Mesh(new THREE.ConeGeometry(16.5, 25, 4), emeraldCopperMat);
        pyramid.rotation.y = Math.PI / 4;
        pyramid.position.set(5, b.h + 27.5, 0);
        pg.add(pyramid);

        // Corner emerald spire finials
        for (const sz of [-15, 15]) {
          const cap = new THREE.Mesh(new THREE.ConeGeometry(4.2, 8.5, 4), emeraldCopperMat);
          cap.rotation.y = Math.PI / 4;
          cap.position.set(12, b.h + 6, sz);
          pg.add(cap);
        }
      } else if (b.style === 'boc') {
        // Bank of China Shanghai Traditional 4-Eave Chinese Hipped Roof (matching Photo #1!)
        const crownBase = new THREE.Mesh(new THREE.BoxGeometry(32, 6, 32), graniteTrimMat);
        crownBase.position.set(0, b.h + 3, 0);
        pg.add(crownBase);
        const chineseRoof = new THREE.Mesh(new THREE.ConeGeometry(25, 10, 4), copperRoofMat);
        chineseRoof.rotation.y = Math.PI / 4;
        chineseRoof.position.set(0, b.h + 11, 0);
        pg.add(chineseRoof);
      } else if (b.style === 'customs') {
        // Iconic Customs House Stepped Big Ching Clock Tower (matching Photo #1 & #2!)
        const baseDrum = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), bundWallMat);
        baseDrum.position.set(8, b.h + 6, 0);
        pg.add(baseDrum);

        const clockShaft = new THREE.Mesh(new THREE.BoxGeometry(14.5, 22, 14.5), bundWallMat);
        clockShaft.position.set(8, b.h + 22, 0);
        pg.add(clockShaft);

        const clockTrim = new THREE.Mesh(new THREE.BoxGeometry(16, 1.6, 16), graniteTrimMat);
        clockTrim.position.set(8, b.h + 33.2, 0);
        pg.add(clockTrim);

        // 4 Brilliant Illuminated Clock Faces
        const faceGeo = new THREE.CircleGeometry(4.8, 24);
        const offsets = [
          { dx: 7.45, dz: 0, ry: Math.PI / 2 },
          { dx: -7.45, dz: 0, ry: -Math.PI / 2 },
          { dx: 0, dz: 7.45, ry: 0 },
          { dx: 0, dz: -7.45, ry: Math.PI }
        ];
        for (const o of offsets) {
          const cf = new THREE.Mesh(faceGeo, clockMat);
          cf.position.set(8 + o.dx, b.h + 24, o.dz);
          cf.rotation.y = o.ry;
          pg.add(cf);
        }

        // Stepped golden lantern belfry & needle spire
        const lantern = new THREE.Mesh(new THREE.BoxGeometry(9.5, 8, 9.5), graniteTrimMat);
        lantern.position.set(8, b.h + 38, 0);
        pg.add(lantern);

        const cap = new THREE.Mesh(new THREE.ConeGeometry(6.8, 9.5, 4), goldenDomeMat);
        cap.rotation.y = Math.PI / 4;
        cap.position.set(8, b.h + 46.5, 0);
        pg.add(cap);

        const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.5, 11, 6), goldenDomeMat);
        needle.position.set(8, b.h + 56, 0);
        pg.add(needle);
      } else if (b.style === 'hsbc') {
        // Iconic HSBC / SPD Bank Golden-Illuminated Neoclassical Drum & Grand Dome (matching Photo #1!)
        const attic = new THREE.Mesh(new THREE.BoxGeometry(28, 7, 30), graniteTrimMat);
        attic.position.set(4, b.h + 3.5, 0);
        pg.add(attic);

        const drum = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 13.4, 10, 28), graniteTrimMat);
        drum.position.set(4, b.h + 11.5, 0);
        pg.add(drum);

        // Ring of classical miniature columns around dome drum
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          const dc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 9.5, 8), graniteTrimMat);
          dc.position.set(4 + Math.cos(a) * 13.1, b.h + 11.5, Math.sin(a) * 13.1);
          pg.add(dc);
        }

        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(12.4, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
          goldenDomeMat
        );
        dome.position.set(4, b.h + 16.5, 0);
        pg.add(dome);

        const lantern = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, 5.5, 12), goldenDomeMat);
        lantern.position.set(4, b.h + 30.5, 0);
        pg.add(lantern);
      } else if (b.style === 'turrets') {
        // Corner Baroque Twin Cupola Turrets (classic Palace Hotel / Bund mansions!)
        for (const sz of [-1, 1]) {
          const turDrum = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 7.5, 16), graniteTrimMat);
          turDrum.position.set(12, b.h + 5, sz * (b.d * 0.38));
          pg.add(turDrum);
          const turDome = new THREE.Mesh(
            new THREE.SphereGeometry(4.3, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
            copperRoofMat
          );
          turDome.position.set(12, b.h + 8.6, sz * (b.d * 0.38));
          pg.add(turDome);
        }
      } else if (b.style === 'domeSmall') {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 8.4, 6, 20), graniteTrimMat);
        drum.position.set(6, b.h + 4, 0);
        pg.add(drum);
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(8.0, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
          copperRoofMat
        );
        dome.position.set(6, b.h + 7, 0);
        pg.add(dome);
      }
    }

    // BONUS ICON FROM PHOTO #1: THE BUND CENTER (外滩中心 · 威斯汀金莲花皇冠大厦)!
    // Towering right behind HSBC & Customs House with its unmistakable glowing Golden Lotus Crown!
    {
      const bcX = -355;
      const bcZ = 118;
      const bcH = 166;
      const bcMat = trackNightMat(
        new THREE.MeshStandardMaterial({
          map: glassTex1.map,
          emissiveMap: glassTex1.emissiveMap,
          emissive: new THREE.Color(0xffe0a8),
          emissiveIntensity: 0.9,
          roughnessMap: glassTex1.roughnessMap,
          bumpMap: glassTex1.bumpMap,
          bumpScale: 0.45,
          roughness: 0.35,
          metalness: 0.72,
          envMapIntensity: 1.4
        }),
        0.04,
        1.0
      );
      const bcGeo = new THREE.BoxGeometry(34, bcH, 34);
      const uv = bcGeo.attributes.uv;
      const norm = bcGeo.attributes.normal;
      for (let i = 0; i < uv.count; i++) {
        if (Math.abs(norm.getY(i)) > 0.5) uv.setXY(i, 0.02, 0.01);
        else uv.setXY(i, uv.getX(i) * (34 / 24), uv.getY(i) * (bcH / 36));
      }
      const bcBody = new THREE.Mesh(bcGeo, bcMat);
      bcBody.position.set(bcX, GROUND_Y + bcH * 0.5, bcZ);
      bcBody.castShadow = true;
      group.add(bcBody);

      // Iconic Glowing Golden Lotus Petal Crown (金莲花皇冠顶 — unmistakable in Photo #1!)
      const lotusMat = trackNightMat(
        new THREE.MeshStandardMaterial({
          color: 0xffe096,
          emissive: new THREE.Color(0xffb838),
          emissiveIntensity: 2.3,
          roughness: 0.25,
          metalness: 0.7,
          side: THREE.DoubleSide
        }),
        0.2,
        2.5
      );
      const lotusCore = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 11.5, 18, 12, 1, true), lotusMat);
      lotusCore.position.set(bcX, GROUND_Y + bcH + 9, bcZ);
      group.add(lotusCore);

      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.ConeGeometry(4.4, 21, 3), lotusMat);
        petal.position.set(bcX + Math.cos(a) * 14.5, GROUND_Y + bcH + 11, bcZ + Math.sin(a) * 14.5);
        petal.rotation.order = 'YXZ';
        petal.rotation.y = -a;
        petal.rotation.z = -0.32; // Flaring gracefully outward like lotus petals!
        group.add(petal);
      }

      registerCollider(bcX, bcZ, 18, 18, bcH + 22);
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
    update(time, nightFactor, raveState = null) {
      const raveOn = Boolean(raveState && raveState.active);
      const bass = raveState?.bass ?? 0.5;

      for (let i = 0; i < nightMaterials.length; i++) {
        const item = nightMaterials[i];
        if (raveOn) {
          // Entire Lujiazui & Bund Landmark Skyline erupts into vivid saturated club lighting!
          const hue = (time * 0.3 + i * 0.13) % 1;
          item.mat.emissive.setHSL(hue, 0.95, 0.50);
          item.mat.emissiveIntensity = Math.min(1.65, Math.max(0.85, item.nightIntensity * (0.72 + bass * 0.48)));
        } else {
          item.mat.emissive.lerp(item.baseEmissive, 0.12);
          item.mat.emissiveIntensity = THREE.MathUtils.lerp(
            item.dayIntensity,
            item.nightIntensity,
            nightFactor
          );
        }
      }
      // Subtle dynamic Shanghai evening light show on Oriental Pearl & Shanghai Tower when not in rave mode
      if (!raveOn && nightFactor > 0.25) {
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
