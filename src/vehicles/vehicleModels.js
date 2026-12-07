import * as THREE from 'three';
import { createContactShadow } from '../world/humanFactory.js';

function createHeroFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Warm sun-kissed athletic skin base
  const grad = ctx.createRadialGradient(128, 122, 18, 128, 128, 128);
  grad.addColorStop(0, '#f0c4a0');
  grad.addColorStop(0.7, '#dfa980');
  grad.addColorStop(1, '#c98f66');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle cheekbone & jawline definition
  ctx.fillStyle = 'rgba(130, 74, 44, 0.16)';
  ctx.beginPath();
  ctx.ellipse(84, 154, 24, 14, -0.35, 0, Math.PI * 2);
  ctx.ellipse(172, 154, 24, 14, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Sharp masculine black eyebrows
  ctx.strokeStyle = '#181418';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(76, 98);
  ctx.quadraticCurveTo(96, 91, 114, 98);
  ctx.moveTo(180, 98);
  ctx.quadraticCurveTo(160, 91, 142, 98);
  ctx.stroke();

  // Expressive dark eyes with crisp white catchlights
  for (const ex of [96, 160]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, 116, 13, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1c1514';
    ctx.beginPath();
    ctx.arc(ex, 116, 6.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2.2, 113.8, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Defined nose bridge shadow
  ctx.strokeStyle = 'rgba(135, 78, 48, 0.42)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 108);
  ctx.lineTo(125, 144);
  ctx.quadraticCurveTo(128, 150, 135, 144);
  ctx.stroke();

  // Confident warm smile
  ctx.strokeStyle = '#9c5246';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(106, 174);
  ctx.quadraticCurveTo(128, 186, 150, 174);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reusable Sculpted Protagonist: Black-Haired Muscular Gym Guy in Fitted Tank Top & Athletic Shorts!
function buildGymHeroAvatar(faceTex) {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe4b089, roughness: 0.52, metalness: 0.04 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x131317, roughness: 0.48, metalness: 0.14 });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x1a2230, roughness: 0.58, metalness: 0.1 });
  const tankTrimMat = new THREE.MeshStandardMaterial({
    color: 0x38e8ff,
    emissive: 0x1096cc,
    emissiveIntensity: 0.45,
    roughness: 0.35
  });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x151822, roughness: 0.72 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.65 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x222836, roughness: 0.48 });
  const watchMat = new THREE.MeshStandardMaterial({ color: 0x14171f, metalness: 0.65, roughness: 0.3 });
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.52 });

  // --- UPPER BODY (V-Taper Muscular Torso + Racerback Gym Tank + Sculpted Shoulders/Traps) ---
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.24;
  root.add(torsoGroup);

  // Broad muscular chest & tapered athletic waist inside fitted gym tank
  const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.175, 0.56, 16), tankMat);
  chestCore.scale.set(1.06, 1, 0.76);
  chestCore.castShadow = true;
  torsoGroup.add(chestCore);

  // Sculpted pectoral contour under tight compression tank
  for (const sx of [-1, 1]) {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10), tankMat);
    pec.scale.set(1.12, 0.85, 0.75);
    pec.position.set(sx * 0.105, 0.11, 0.125);
    torsoGroup.add(pec);
  }

  // Racerback athletic tank cutout & neon-cyan side piping (looks awesome from behind in 3rd-person chase!)
  for (const sx of [-1, 1]) {
    // Exposed upper-back shoulder blade / rear-delt skin showing athletic V-back!
    const scapSkin = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), skinMat);
    scapSkin.scale.set(0.95, 1.05, 0.5);
    scapSkin.position.set(sx * 0.155, 0.17, -0.13);
    torsoGroup.add(scapSkin);

    // Sleek vertical athletic piping stripe along side of tank
    const pipe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.48, 0.03), tankTrimMat);
    pipe.position.set(sx * 0.225, -0.02, 0);
    torsoGroup.add(pipe);
  }
  // Racerback center strap down upper spine
  const backStrap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.045), tankMat);
  backStrap.position.set(0, 0.16, -0.155);
  torsoGroup.add(backStrap);

  // Muscular trapezius muscles & strong neck (bare skin above tank neckline!)
  const traps = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.21, 0.13, 14), skinMat);
  traps.scale.set(1.12, 1, 0.78);
  traps.position.set(0, 0.30, -0.01);
  torsoGroup.add(traps);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.12, 12), skinMat);
  neck.position.set(0, 0.38, 0.01);
  torsoGroup.add(neck);

  // --- HEAD & STYLISH SHORT BLACK HAIR ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.54, 0.015);
  torsoGroup.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.158, 16, 14), skinMat);
  headMesh.scale.set(0.95, 1.08, 0.98);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Crisp front facial plate
  const facePlate = new THREE.Mesh(
    new THREE.SphereGeometry(0.156, 16, 14, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.18, Math.PI * 0.64),
    faceMat
  );
  facePlate.scale.set(0.96, 1.07, 0.99);
  facePlate.rotation.y = Math.PI / 2;
  headGroup.add(facePlate);

  // Styled Jet-Black Hair: tapered undercut crown + voluminous textured front quiff!
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.scale.set(0.98, 1.04, 1.02);
  hairCap.position.set(0, 0.025, -0.012);
  headGroup.add(hairCap);

  // Textured black hair top volume / front quiff sweep
  const hairQuiff = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.095, 0.24), hairMat);
  hairQuiff.position.set(0, 0.145, 0.03);
  hairQuiff.rotation.x = -0.16;
  headGroup.add(hairQuiff);

  // Back fade hair taper so rear chase view has crisp black hair silhouette!
  const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.115, 0.14, 12, 1, false, Math.PI * 0.65, Math.PI * 0.7), hairMat);
  hairBack.position.set(0, -0.02, -0.018);
  headGroup.add(hairBack);

  // --- SCULPTED BARE MUSCULAR ARMS (Deltoids + Biceps + Forearms + Sport Watch) ---
  function makeMuscularArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.305, 0.20, 0);

    // Rounded sculpted deltoid cap
    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.098, 12, 10), skinMat);
    delt.scale.set(1.02, 1.08, 0.98);
    delt.castShadow = true;
    shoulder.add(delt);

    // Defined bicep / upper arm
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.064, 0.28, 12), skinMat);
    upperArm.position.y = -0.16;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const bicepBump = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), skinMat);
    bicepBump.position.set(0, -0.15, 0.024);
    shoulder.add(bicepBump);

    // Tapered muscular forearm
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.044, 0.27, 10), skinMat);
    forearm.position.set(0, -0.40, 0.02);
    forearm.rotation.x = -0.08;
    shoulder.add(forearm);

    // Sleek sport fitness watch on left wrist
    if (side === -1) {
      const watch = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 6, 12), watchMat);
      watch.rotation.x = Math.PI / 2;
      watch.position.set(0, -0.49, 0.03);
      shoulder.add(watch);
    }

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
    hand.position.set(0, -0.55, 0.035);
    shoulder.add(hand);

    torsoGroup.add(shoulder);
    return shoulder;
  }

  const leftArm = makeMuscularArm(-1);
  const rightArm = makeMuscularArm(1);

  // --- ATHLETIC SHORTS & SCULPTED MUSCULAR LEGS ---
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.22, 14), shortsMat);
  pelvis.scale.set(1.04, 1, 0.8);
  pelvis.position.y = 0.88;
  root.add(pelvis);

  // Crisp white athletic waistband accent
  const waistBand = new THREE.Mesh(new THREE.CylinderGeometry(0.188, 0.188, 0.04, 14), whiteMat);
  waistBand.scale.set(1.04, 1, 0.81);
  waistBand.position.y = 0.98;
  root.add(waistBand);

  function makeMuscularLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.125, 0.84, 0);

    // Athletic short leg sleeve + crisp white side stripe
    const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.26, 12), shortsMat);
    shortLeg.position.y = -0.11;
    shortLeg.castShadow = true;
    hip.add(shortLeg);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.24, 0.035), whiteMat);
    stripe.position.set(side * 0.10, -0.11, 0);
    hip.add(stripe);

    // Sculpted bare quadriceps & knee
    const quad = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.068, 0.26, 12), skinMat);
    quad.position.y = -0.32;
    quad.castShadow = true;
    hip.add(quad);

    // Sculpted calf muscle
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.048, 0.30, 12), skinMat);
    calf.position.y = -0.58;
    hip.add(calf);

    // Crisp white crew athletic sock
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.15, 10), whiteMat);
    sock.position.y = -0.71;
    hip.add(sock);

    // Athletic running sneaker (dark upper + white foam sole)
    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.085, 0.24), shoeMat);
    shoeUpper.position.set(0, -0.79, 0.045);
    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.032, 0.255), whiteMat);
    shoeSole.position.set(0, -0.828, 0.045);
    hip.add(shoeUpper, shoeSole);

    root.add(hip);
    return hip;
  }

  const leftLeg = makeMuscularLeg(-1);
  const rightLeg = makeMuscularLeg(1);
  root.add(createContactShadow(0.45));

  return { root, torsoGroup, headGroup, pelvis, leftArm, rightArm, leftLeg, rightLeg };
}

