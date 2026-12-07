import * as THREE from 'three';
import {
  GROUND_Y,
  getNanpuBridgeHeight,
  getWaibaiduBridgeHeight,
  getRiverBanks
} from './config.js';
import { createDetailedHead } from './humanFactory.js';

// 8 Iconic Shanghai City Sightseeing Bus Stops offset a few steps along the curb from each landmark entrance!
export const SIGHTSEEING_STOPS = [
  { id: 'w_hotel', name: '上海W酒店', icon: '✨', x: -128, z: -396, sub: '北外滩 · 3层潮堂' },
  { id: 'club_gemini', name: 'Club Gemini', icon: '🌈', x: -192, z: -256, sub: '外白渡桥 · 虹口' },
  { id: 'daimaru', name: '大丸百货', icon: '🛍️', x: -386, z: -68, sub: '南京东路步行街' },
  { id: 'bund', name: '外滩观景台', icon: '🌉', x: -164, z: 52, sub: '中山东一路万国建筑' },
  { id: 'qushui', name: '曲水兰亭', icon: '🛁', x: -162, z: 394, sub: '南外滩 · 4F汤泉' },
  { id: 'coachella', name: '科切拉音乐节', icon: '🎡', x: 416, z: 392, sub: '浦东滨江户外草坪' },
  { id: 'lujiazui', name: '陆家嘴金融城', icon: '🏢', x: 206, z: 118, sub: '滨江大道 · 三件套' },
  { id: 'pearl', name: '东方明珠塔', icon: '🗼', x: 214, z: -95, sub: '浦东核心地标' }
];

// Continuous real-road scenic route spine linking all 8 stops via Waibaidu Bridge, Bund Blvd, Nanjing Rd, Nanpu Bridge & Lujiazui Binjiang!
const ROUTE_WAYPOINTS = [
  { x: -128, z: -396, stopId: 'w_hotel' },      // 0: W Hotel Stop (a few steps East of drop-off)
  { x: -168, z: -382 },                         // 1: North approach to Waibaidu Bridge
  { x: -168, z: -300 },                         // 2: South exit of Waibaidu Bridge
  { x: -192, z: -256, stopId: 'club_gemini' },  // 3: Club Gemini Stop (a few steps South of entrance)
  { x: -176, z: -210 },                         // 4: Bund Blvd North
  { x: -170, z: -68 },                          // 5: Bund x Nanjing East Rd
  { x: -290, z: -68 },                          // 6: Nanjing East Rd Mid
  { x: -386, z: -68, stopId: 'daimaru' },       // 7: Daimaru Mall Stop (a few steps East of entrance)
  { x: -290, z: -56 },                          // 8: Return East on Nanjing Rd
  { x: -164, z: -56 },                          // 9: Bund x Nanjing Rd Southbound
  { x: -164, z: 52, stopId: 'bund' },           // 10: The Bund Observation Deck Stop
  { x: -158, z: 165 },                          // 11: Bund x Yan'an Rd
  { x: -154, z: 280 },                          // 12: South Bund Blvd
  { x: -162, z: 394, stopId: 'qushui' },        // 13: Qu Shui Lan Ting Stop (a few steps South of drop-off)
  { x: -190, z: 460 },                          // 14: Nanpu Bridge Puxi Approach
  { x: -60, z: 460 },                           // 15: Nanpu Bridge West Span
  { x: 60, z: 460 },                            // 16: Nanpu Bridge Center Crown (30m high over Huangpu River!)
  { x: 220, z: 460 },                           // 17: Nanpu Bridge East Span
  { x: 380, z: 460 },                           // 18: Nanpu Bridge Pudong Landing
  { x: 416, z: 415 },                           // 19: Turn North toward Coachella
  { x: 416, z: 392, stopId: 'coachella' },      // 20: Coachella Waterfront Festival Stop
  { x: 416, z: 220 },                           // 21: East of Coachella -> North
  { x: 245, z: 220 },                           // 22: West to Pudong Binjiang Ave
  { x: 206, z: 118, stopId: 'lujiazui' },       // 23: Lujiazui Financial Core Stop
  { x: 206, z: -10 },                           // 24: Pudong Binjiang Mid
  { x: 214, z: -95, stopId: 'pearl' }           // 25: Oriental Pearl Tower Stop
];

