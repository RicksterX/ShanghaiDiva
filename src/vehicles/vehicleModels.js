import * as THREE from 'three';

export function createVehicleModels() {
  const models = {};

  // =========================================================================
  // 1. PEDESTRIAN / WALKER (步行漫游)
  // =========================================================================
  {
    const g = new THREE.Group();
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x24344d, roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x171b24, roughness: 0.8 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c7a5, roughness: 0.6 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x38e8ff, emissive: 0x1699cc, emissiveIntensity: 0.8 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.68, 0.28), coatMat);
    torso.position.y = 1.12;
    torso.castShadow = true;
    g.add(torso);

    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.16), pantsMat);
    backpack.position.set(0, 1.15, -0.2);
    g.add(backpack);
    const packStrip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.02), accentMat);
    packStrip.position.set(0, 1.25, -0.29);
    g.add(packStrip);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), skinMat);
    head.position.y = 1.64;
    g.add(head);

    const legGeo = new THREE.BoxGeometry(0.16, 0.72, 0.18);
    legGeo.translate(0, -0.36, 0);
    const leftLeg = new THREE.Mesh(legGeo, pantsMat);
    leftLeg.position.set(-0.13, 0.78, 0);
    const rightLeg = new THREE.Mesh(legGeo, pantsMat);
    rightLeg.position.set(0.13, 0.78, 0);
    g.add(leftLeg, rightLeg);

    const armGeo = new THREE.BoxGeometry(0.13, 0.56, 0.14);
    armGeo.translate(0, -0.26, 0);
    const leftArm = new THREE.Mesh(armGeo, coatMat);
    leftArm.position.set(-0.33, 1.38, 0);
    const rightArm = new THREE.Mesh(armGeo, coatMat);
    rightArm.position.set(0.33, 1.38, 0);
    g.add(leftArm, rightArm);

    models.walk = {
      group: g,
      eyeHeight: 1.72,
      animate(dt, speed, steer, time) {
        const stride = Math.min(1, Math.abs(speed) / 6);
        const swing = Math.sin(time * (8 + Math.abs(speed) * 0.6)) * 0.55 * stride;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.8;
        rightArm.rotation.x = swing * 0.8;
        torso.position.y = 1.12 + Math.abs(Math.cos(time * 10)) * 0.04 * stride;
      }
    };
  }

  // =========================================================================
  // 2. SHANGHAI SHARED BIKE (共享单车 — 哈啰清新蓝白风格)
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

    // Stylised cyclist torso on bike
    const riderCoat = new THREE.MeshStandardMaterial({ color: 0x293b57, roughness: 0.7 });
    const riderBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.26), riderCoat);
    riderBody.position.set(0, 1.5, -0.2);
    riderBody.rotation.x = 0.25;
    g.add(riderBody);
    const riderHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xf1c7a5 })
    );
    riderHead.position.set(0, 1.94, -0.08);
    g.add(riderHead);

    models.bike = {
      group: g,
      eyeHeight: 1.85,
      animate(dt, speed, steer) {
        rearWheel.rotation.x += speed * dt * 2.2;
        frontWheel.rotation.x += speed * dt * 2.2;
        forkGroup.rotation.y = steer * 0.45;
        g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -steer * Math.min(1, Math.abs(speed) / 14) * 0.26, dt * 8);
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

    // Headlight illumination spotlight for night driving!
    const headSpot = new THREE.SpotLight(0xfff5e0, 2.4, 95, Math.PI / 4.2, 0.55, 1.3);
    headSpot.position.set(0, 0.9, 2.4);
    headSpot.target.position.set(0, 0, 28);
    g.add(headSpot, headSpot.target);

    models.car = {
      group: g,
      eyeHeight: 1.24,
      headSpot,
      animate(dt, speed, steer, time, braking) {
        for (let i = 0; i < wheels.length; i++) {
          wheels[i].rotation.x += speed * dt * 2.4;
          if (i < 2) wheels[i].rotation.y = steer * 0.42;
        }
        tailLed.emissiveIntensity = braking ? 5.0 : 2.0;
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