export function createVehicleModels() {
  const models = {};
  const heroFaceTex = createHeroFaceTexture();

  // =========================================================================
  // 1. PROTAGONIST WALKER (步行漫游 — 黑发紧身背心短裤健身猛男!)
  // =========================================================================
  {
    const hero = buildGymHeroAvatar(heroFaceTex);
    models.walk = {
      group: hero.root,
      eyeHeight: 1.74,
      animate(dt, speed, steer, time) {
        const absSpd = Math.abs(speed);
        const stride = Math.min(1, absSpd / 5.5);
        const isRunning = absSpd > 8.5;
        const freq = isRunning ? 13.0 : 8.5 + absSpd * 0.5;
        const amp = isRunning ? 0.82 : 0.56;
        const swing = Math.sin(time * freq) * amp * stride;

        hero.leftLeg.rotation.x = swing;
        hero.rightLeg.rotation.x = -swing;
        hero.leftArm.rotation.x = -swing * 0.85;
        hero.rightArm.rotation.x = swing * 0.85;
        hero.leftArm.rotation.z = -0.07;
        hero.rightArm.rotation.z = 0.07;

        // Athletic forward lean when sprinting + crisp bounce & subtle shoulder rotation
        hero.torsoGroup.rotation.x = isRunning ? 0.16 * stride : 0.04 * stride;
        hero.torsoGroup.rotation.y = Math.sin(time * freq) * 0.08 * stride;
        hero.torsoGroup.position.y = 1.24 + Math.abs(Math.cos(time * freq)) * (isRunning ? 0.065 : 0.035) * stride;
      }
    };
  }

  // =========================================================================
  // 2. SHANGHAI SHARED BIKE (共享单车 — 哈啰蓝白 + 黑发背心健身主角骑行!)
  // =========================================================================
  {
    const g = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1ca3ff, roughness: 0.25, metalness: 0.65 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x191c22, roughness: 0.85 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xd8e0ea, roughness: 0.3, metalness: 0.8 });

    const wheelGeo = new THREE.TorusGeometry(0.42, 0.06, 10, 24);
    wheelGeo.rotateY(Math.PI / 2);
    const rearWheel = new THREE.Mesh(wheelGeo, tireMat);
    rearWheel.position.set(0, 0.44, -0.68);
    const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
    frontWheel.position.set(0, 0.44, 0.68);
    g.add(rearWheel, frontWheel);

    // Frame tubes
    const mainBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 8), frameMat);
    mainBar.rotation.x = Math.PI / 2 - 0.18;
    mainBar.position.set(0, 0.82, 0);
    g.add(mainBar);

    const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.72, 8), frameMat);
    seatPost.rotation.x = -0.22;
    seatPost.position.set(0, 0.82, -0.34);
    g.add(seatPost);

    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.34), tireMat);
    saddle.position.set(0, 1.18, -0.4);
    g.add(saddle);

    // Steering Fork + Handlebars + Basket
    const forkGroup = new THREE.Group();
    forkGroup.position.set(0, 0.85, 0.56);
    const forkBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 8), frameMat);
    forkBar.rotation.x = -0.22;
    forkGroup.add(forkBar);
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.78, 8), metalMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 0.42, -0.08);
    forkGroup.add(handlebar);
    // Iconic front basket
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.32), metalMat);
    basket.position.set(0, 0.2, 0.22);
    forkGroup.add(basket);
    // Front white LED lamp
    const bikeLamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc })
    );
    bikeLamp.position.set(0, 0.22, 0.4);
    forkGroup.add(bikeLamp);
    g.add(forkGroup);

    // Rear red safety light
    const rearLamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.07, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xff2644 })
    );
    rearLamp.position.set(0, 0.88, -0.92);
    g.add(rearLamp);

    // Mount the same Black-Haired Muscular Gym Protagonist naturally onto the Shared Bike!
    const rider = buildGymHeroAvatar(heroFaceTex);
    rider.torsoGroup.position.set(0, 1.56, -0.22);
    rider.torsoGroup.rotation.x = 0.28;
    rider.pelvis.position.set(0, 1.20, -0.34);
    rider.leftLeg.position.set(-0.13, 1.18, -0.34);
    rider.rightLeg.position.set(0.13, 1.18, -0.34);
    rider.leftArm.rotation.x = -1.08;
    rider.rightArm.rotation.x = -1.08;
    rider.leftArm.rotation.z = -0.08;
    rider.rightArm.rotation.z = 0.08;
    g.add(rider.root);

    let pedalPhase = 0;

    models.bike = {
      group: g,
      eyeHeight: 1.92,
      animate(dt, speed, steer) {
        rearWheel.rotation.x += speed * dt * 2.2;
        frontWheel.rotation.x += speed * dt * 2.2;
        forkGroup.rotation.y = steer * 0.45;
        g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -steer * Math.min(1, Math.abs(speed) / 14) * 0.26, dt * 8);

        // Live pedaling leg motion synced to bike speed!
        pedalPhase += speed * dt * 1.15;
        const pedalAmp = Math.min(1, Math.abs(speed) / 2.5);
        rider.leftLeg.rotation.x = -0.36 + Math.sin(pedalPhase) * 0.56 * pedalAmp;
        rider.rightLeg.rotation.x = -0.36 - Math.sin(pedalPhase) * 0.56 * pedalAmp;
        rider.torsoGroup.rotation.y = steer * 0.14;
      }
    };
  }

  // =========================================================================
  // 3. SHANGHAI NEV ELECTRIC SUPERCAR (电动超跑)
  // =========================================================================
  {
    const g = new THREE.Group();
    const paintMat = new THREE.MeshStandardMaterial({
      color: 0x162944,
      roughness: 0.16,
      metalness: 0.88
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0a1322,
      roughness: 0.08,
      metalness: 0.95
    });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x14171e, roughness: 0.7 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e6, roughness: 0.25, metalness: 0.9 });
    const cyanLed = new THREE.MeshBasicMaterial({ color: 0x56f0ff });
    const headLed = new THREE.MeshBasicMaterial({ color: 0xfffce8 });
    const tailLed = new THREE.MeshStandardMaterial({
      color: 0xff1e3c,
      emissive: 0xff1634,
      emissiveIntensity: 2.2
    });

    // Sculpted low-slung supercar chassis
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.58, 4.75), paintMat);
    lowerBody.position.set(0, 0.56, 0);
    lowerBody.castShadow = true;
    g.add(lowerBody);

    // Tapered aerodynamic nose
    const nose = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.36, 1.0), paintMat);
    nose.position.set(0, 0.48, 2.35);
    nose.rotation.x = 0.14;
    g.add(nose);

    // Teardrop glass cockpit canopy
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.52, 2.35), glassMat);
    cabin.position.set(0, 1.06, -0.18);
    g.add(cabin);

    // Rear carbon wing spoiler
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.08, 0.42), glassMat);
    wing.position.set(0, 1.08, -2.22);
    g.add(wing);

    // Full-width futuristic front & rear light bars + cyan side skirts
    const frontBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.11, 0.1), headLed);
    frontBar.position.set(0, 0.56, 2.84);
    g.add(frontBar);

    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.13, 0.1), tailLed);
    rearBar.position.set(0, 0.68, -2.4);
    g.add(rearBar);

    for (const sx of [-1.09, 1.09]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 2.6), cyanLed);
      skirt.position.set(sx, 0.3, 0);
      g.add(skirt);
    }

    // 4 wheels with spinning alloy rims
    const wheels = [];
    const wheelCoords = [
      [-1.08, 0.38, 1.52],
      [1.08, 0.38, 1.52],
      [-1.08, 0.38, -1.48],
      [1.08, 0.38, -1.48]
    ];
    for (const [wx, wy, wz] of wheelCoords) {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 16), wheelMat);
      tire.rotation.z = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.32, 8), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim);
      g.add(wg);
      wheels.push(wg);
    }

    // Twin GTA-style Cyan-Magenta Nitro Exhaust Flame Cones
    const nitroFlames = [];
    const flameMatOuter = new THREE.MeshBasicMaterial({
      color: 0x38e8ff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const flameMatInner = new THREE.MeshBasicMaterial({
      color: 0xff55dd,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    for (const ex of [-0.52, 0.52]) {
      const fOuter = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.35, 8), flameMatOuter);
      fOuter.rotation.x = -Math.PI / 2;
      fOuter.position.set(ex, 0.34, -2.95);
      fOuter.visible = false;
      const fInner = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.85, 8), flameMatInner);
      fInner.rotation.x = -Math.PI / 2;
      fInner.position.set(ex, 0.34, -2.72);
      fInner.visible = false;
      g.add(fOuter, fInner);
      nitroFlames.push(fOuter, fInner);
    }

    // Lightweight Pooled Drift Tire Smoke Puffs (10 puffs behind rear tires!)
    const smokeGeo = new THREE.SphereGeometry(0.26, 6, 6);
    const smokePuffs = [];
    for (let i = 0; i < 10; i++) {
      const smMat = new THREE.MeshBasicMaterial({
        color: 0xeaf0f8,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      const sm = new THREE.Mesh(smokeGeo, smMat);
      sm.visible = false;
      g.add(sm);
      smokePuffs.push({ mesh: sm, mat: smMat, life: i / 10, side: i % 2 === 0 ? -1 : 1 });
    }

    // Headlight illumination spotlight for night driving!
    const headSpot = new THREE.SpotLight(0xfff5e0, 2.4, 95, Math.PI / 4.2, 0.55, 1.3);
    headSpot.position.set(0, 0.9, 2.4);
    headSpot.target.position.set(0, 0, 28);
    g.add(headSpot, headSpot.target);

    models.car = {
      group: g,
      eyeHeight: 1.24,
      headSpot,
      animate(dt, speed, steer, time, braking, _hp, _hr, boosting = false) {
        for (let i = 0; i < wheels.length; i++) {
          wheels[i].rotation.x += speed * dt * 2.4;
          if (i < 2) wheels[i].rotation.y = steer * 0.42;
        }
        tailLed.emissiveIntensity = braking ? 5.8 : 2.2;

        // Nitro flame flicker when boosting at speed!
        const showNitro = boosting && speed > 10;
        for (let i = 0; i < nitroFlames.length; i++) {
          const fl = nitroFlames[i];
          fl.visible = showNitro;
          if (showNitro) {
            const stretch = 0.85 + Math.sin(time * 42 + i * 1.7) * 0.35;
            fl.scale.set(1, stretch, 1);
          }
        }

        // Drift tire smoke billowing from rear wheels!
        const drifting = braking && Math.abs(speed) > 8 && Math.abs(steer) > 0.08;
        for (let i = 0; i < smokePuffs.length; i++) {
          const p = smokePuffs[i];
          if (drifting) {
            p.life = (p.life + dt * 2.2) % 1;
            p.mesh.visible = true;
            p.mesh.position.set(
              p.side * (1.05 + p.life * 0.45) - steer * p.life * 0.85,
              0.24 + p.life * 0.85,
              -1.6 - p.life * 2.4
            );
            const sc = 0.65 + p.life * 2.2;
            p.mesh.scale.setScalar(sc);
            p.mat.opacity = Math.sin(p.life * Math.PI) * 0.42;
          } else {
            p.mesh.visible = false;
          }
        }
      }
    };
  }

  // =========================================================================
  // 4. HUANGPU RIVER SPEEDBOAT / LUXURY CRUISER (黄浦江游艇)
  // =========================================================================
  {
    const g = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fc, roughness: 0.22, metalness: 0.25 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x13284a, roughness: 0.3, metalness: 0.5 });
    const teakMat = new THREE.MeshStandardMaterial({ color: 0x8c5b34, roughness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x102238, roughness: 0.1, metalness: 0.92 });
    const cyanTrim = new THREE.MeshBasicMaterial({ color: 0x38e8ff });

    // Main sculpted hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 6.2), whiteMat);
    hull.position.set(0, 0.45, -0.3);
    g.add(hull);

    // Pointed bow
    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.98, 2.8, 4), whiteMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.scale.set(1, 0.46, 1);
    bow.position.set(0, 0.45, 4.15);
    g.add(bow);

    // Navy hull accent band + glowing neon waterline strip
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.28, 6.25), navyMat);
    stripe.position.set(0, 0.68, -0.3);
    g.add(stripe);

    const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.08, 6.1), cyanTrim);
    glowStrip.position.set(0, 0.84, -0.3);
    g.add(glowStrip);

    // Teak cockpit floor & wraparound windshield
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 4.4), teakMat);
    deck.position.set(0, 0.96, -0.6);
    g.add(deck);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.65, 1.2), glassMat);
    windshield.position.set(0, 1.24, 1.25);
    windshield.rotation.x = -0.38;
    g.add(windshield);

    // Dynamic foaming water wake trailing behind the stern
    const wakeMat = new THREE.MeshBasicMaterial({
      color: 0xdff8ff,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });
    const wakeLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 12), wakeMat);
    wakeLeft.rotation.x = -Math.PI / 2;
    wakeLeft.rotation.z = -0.14;
    wakeLeft.position.set(-1.3, 0.08, -9.2);
    const wakeRight = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 12), wakeMat);
    wakeRight.rotation.x = -Math.PI / 2;
    wakeRight.rotation.z = 0.14;
    wakeRight.position.set(1.3, 0.08, -9.2);
    g.add(wakeLeft, wakeRight);

    models.boat = {
      group: g,
      eyeHeight: 1.75,
      animate(dt, speed, steer, time) {
        const sNorm = Math.min(1, Math.abs(speed) / 24);
        // Buoyancy bob + nose pitch-up when accelerating + bank on turn
        g.position.y += Math.sin(time * 2.6) * 0.002;
        hull.parent.children[0]; // noop reference
        wakeMat.opacity = 0.08 + sNorm * 0.48;
        wakeLeft.scale.y = 0.4 + sNorm * 1.4;
        wakeRight.scale.y = 0.4 + sNorm * 1.4;
        g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -sNorm * 0.1, dt * 4);
        g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -steer * sNorm * 0.24, dt * 5);
      }
    };
  }

  // =========================================================================
  // 5. SHANGHAI SIGHTSEEING HELICOPTER (观光直升机)
  // =========================================================================
  {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1c2536, roughness: 0.25, metalness: 0.78 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c27b, roughness: 0.3, metalness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x163858, roughness: 0.08, metalness: 0.94 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.4, metalness: 0.6 });

    // Aerodynamic fuselage
    const fuselage = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.75, 4.4), bodyMat);
    fuselage.position.set(0, 1.55, 0.2);
    fuselage.castShadow = true;
    g.add(fuselage);

    // Panoramic nose glass bubble
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.18, 16, 12), glassMat);
    nose.scale.set(0.92, 0.76, 1.25);
    nose.position.set(0, 1.5, 2.2);
    g.add(nose);

    // Champagne-gold Shanghai touring livery stripe
    const livery = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.24, 4.2), goldMat);
    livery.position.set(0, 1.35, 0.2);
    g.add(livery);

    // Tail boom & vertical fin
    const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.46, 5.2, 10), bodyMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.position.set(0, 1.75, -4.4);
    g.add(tailBoom);

    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.55, 1.1), goldMat);
    tailFin.position.set(0, 2.25, -6.75);
    tailFin.rotation.x = -0.25;
    g.add(tailFin);

    // Landing skids
    for (const sx of [-1.05, 1.05]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 8), bladeMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.22, 0.35);
      g.add(skid);
      for (const sz of [-0.9, 1.4]) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), bladeMat);
        strut.position.set(sx * 0.85, 0.62, sz);
        strut.rotation.z = sx > 0 ? 0.32 : -0.32;
        g.add(strut);
      }
    }

    // Main Rotor Mast & Spinning 4-Blade Hub
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.8, 8), bladeMat);
    mast.position.set(0, 2.75, 0.15);
    g.add(mast);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.22, 12), goldMat);
    hub.position.set(0, 3.16, 0.15);
    g.add(hub);

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 3.12, 0.15);
    const sleekBladeMat = new THREE.MeshStandardMaterial({
      color: 0x3b4454,
      roughness: 0.28,
      metalness: 0.78
    });
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.04, 0.28), sleekBladeMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 9.6), sleekBladeMat);
    const rotorDisc = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 4.8, 40),
      new THREE.MeshBasicMaterial({ color: 0xb8d4f4, transparent: true, opacity: 0.07, side: THREE.DoubleSide })
    );
    rotorDisc.rotation.x = -Math.PI / 2;
    const rotorTipRing = new THREE.Mesh(
      new THREE.RingGeometry(4.55, 4.8, 48),
      new THREE.MeshBasicMaterial({ color: 0xf0c27b, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    rotorTipRing.rotation.x = -Math.PI / 2;
    mainRotor.add(blade1, blade2, rotorDisc, rotorTipRing);
    g.add(mainRotor);

    // Tail Rotor
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.24, 2.25, -6.75);
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.6, 0.16), goldMat);
    tailRotor.add(tBlade);
    g.add(tailRotor);

    // Navigation strobes (port red, starboard green)
    const redStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2238 }));
    redStrobe.position.set(-1.12, 1.4, 0.5);
    const greenStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22ff66 }));
    greenStrobe.position.set(1.12, 1.4, 0.5);
    g.add(redStrobe, greenStrobe);

    models.heli = {
      group: g,
      eyeHeight: 1.65,
      animate(dt, speed, steer, time, braking, pitchTarget = 0, rollTarget = 0) {
        mainRotor.rotation.y += dt * 28;
        tailRotor.rotation.x += dt * 36;
        g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, pitchTarget, dt * 5);
        g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, rollTarget, dt * 5);
      }
    };
  }

  return models;
}