function createBusSignTexture(title, sub, bg = '#8b0d24', accent = '#ffd166') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 148);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 60);
  ctx.fillStyle = accent;
  ctx.font = '600 26px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(sub, 256, 114);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getRoadY(x, z) {
  const nanpu = getNanpuBridgeHeight(x, z);
  if (nanpu !== null) return nanpu;
  const waibaidu = getWaibaiduBridgeHeight(x, z);
  if (waibaidu !== null) return waibaidu;
  return GROUND_Y;
}

function buildOpenTopDoubleDeckerBus() {
  const g = new THREE.Group();

  const redBodyMat = new THREE.MeshStandardMaterial({ color: 0xc8142e, roughness: 0.24, metalness: 0.45 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xf0c264, roughness: 0.28, metalness: 0.75 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1a1d26, roughness: 0.45, metalness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xaad8ff,
    transparent: true,
    opacity: 0.38,
    roughness: 0.1,
    metalness: 0.5
  });
  const seatRedMat = new THREE.MeshStandardMaterial({ color: 0x9e1b32, roughness: 0.72 });
  const deckFloorMat = new THREE.MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.8 });
  const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfff5d4 });
  const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });

  // Lower Enclosed Deck Chassis (length 11.4m along Z, width 2.8m along X, height 2.35m)
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.25, 11.4), redBodyMat);
  lowerBody.position.y = 1.65;
  lowerBody.castShadow = true;
  g.add(lowerBody);

  // Champagne-Gold Sightseeing Livery Stripes along both sides
  const sideStripeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 11.44), goldTrimMat);
  sideStripeL.position.set(-1.42, 1.35, 0);
  const sideStripeR = sideStripeL.clone();
  sideStripeR.position.x = 1.42;
  g.add(sideStripeL, sideStripeR);

  // Lower Deck Panoramic Side & Front Windows
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.86, 1.05, 9.6), glassMat);
  sideWin.position.set(0, 2.05, -0.2);
  const frontWin = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.15, 0.1), glassMat);
  frontWin.position.set(0, 2.02, 5.71);
  g.add(sideWin, frontWin);

  // Side Branding Signboards ("上海都市观光巴士 · CITY SIGHTSEEING")
  const liveryTex = createBusSignTexture('上海都市观光巴士', 'SHANGHAI CITY SIGHTSEEING · 敞篷双层', '#b81028', '#ffd166');
  const liveryMat = new THREE.MeshBasicMaterial({ map: liveryTex });
  const signL = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.0), liveryMat);
  signL.position.set(-1.44, 3.15, -0.4);
  signL.rotation.y = -Math.PI * 0.5;
  const signR = signL.clone();
  signR.position.x = 1.44;
  signR.rotation.y = Math.PI * 0.5;
  g.add(signL, signR);

  // Front LED Destination Marquee above windshield
  const frontMarquee = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 0.48),
    new THREE.MeshBasicMaterial({ map: createBusSignTexture('都市观光 1 线', 'SHANGHAI TOUR', '#140c18', '#ffd166') })
  );
  frontMarquee.position.set(0, 3.02, 5.73);
  g.add(frontMarquee);

  // Open-Top Upper Deck Floor (y = 2.82m) & Waist-High Sightseeing Sidewalls + Clear Glass Windbreak!
  const upperFloor = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.16, 11.2), deckFloorMat);
  upperFloor.position.y = 2.82;
  const sideRailL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 11.2), redBodyMat);
  sideRailL.position.set(-1.34, 3.28, 0);
  const sideRailR = sideRailL.clone();
  sideRailR.position.x = 1.34;
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.95, 0.16), redBodyMat);
  backRail.position.set(0, 3.3, -5.58);
  const frontWindbreak = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.92, 0.12), glassMat);
  frontWindbreak.position.set(0, 3.34, 5.56);
  const goldHandrailL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 11.2), goldTrimMat);
  goldHandrailL.position.set(-1.34, 3.78, 0);
  const goldHandrailR = goldHandrailL.clone();
  goldHandrailR.position.x = 1.34;
  g.add(upperFloor, sideRailL, sideRailR, backRail, frontWindbreak, goldHandrailL, goldHandrailR);

  // 6 Rows of Plush Open-Top Sightseeing Seats (Front row z = +4.1 left open for YOUR character!)
  const passengerColors = [0xff5ca8, 0x38e8ff, 0xffd166, 0x52d68a, 0xa855f7, 0xff8c42];
  for (let row = 0; row < 6; row++) {
    const rz = 4.1 - row * 1.65;
    for (const sx of [-0.74, 0.74]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.56), seatRedMat);
      seat.position.set(sx, 3.06, rz);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.14), seatRedMat);
      back.position.set(sx, 3.44, rz - 0.24);
      g.add(seat, back);

      // Add sightseeing tourists on rows 1..5 (leaving front-row left & right completely clear for the player!)
      if (row >= 1 && (row + (sx > 0 ? 1 : 0)) % 2 === 0) {
        const pCol = passengerColors[(row * 2 + (sx > 0 ? 1 : 0)) % passengerColors.length];
        const torso = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.16, 0.48, 8),
          new THREE.MeshStandardMaterial({ color: pCol, roughness: 0.6 })
        );
        torso.position.set(sx, 3.48, rz + 0.04);
        const head = createDetailedHead({
          isFemale: row % 2 === 1,
          skinColor: 0xf2cba6,
          hairColor: 0x1c1718,
          variant: row,
          includeNeck: false
        });
        head.position.set(sx, 3.88, rz + 0.04);
        g.add(torso, head);
      }
    }
  }

  // Headlights, Taillights & 4 Spinning Wheels
  for (const lx of [-1.0, 1.0]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.08), headLightMat);
    hl.position.set(lx, 0.92, 5.72);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.08), tailLightMat);
    tl.position.set(lx, 1.05, -5.72);
    g.add(hl, tl);
  }

  const wheels = [];
  const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.34, 14);
  wheelGeo.rotateZ(Math.PI * 0.5);
  for (const [wx, wz] of [[-1.38, 3.4], [1.38, 3.4], [-1.38, -3.4], [1.38, -3.4]]) {
    const wh = new THREE.Mesh(wheelGeo, darkMetalMat);
    wh.position.set(wx, 0.55, wz);
    g.add(wh);
    wheels.push(wh);
  }

  return { group: g, wheels };
}

export function buildSightseeingBusSystem(scene) {
  const systemGroup = new THREE.Group();
  const stopPads = [];

  // ── 1. BUILD 8 LANDMARK BUS STOP SHELTERS ──────────────────────────────────
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x222532, roughness: 0.35, metalness: 0.78 });
  const roofRedMat = new THREE.MeshStandardMaterial({ color: 0xc8142e, roughness: 0.28, metalness: 0.45 });
  const shelterGlassMat = new THREE.MeshStandardMaterial({
    color: 0xc2e6ff,
    transparent: true,
    opacity: 0.3,
    roughness: 0.12,
    side: THREE.DoubleSide
  });
  const padGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide
  });

  for (const stop of SIGHTSEEING_STOPS) {
    const sg = new THREE.Group();
    const sy = getRoadY(stop.x, stop.z);
    // Offset shelter slightly off the road centerline onto the sidewalk curb
    const curbOffX = stop.x < 0 ? -5.8 : 5.8;
    sg.position.set(stop.x + curbOffX, sy, stop.z);
    if (stop.x > 0) sg.rotation.y = Math.PI;

    // Sleek Red & Glass Shanghai City Sightseeing Bus Stop Shelter
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 5.4), roofRedMat);
    roof.position.set(0, 3.05, 0);
    for (const pz of [-2.3, 2.3]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.0, 8), poleMat);
      post.position.set(-0.7, 1.5, pz);
      sg.add(post);
    }
    const backGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 4.6), shelterGlassMat);
    backGlass.position.set(-0.7, 1.5, 0);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 3.2), poleMat);
    bench.position.set(-0.25, 0.25, 0);

    // Tall Glowing Bus Stop Signpost ("🚌 观光巴士站 · Stop Name")
    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.8, 8), poleMat);
    signPost.position.set(0.4, 1.9, 2.8);
    const signTex = createBusSignTexture(`🚌 ${stop.name}站`, '上海都市观光巴士 · 靠近上车');
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.85),
      new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
    );
    signMesh.position.set(0.4, 3.55, 2.8);
    signMesh.rotation.y = Math.PI * 0.5;

    // Glowing Boarding Pad Ring on the ground right in front of the stop!
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.85, 24), padGlowMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(1.8, 0.08, 0);
    sg.add(roof, backGlass, bench, signPost, signMesh, ring);
    systemGroup.add(sg);

    stopPads.push({
      stop,
      shelterX: stop.x + curbOffX,
      padX: stop.x + curbOffX + (stop.x < 0 ? 1.8 : -1.8),
      worldZ: stop.z,
      ring
    });
  }

  // ── 2. BUILD THE OPEN-TOP DOUBLE-DECKER SIGHTSEEING BUS ────────────────────
  const bus = buildOpenTopDoubleDeckerBus();
  systemGroup.add(bus.group);

  // Precompute cumulative distance along ROUTE_WAYPOINTS
  const segLens = [];
  let totalRouteLen = 0;
  const stopDistById = {};
  for (let i = 0; i < ROUTE_WAYPOINTS.length; i++) {
    const wp = ROUTE_WAYPOINTS[i];
    if (wp.stopId) stopDistById[wp.stopId] = totalRouteLen;
    if (i < ROUTE_WAYPOINTS.length - 1) {
      const nxt = ROUTE_WAYPOINTS[i + 1];
      const len = Math.hypot(nxt.x - wp.x, nxt.z - wp.z);
      segLens.push(len);
      totalRouteLen += len;
    }
  }

  function sampleRouteAt(dist) {
    const clamped = Math.max(0, Math.min(totalRouteLen, dist));
    let acc = 0;
    for (let i = 0; i < segLens.length; i++) {
      const len = segLens[i];
      if (clamped <= acc + len || i === segLens.length - 1) {
        const t = len > 0.001 ? (clamped - acc) / len : 0;
        const a = ROUTE_WAYPOINTS[i];
        const b = ROUTE_WAYPOINTS[i + 1];
        const x = a.x + (b.x - a.x) * t;
        const z = a.z + (b.z - a.z) * t;
        const y = getRoadY(x, z);
        const yaw = Math.atan2(b.x - a.x, b.z - a.z);
        return { x, y, z, yaw };
      }
      acc += len;
    }
    const last = ROUTE_WAYPOINTS[ROUTE_WAYPOINTS.length - 1];
    return { x: last.x, y: getRoadY(last.x, last.z), z: last.z, yaw: 0 };
  }

  // Bus Navigation State
  let currentDist = stopDistById.bund || 0;
  let targetDist = null; // null = autonomous ambient cruise mode!
  let targetStop = null;
  let cruiseDir = 1;
  let riding = false;
  let busSpeed = 0;
  let currentYaw = 0;
  let currentPos = new THREE.Vector3();
  let onArrivalCallback = null;

  function placeBusAtDist(d, dir = 1) {
    const p = sampleRouteAt(d);
    const pAhead = sampleRouteAt(Math.max(0, Math.min(totalRouteLen, d + dir * 4.0)));
    const yaw = dir >= 0 ? p.yaw : (p.yaw + Math.PI) % (Math.PI * 2);
    const dy = pAhead.y - p.y;
    const horiz = Math.max(0.5, Math.hypot(pAhead.x - p.x, pAhead.z - p.z));
    const pitch = -Math.atan2(dy, horiz);

    currentPos.set(p.x, p.y, p.z);
    currentYaw = yaw;
    bus.group.position.set(p.x, p.y, p.z);
    bus.group.rotation.set(pitch, yaw, 0, 'YXZ');
  }
  placeBusAtDist(currentDist, 1);

  scene.add(systemGroup);

  return {
    group: systemGroup,
    stops: SIGHTSEEING_STOPS,
    getNearbyStop(playerPos) {
      if (!playerPos || playerPos.y > GROUND_Y + 4.0) return null;
      // Only trigger when standing precisely inside the bus stop shelter or golden boarding pad!
      for (const sp of stopPads) {
        const minX = Math.min(sp.shelterX, sp.padX) - 1.4;
        const maxX = Math.max(sp.shelterX, sp.padX) + 1.4;
        if (
          playerPos.x >= minX &&
          playerPos.x <= maxX &&
          Math.abs(playerPos.z - sp.worldZ) <= 2.9
        ) {
          return sp.stop;
        }
      }
      return null;
    },
    getBusPosition() {
      return currentPos;
    },
    boardAndGoTo(fromStopId, destStopId, onArrival = null) {
      const fromD = stopDistById[fromStopId];
      const destD = stopDistById[destStopId];
      if (destD === undefined) return false;
      if (!riding && fromD !== undefined) {
        currentDist = fromD;
      }
      targetDist = destD;
      targetStop = SIGHTSEEING_STOPS.find((s) => s.id === destStopId) || null;
      cruiseDir = targetDist >= currentDist ? 1 : -1;
      riding = true;
      onArrivalCallback = onArrival;
      placeBusAtDist(currentDist, cruiseDir);
      return true;
    },
    disembark() {
      riding = false;
      targetDist = null;
      targetStop = null;
      onArrivalCallback = null;
      // Return safe sidewalk drop-off coordinates right beside the bus!
      const sideX = currentPos.x + Math.cos(currentYaw) * 3.4;
      const sideZ = currentPos.z - Math.sin(currentYaw) * 3.4;
      return { x: sideX, y: getRoadY(sideX, sideZ), z: sideZ, yaw: currentYaw };
    },
    isRiding() {
      return riding;
    },
    getRideState() {
      return {
        riding,
        targetStop,
        speedKmh: Math.round(Math.abs(busSpeed) * 3.6),
        remainingMeters: targetDist !== null ? Math.round(Math.abs(targetDist - currentDist)) : 0
      };
    },
    getUpperDeckSeatTransform() {
      // Front-row VIP panoramic upper deck seat (local x = 0, y = 2.95, z = +4.1)!
      const localZ = 4.1;
      const sx = currentPos.x + Math.sin(currentYaw) * localZ;
      const sz = currentPos.z + Math.cos(currentYaw) * localZ;
      const sy = currentPos.y + 2.95;
      return { x: sx, y: sy, z: sz, yaw: currentYaw, speed: busSpeed };
    },
    update(dt, elapsed) {
      // Pulse bus stop boarding pads
      padGlowMat.opacity = 0.38 + Math.sin(elapsed * 3.2) * 0.22;

      if (riding && targetDist !== null) {
        const diff = targetDist - currentDist;
        const absDiff = Math.abs(diff);
        if (absDiff < 1.2) {
          currentDist = targetDist;
          busSpeed = 0;
          placeBusAtDist(currentDist, cruiseDir);
          const arrivedStop = targetStop;
          targetDist = null;
          if (onArrivalCallback && arrivedStop) {
            const cb = onArrivalCallback;
            onArrivalCallback = null;
            cb(arrivedStop);
          }
        } else {
          cruiseDir = diff >= 0 ? 1 : -1;
          // Smooth scenic cruise speed (26 m/s ~ 93 km/h scaled for city fun, gentle braking near destination)
          const desiredSpeed = Math.min(26.0, Math.max(5.5, absDiff * 0.65));
          busSpeed = THREE.MathUtils.lerp(busSpeed, desiredSpeed, Math.min(1, dt * 3.2));
          currentDist += cruiseDir * busSpeed * dt;
          placeBusAtDist(currentDist, cruiseDir);
        }
      } else if (!riding) {
        // Autonomous ambient city sightseeing loop when player is exploring on foot/car!
        busSpeed = 14.5;
        currentDist += cruiseDir * busSpeed * dt;
        if (currentDist >= totalRouteLen) {
          currentDist = totalRouteLen;
          cruiseDir = -1;
        } else if (currentDist <= 0) {
          currentDist = 0;
          cruiseDir = 1;
        }
        placeBusAtDist(currentDist, cruiseDir);
      }

      // Spin all 4 bus wheels proportionally to speed
      const wSpin = busSpeed * dt * 1.8;
      for (const wh of bus.wheels) {
        wh.rotation.x += wSpin;
      }
    }
  };
}
