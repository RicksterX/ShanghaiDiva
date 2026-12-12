// Shanghai 3D World Geography, Coordinate System & Surface Queries
// Coordinate conventions:
//   -Z = North, +Z = South
//   +X = East (Pudong / Lujiazui), -X = West (Puxi / The Bund)
//   Y = 0 is Huangpu River water surface; GROUND_Y = 1.6m is dry embankment level

export const WORLD_HALF = 1600;
export const GROUND_Y = 1.6;
export const WATER_Y = 0.0;

// Shanghai Hongqiao International Airport (上海虹桥国际机场 SHA — West Puxi along Yan'an Corridor!)
export const HONGQIAO_AIRPORT = {
  cx: -1260,
  cz: 220,
  terminalX: -1094, // Expanded 80m-wide walkable T2 Terminal (x in [-1134, -1054])!
  runwayEastX: -1265, // Active Runway 36R / 18L (right in front of T2 Observation Deck!)
  runwayWestX: -1395, // Parallel Runway 36L / 18R
  zStart: -260,
  zEnd: 700,
  // 2-Level Walkable 80m x 140m T2 Terminal:
  //   1F (y = 0..8m): Arrivals Hall & 4 Baggage Claim Carousels
  //   2F (y = 8..24m): Elevated Departure Viaduct, Check-In -> Security -> Customs -> Lounge -> Gates!
  terminal: {
    minX: -1134,
    maxX: -1054,
    minZ: 150,
    maxZ: 290,
    depY: 8.0,
    height: 24.0
  }
};

export function isInsideHongqiaoTerminal(x, z, margin = 0) {
  const t = HONGQIAO_AIRPORT.terminal;
  return (
    x >= t.minX - margin &&
    x <= t.maxX + margin &&
    z >= t.minZ - margin &&
    z <= t.maxZ + margin
  );
}

export function getHongqiaoSupportHeight(x, z, currentY = GROUND_Y) {
  const t = HONGQIAO_AIRPORT.terminal;
  const depWorldY = GROUND_Y + t.depY;

  // 1) South Viaduct Approach Ramp (z in [300..380], x in [-1046..-1008]) climbing smoothly 0 -> 8.0m!
  if (x >= -1046 && x <= -1008 && z >= 300 && z <= 380) {
    const u = Math.max(0, Math.min(1, (380 - z) / 80));
    const rampY = GROUND_Y + u * t.depY;
    if (currentY >= rampY - 2.6) return { y: rampY, surface: 'road' };
  }
  // 2) North Viaduct Exit Ramp (z in [60..140], x in [-1046..-1008]) descending smoothly 8.0m -> 0!
  if (x >= -1046 && x <= -1008 && z >= 60 && z <= 140) {
    const u = Math.max(0, Math.min(1, (z - 60) / 80));
    const rampY = GROUND_Y + u * t.depY;
    if (currentY >= rampY - 2.6) return { y: rampY, surface: 'road' };
  }
  // 3) Elevated 2F Departure Viaduct Deck & Drop-Off Curb (x in [-1054..-1008], z in [140..300])
  if (x >= -1054.5 && x <= -1008 && z >= 140 && z <= 300) {
    if (currentY >= depWorldY - 2.4) return { y: depWorldY, surface: 'road' };
  }
  // 4) Indoor Walkable Escalator Ramps linking 1F Arrivals <-> 2F Departures (x in [-1074..-1056], z in [153..161] & [279..287])!
  if (x >= -1074 && x <= -1056 && ((z >= 153 && z <= 161) || (z >= 279 && z <= 287))) {
    const u = Math.max(0, Math.min(1, (-1056 - x) / 18)); // East (-1056) = 0m, West (-1074) = 8.0m!
    return { y: GROUND_Y + u * t.depY, surface: 'indoor' };
  }
  // 5) 2F Departure Concourse Floor Slab (x in [-1134..-1054], z in [150..290])
  if (isInsideHongqiaoTerminal(x, z, 0.2) && currentY >= depWorldY - 2.2) {
    return { y: depWorldY, surface: 'indoor' };
  }
  return null;
}

export function getHongqiaoTerminalZone(x, y, z) {
  const t = HONGQIAO_AIRPORT.terminal;
  if (!isInsideHongqiaoTerminal(x, z, 0.8) || y < GROUND_Y - 1.5 || y > GROUND_Y + t.height + 1.5) return null;
  if (y < GROUND_Y + t.depY - 1.5) {
    return { id: 'hq_arrivals', label: '虹桥机场 T2 · 1F 到达大厅 & 行李提取转盘' };
  }
  if (x >= -1076.5) return { id: 'hq_checkin', label: '虹桥机场 T2 · 2F 值机大厅 (A–D 岛)' };
  if (x >= -1092) return { id: 'hq_security', label: '虹桥机场 T2 · 2F 安全检查区 (SECURITY)' };
  if (x >= -1105.5) return { id: 'hq_customs', label: '虹桥机场 T2 · 2F 中国边检 & 海关通道' };
  if (x >= -1124) return { id: 'hq_lounge', label: '虹桥机场 T2 · 2F 候机大厅 & 日上免税店' };
  return { id: 'hq_gates', label: '虹桥机场 T2 · 2F 登机口 G21–G24 (廊桥)' };
}

// Huangpu River iconic curve (flowing north, curving east around Lujiazui peninsula)
export function getRiverCenterX(z) {
  const gentle = 55 * Math.sin(z * 0.0021);
  const northBend = z < -220 ? Math.pow((-220 - z) / 310, 2) * 195 : 0;
  const southBend = z > 520 ? -Math.pow((z - 520) / 420, 2) * 85 : 0;
  return gentle + northBend + southBend;
}

export function getRiverHalfWidth(z) {
  return 126 + 14 * Math.sin(z * 0.0035 + 0.6);
}

export function getRiverBanks(z) {
  const cx = getRiverCenterX(z);
  const hw = getRiverHalfWidth(z);
  return { center: cx, halfWidth: hw, west: cx - hw, east: cx + hw };
}

// Suzhou Creek enters from Puxi west side around z = -340
export const SUZHOU_CREEK_Z = -340;
export const SUZHOU_CREEK_HALF_W = 22;

export function isInSuzhouCreek(x, z) {
  const { west } = getRiverBanks(z);
  if (x >= west + 4) return false;
  const creekCenterZ = SUZHOU_CREEK_Z + Math.sin(x * 0.008) * 14;
  return Math.abs(z - creekCenterZ) < SUZHOU_CREEK_HALF_W;
}

export function isOverWater(x, z) {
  const { center, halfWidth } = getRiverBanks(z);
  if (Math.abs(x - center) < halfWidth - 1.5) return true;
  if (isInSuzhouCreek(x, z)) return true;
  return false;
}

// Lujiazui North Waterfront Public Naturist Beach & Miami Beach Club (陆家嘴北滨江公共天体沙滩!)
export const LUJIAZUI_BEACH = {
  zMin: -412,
  zMax: -242,
  depth: 74,
  cx: 162,
  cz: -328
};

export function getLujiazuiBeachZone(x, y, z) {
  if (z < LUJIAZUI_BEACH.zMin - 4 || z > LUJIAZUI_BEACH.zMax + 4) return null;
  if (y < WATER_Y - 1.0 || y > GROUND_Y + 14.0) return null;
  const { east } = getRiverBanks(z);
  const dx = x - east;
  if (dx < -6 || dx > LUJIAZUI_BEACH.depth + 4) return null;
  if (z >= -354 && z <= -290 && dx >= 28 && dx <= 68) {
    return { id: 'beach_club', label: '陆家嘴北滨江 · Miami Beach Club 专属休闲区 🌴' };
  }
  if (z >= -384 && z <= -354 && dx >= 32 && dx <= 62) {
    return { id: 'beach_shower', label: '陆家嘴北滨江 · 露天冲沙淋浴区 🚿' };
  }
  if (z >= -290 && z <= -254 && dx >= 32 && dx <= 66) {
    return { id: 'beach_kiosk', label: '陆家嘴北滨江 · 全球海滨美食夜市广场 🍢' };
  }
  if (dx >= 44) {
    return { id: 'beach_hammock', label: '陆家嘴北滨江 · 热带椰林沙滩吊床区 🏝️' };
  }
  return { id: 'beach_sand', label: '陆家嘴北滨江 · 公共天体日光浴沙滩 ☀️' };
}

// Starlight Waterfront Park & Miami Wynwood Art District (滨江星光摩天轮 & 迈阿密潮流艺术街区!)
export const STARLIGHT_DISTRICT = {
  minX: 178,
  maxX: 396,
  minZ: -428,
  maxZ: -238,
  cx: 306,
  cz: -336
};

export function getStarlightDistrictZone(x, y, z) {
  if (
    x < STARLIGHT_DISTRICT.minX ||
    x > STARLIGHT_DISTRICT.maxX ||
    z < STARLIGHT_DISTRICT.minZ ||
    z > STARLIGHT_DISTRICT.maxZ ||
    y < GROUND_Y - 1.5 ||
    y > GROUND_Y + 95
  ) {
    return null;
  }
  if (Math.hypot(x - 214, z + 274) < 34) {
    return { id: 'starlight_coaster', label: '迈阿密潮流街区 · 102m 爆汁小笼包极速过山车 🥟' };
  }
  if (Math.hypot(x - 312, z + 392) < 38) {
    return { id: 'starlight_wheel', label: '陆家嘴北滨江 · 102m 滨江星光摩天轮 🎡' };
  }
  if (Math.hypot(x - 296, z + 324) < 22) {
    return { id: 'starlight_fountain', label: '迈阿密潮流街区 · 露天音乐喷泉广场 ⛲' };
  }
  if (x < 285 && z > -288) {
    return { id: 'starlight_skate', label: '迈阿密潮流街区 · 街头涂鸦滑板公园 🛹' };
  }
  if (x > 322 && z > -302) {
    return { id: 'starlight_pickleball', label: '迈阿密潮流街区 · 缤纷露天匹克球场 🏓' };
  }
  return { id: 'starlight_street', label: '陆家嘴北滨江 · 马卡龙潮流艺术买手街区 🎨' };
}

// Möbius Halo Bridge spans Northern Huangpu River at z = -515 (North of Lujiazui Miami Beach & W Shanghai!)
export const MOBIUS_BRIDGE = {
  z: -515,
  halfWidth: 14,
  xStart: -155,
  xEnd: 415,
  cx: 130,
  peakHeight: 28.0
};

export function getMobiusBridgeHeight(x, z) {
  if (Math.abs(z - MOBIUS_BRIDGE.z) > MOBIUS_BRIDGE.halfWidth) return null;
  if (x < MOBIUS_BRIDGE.xStart || x > MOBIUS_BRIDGE.xEnd) return null;
  const u = (x - MOBIUS_BRIDGE.xStart) / (MOBIUS_BRIDGE.xEnd - MOBIUS_BRIDGE.xStart);
  const arch = Math.pow(Math.sin(u * Math.PI), 1.35);
  return GROUND_Y + arch * (MOBIUS_BRIDGE.peakHeight - GROUND_Y);
}

// Nanpu Cable-Stayed Bridge spans Huangpu River at z = 460
export const NANPU_BRIDGE = {
  z: 460,
  halfWidth: 15,
  xStart: -290,
  xEnd: 380,
  peakHeight: 30.0
};

export function getNanpuBridgeHeight(x, z) {
  if (Math.abs(z - NANPU_BRIDGE.z) > NANPU_BRIDGE.halfWidth) return null;
  if (x < NANPU_BRIDGE.xStart || x > NANPU_BRIDGE.xEnd) return null;
  const t = (x - NANPU_BRIDGE.xStart) / (NANPU_BRIDGE.xEnd - NANPU_BRIDGE.xStart);
  return GROUND_Y + (NANPU_BRIDGE.peakHeight - GROUND_Y) * Math.pow(Math.sin(t * Math.PI), 1.45);
}

// Waibaidu Steel Truss Bridge spans Suzhou Creek along The Bund
export const WAIBAIDU_BRIDGE = {
  x: -168,
  halfWidth: 11,
  zStart: -380,
  zEnd: -300,
  peakHeight: 3.8
};

export function getWaibaiduBridgeHeight(x, z) {
  if (Math.abs(x - WAIBAIDU_BRIDGE.x) > WAIBAIDU_BRIDGE.halfWidth) return null;
  if (z < WAIBAIDU_BRIDGE.zStart || z > WAIBAIDU_BRIDGE.zEnd) return null;
  const t = (z - WAIBAIDU_BRIDGE.zStart) / (WAIBAIDU_BRIDGE.zEnd - WAIBAIDU_BRIDGE.zStart);
  return GROUND_Y + (WAIBAIDU_BRIDGE.peakHeight - GROUND_Y) * Math.sin(t * Math.PI);
}

// Yan'an Elevated Highway on Puxi side (with drivable on-ramp from Bund boulevard)
export const YANAN_ELEVATED = {
  z: 165,
  halfWidth: 10.5,
  xRampEnd: -195,
  xRampStart: -335,
  xFarWest: -980,
  deckHeight: 11.2
};

export function getYananElevatedHeight(x, z) {
  if (Math.abs(z - YANAN_ELEVATED.z) > YANAN_ELEVATED.halfWidth) return null;
  if (x > YANAN_ELEVATED.xRampEnd || x < YANAN_ELEVATED.xFarWest) return null;
  if (x <= YANAN_ELEVATED.xRampStart) return YANAN_ELEVATED.deckHeight;
  const t = (YANAN_ELEVATED.xRampEnd - x) / (YANAN_ELEVATED.xRampEnd - YANAN_ELEVATED.xRampStart);
  const smooth = t * t * (3 - 2 * t);
  return GROUND_Y + (YANAN_ELEVATED.deckHeight - GROUND_Y) * smooth;
}

// Lujiazui Elevated Pedestrian Ring around Mingzhu Roundabout
export const LUJIAZUI_RING = {
  cx: 285,
  cz: -35,
  radius: 56,
  halfWidth: 5.5,
  height: 7.6
};

// Bund & Lujiazui Tourist Ferry Piers (walkable floating wharves over Huangpu River!)
export const BUND_PIER = {
  z: 115,
  halfLength: 26,
  deckY: 1.35
};
export const LUJIAZUI_PIER = {
  z: 95,
  halfLength: 24,
  deckY: 1.35
};

// Grand Elevated Bund Waterfront Viewing Terrace (外滩高架观景亲水平台!)
export const BUND_PROMENADE = {
  zMin: -252,
  zMax: 376,
  rampLen: 10,
  westOffset: 18.2,
  eastOverhang: 1.0,
  elevation: 2.15,
  deckY: GROUND_Y + 2.15,
  stairZs: [-210, -135, -60, 40, 165, 245, 320],
  balconyZs: [-180, -90, 0, 195, 305]
};

export function getBundPromenadeHeight(x, z) {
  const { zMin, zMax, rampLen, westOffset, eastOverhang, elevation, deckY, stairZs, balconyZs } = BUND_PROMENADE;
  if (z < zMin - rampLen || z > zMax + rampLen) return null;
  const { west } = getRiverBanks(z);

  // Descending granite stairway connecting elevated Bund terrace -> Bund Cruise Pier
  if (Math.abs(z - BUND_PIER.z) <= 5.2 && x >= west + eastOverhang - 0.5 && x <= west + eastOverhang + 4.8) {
    const u = Math.max(0, Math.min(1, (x - (west + eastOverhang)) / 4.4));
    return deckY + u * (BUND_PIER.deckY - deckY);
  }

  // Cantilevered semicircular viewing belvederes over Huangpu River
  for (let i = 0; i < balconyZs.length; i++) {
    const bz = balconyZs[i];
    if (Math.abs(z - bz) <= 4.7 && x >= west - 0.5) {
      if (Math.hypot(x - (west + 0.55), z - bz) <= 4.6) return deckY;
    }
  }

  // Grand ceremonial granite staircases climbing from Zhongshan East 1st Rd sidewalk
  if (z >= zMin && z <= zMax && x >= west - westOffset - 3.8 && x < west - westOffset) {
    for (let i = 0; i < stairZs.length; i++) {
      if (Math.abs(z - stairZs[i]) <= 6.2) {
        const u = Math.max(0, Math.min(1, (x - (west - westOffset - 3.6)) / 3.6));
        return GROUND_Y + u * elevation;
      }
    }
  }

  // Main elevated granite terrace & north/south entry ramps
  if (x >= west - westOffset && x <= west + eastOverhang) {
    if (z < zMin) {
      const u = (z - (zMin - rampLen)) / rampLen;
      return GROUND_Y + u * elevation;
    }
    if (z > zMax) {
      const u = (zMax + rampLen - z) / rampLen;
      return GROUND_Y + u * elevation;
    }
    return deckY;
  }
  return null;
}

// Nanpu Bridge Puxi Iconic Double-Loop Spiral Approach (南浦大桥浦西盘旋引桥 — DRIVABLE!)
export const NANPU_SPIRAL = {
  cx: -325,
  cz: 460,
  radius: 68,
  halfWidth: 9.5,
  startY: GROUND_Y,
  endY: 16.5 // Connects smoothly into Nanpu Bridge western approach!
};

export function getNanpuSpiralHeight(x, z, currentY = GROUND_Y) {
  const dx = x - NANPU_SPIRAL.cx;
  const dz = z - NANPU_SPIRAL.cz;
  const r = Math.hypot(dx, dz);
  if (Math.abs(r - NANPU_SPIRAL.radius) > NANPU_SPIRAL.halfWidth) return null;

  // Angle [0, 2*PI) starting at East (+X, z=460 -> angle=0) sweeping counter-clockwise around the loop
  let a = Math.atan2(dz, dx);
  if (a < 0) a += Math.PI * 2;
  // Two-level overlap near angle ~0..0.5: pick the level closest to currentY!
  const tLow = a / (Math.PI * 2);
  const yLow = NANPU_SPIRAL.startY + tLow * (NANPU_SPIRAL.endY - NANPU_SPIRAL.startY);
  if (a < 0.7 && currentY > 10.5) {
    return NANPU_SPIRAL.endY;
  }
  return yLow;
}

// North-South Elevated Viaduct (南北高架路 crossing above Yan'an Elevated at x = -490!)
export const NORTH_SOUTH_ELEVATED = {
  x: -490,
  halfWidth: 10.5,
  zMin: -280,
  zMax: 610,
  deckHeight: 19.6
};

export function getNorthSouthElevatedHeight(x, z, currentY = GROUND_Y) {
  if (Math.abs(x - NORTH_SOUTH_ELEVATED.x) > NORTH_SOUTH_ELEVATED.halfWidth) return null;
  if (z < NORTH_SOUTH_ELEVATED.zMin || z > NORTH_SOUTH_ELEVATED.zMax) return null;
  if (currentY > 14.5) return NORTH_SOUTH_ELEVATED.deckHeight;
  return null;
}

// =========================================================================
// CLUB GEMINI (浦西外白渡桥 · 5层独栋中华田园犬 Gay Club — 全室内可步行!)
// =========================================================================
export const CLUB_GEMINI = {
  cx: -246,
  cz: -274,
  halfW: 16,   // x in [-262, -230]
  halfD: 13,   // z in [-287, -261]
  floorH: 5.2, // 5.2m generous ceiling clearance per floor
  floors: 5
};

// Walkable Interactive Corner Elevator inside Club Gemini (Flush in SW corner, B1–5F!)
export const CLUB_ELEVATOR = {
  lx: -13.6,
  lz: 10.6,
  halfW: 1.55,
  halfD: 1.55,
  currentY: 0, // Relative to GROUND_Y (-5.2 for B1 .. +20.8 for 5F), updated live by clubGemini.update()
  targetFloor: 0 // -1=B1, 0=1F, 1=2F, 2=3F, 3=4F, 4=5F
};

export function isInsideClubElevator(x, z, margin = 0) {
  const lx = x - CLUB_GEMINI.cx;
  const lz = z - CLUB_GEMINI.cz;
  return (
    Math.abs(lx - CLUB_ELEVATOR.lx) <= CLUB_ELEVATOR.halfW + margin &&
    Math.abs(lz - CLUB_ELEVATOR.lz) <= CLUB_ELEVATOR.halfD + margin
  );
}

export function getClubLevelY(floorIdx) {
  return Math.max(-1, Math.min(CLUB_GEMINI.floors - 1, floorIdx)) * CLUB_GEMINI.floorH;
}

// Shanghai New World Daimaru Department Store (上海新世界大丸百货 — 6F Mega Mall on Nanjing Rd E!)
export const DAIMARU = {
  cx: -405,
  cz: -104,
  halfW: 32,  // x in [-437, -373] (64m wide!)
  halfD: 25,  // z in [-129, -79]  (50m deep, fronting directly onto Nanjing East Road!)
  floor1H: 7.2,
  totalH: 34.0
};

export function isInsideDaimaru(x, z, margin = 0) {
  return (
    Math.abs(x - DAIMARU.cx) <= DAIMARU.halfW + margin &&
    Math.abs(z - DAIMARU.cz) <= DAIMARU.halfD + margin
  );
}

export function getDaimaruZone(x, y, z) {
  if (!isInsideDaimaru(x, z, 1.0) || y > GROUND_Y + 8.5) return null;
  const lx = x - DAIMARU.cx;
  const lz = z - DAIMARU.cz;
  if (lz < -11) return { id: 'dining', label: '大丸百货 · 1F 精品餐饮 & 甜品区' };
  if (lx < -12) return { id: 'fashion', label: '大丸百货 · 1F 精品服饰大道' };
  if (lx > 12) return { id: 'streetwear', label: '大丸百货 · 1F 潮流品牌专区' };
  if (Math.hypot(lx, lz + 2) < 9.5) return { id: 'atrium', label: '大丸百货 · 6F 螺旋电梯挑高中庭' };
  return { id: 'beauty', label: '大丸百货 · 1F 美妆护肤区' };
}

// W Shanghai - The Bund (上海外滩W酒店 — 3F Lobby, 48F Sky Suites, 148m Rooftop Helipad & Panoramic Express Elevator!)
export const W_HOTEL = {
  cx: -135,
  cz: -468,
  towerH: 148.0,
  helipadY: GROUND_Y + 148.0,
  helipadRadius: 19.5,
  lobby: {
    cx: -147,
    cz: -428,
    halfW: 20, // 40m wide (x in [-167, -127])
    halfD: 14, // 28m deep (z in [-442, -414])
    height: 14.4 // Soaring 3-story triple-height W Living Room!
  },
  wedding10: {
    cx: -135,
    cz: -468, // Centered COMPLETELY INSIDE the W Hotel elliptical tower footprint!
    halfW: 13.5, // 27m wide luxury ballroom
    halfD: 13.0, // 26m deep grand ceremonial ballroom (+37% longer wedding catwalk!)
    y: 32.0,     // 10F Fashion Wedding Hall elevation
    height: 11.4 // Soaring 3-story triple-height grand ballroom ceiling!
  },
  rooms48: {
    cx: -135,
    cz: -468, // Centered COMPLETELY INSIDE the W Hotel elliptical tower footprint (zero exterior protrusion!)
    halfW: 13.5, // 27m wide (fits cleanly inside 41m tower!)
    halfD: 9.5,  // 19m deep (fits cleanly inside 29.5m tower!)
    y: 128.0,
    height: 4.0
  }
};

// Indoor W Hotel Express Elevator Portals (Lobby 1F, 10F Fashion Wedding Hall, 48F Rooms & Roof Helipad!)
export const W_ELEVATOR = {
  // 4 indoor landing portals: 0 = 1F Lobby, 1 = 10F Recessed West-Wall Elevator (zero ballroom space used!), 2 = 48F Rooms Foyer, 3 = 148m Roof Helipad
  portals: [
    { floor: 0, x: -135, y: 0, z: -444.0, exitZ: -440.5, yaw: 0 },
    { floor: 1, x: -150.2, y: 32.0, z: -459.5, exitZ: -459.5, yaw: Math.PI * 0.5 },
    { floor: 2, x: -135, y: 128.0, z: -460.2, exitZ: -463.5, yaw: Math.PI },
    { floor: 3, x: -135, y: 148.0, z: -454.5, exitZ: -458.5, yaw: Math.PI }
  ],
  halfW: 2.1,
  halfD: 2.1,
  currentFloor: 0,
  targetFloor: 0
};

export function getWLevelY(floorIdx) {
  if (floorIdx <= 0) return 0;
  if (floorIdx === 1) return W_HOTEL.wedding10.y;
  if (floorIdx === 2) return W_HOTEL.rooms48.y;
  return W_HOTEL.towerH;
}

export function isInsideWElevator(x, z, margin = 0, y = null) {
  for (const p of W_ELEVATOR.portals) {
    if (y !== null && Math.abs(y - (GROUND_Y + p.y)) > 5.0) continue;
    if (Math.abs(x - p.x) <= W_ELEVATOR.halfW + margin && Math.abs(z - p.z) <= W_ELEVATOR.halfD + margin) {
      return true;
    }
  }
  return false;
}

export function isInsideWHotel10F(x, y, z, margin = 0) {
  const w10 = W_HOTEL.wedding10;
  if (y < GROUND_Y + w10.y - 2.5 || y > GROUND_Y + w10.y + w10.height + 2.0) return false;
  // Main 27m x 19m ballroom OR the walk-in recessed West-Wall elevator alcove!
  const inMain = Math.abs(x - w10.cx) <= w10.halfW + margin && Math.abs(z - w10.cz) <= w10.halfD + margin;
  const inWestElev =
    x >= w10.cx - w10.halfW - 4.6 - margin &&
    x <= w10.cx - w10.halfW + 0.5 &&
    Math.abs(z - (w10.cz + 8.5)) <= 2.4 + margin;
  return inMain || inWestElev;
}

export function isInsideWHotel48F(x, y, z, margin = 0) {
  const r = W_HOTEL.rooms48;
  return (
    Math.abs(x - r.cx) <= r.halfW + margin &&
    Math.abs(z - r.cz) <= r.halfD + margin &&
    y >= GROUND_Y + r.y - 2.5 &&
    y <= GROUND_Y + r.y + r.height + 2.0
  );
}

export function isInsideWHotelLobby(x, z, margin = 0) {
  const lb = W_HOTEL.lobby;
  return (
    Math.abs(x - lb.cx) <= lb.halfW + margin &&
    Math.abs(z - lb.cz) <= lb.halfD + margin
  );
}

export function getWHotelZone(x, y, z) {
  if (isInsideWElevator(x, z, 0.25, y)) {
    const fl = y > GROUND_Y + 138 ? 'Roof' : y > GROUND_Y + 60 ? '48F' : y > GROUND_Y + 20 ? '10F' : 'Lobby';
    return { id: 'w_elevator', label: `上海W酒店 · 室内观光直达电梯 (${fl})` };
  }
  if (isInsideWHotel10F(x, y, z, 0.8)) {
    return { id: 'w_10_wedding', label: '上海外滩W酒店 · 10F Bonnie & Josh 时尚婚礼殿堂 💒' };
  }
  if (isInsideWHotel48F(x, y, z, 0.8)) {
    const lx = x - W_HOTEL.rooms48.cx;
    const lz = z - W_HOTEL.rooms48.cz;
    if (lz < -1.8) {
      return lx < 0
        ? { id: 'w_4801', label: '上海W酒店 · 4801 EXTREME WOW 惊喜套房' }
        : { id: 'w_4802', label: '上海W酒店 · 4802 FANTASTIC 外滩套房' };
    }
    if (lz > 1.8) {
      if (lx < -3.2) return { id: 'w_4803', label: '上海W酒店 · 4803 SPECTACULAR 壮美客房' };
      if (lx > 3.2) return { id: 'w_4804', label: '上海W酒店 · 4804 WONDERFUL 奇妙客房' };
      return { id: 'w_48_foyer', label: '上海W酒店 · 48F 室内电梯厅 (128m)' };
    }
    return { id: 'w_48_hall', label: '上海W酒店 · 48F 云端客房长廊' };
  }
  const lb = W_HOTEL.lobby;
  if (!isInsideWHotelLobby(x, z, 0.8) || y < GROUND_Y - 1.0 || y > GROUND_Y + lb.height + 1.5) return null;
  const lx = x - lb.cx;
  const lz = z - lb.cz;
  if (lx < -6.5) return { id: 'woobar', label: '上海W酒店 · 3F挑高 WOOBAR® 潮奢酒廊' };
  if (lz < -5.5) return { id: 'welcome', label: '上海W酒店 · WELCOME 潮玩迎宾前台' };
  return { id: 'livingroom', label: '上海W酒店 · 3层挑高 W LIVING ROOM 潮堂' };
}

// Shanghai Tower (上海中心大厦 — Sculptural Podium, 14m High-Ceiling Lobby & 118F 546m Top of Shanghai 360° Observatory!)
export const SHANGHAI_TOWER = {
  cx: 470,
  cz: 212,
  lobby: {
    cx: 470,
    cz: 267.5, // Starts cleanly at z = 251.5 (zero overlap with main tower base z <= 250.8!)
    halfW: 24, // 48m wide (x in [446, 494])
    halfD: 16, // 32m deep (z in [251.5, 283.5])
    height: 14.0
  },
  obs118: {
    y: 333.0,   // World height corresponding to 118F (546m real elevation!)
    outerR: 16.6,
    innerR: 6.8,
    height: 5.4
  }
};

export const SHANGHAI_TOWER_ELEVATOR = {
  portals: [
    { floor: 0, x: 470, y: 0, z: 253.8, yaw: 0 },
    { floor: 1, x: 470, y: 333.0, z: 220.6, yaw: 0 }
  ],
  halfW: 3.0,
  halfD: 3.0,
  currentFloor: 0,
  targetFloor: 0,
  moving: false
};

export function isInsideShanghaiTowerLobby(x, z, margin = 0) {
  const lb = SHANGHAI_TOWER.lobby;
  return Math.abs(x - lb.cx) <= lb.halfW + margin && Math.abs(z - lb.cz) <= lb.halfD + margin;
}

export function isInsideShanghaiTower118F(x, y, z, margin = 0) {
  const o = SHANGHAI_TOWER.obs118;
  const r = Math.hypot(x - SHANGHAI_TOWER.cx, z - SHANGHAI_TOWER.cz);
  return (
    r <= o.outerR + margin &&
    y >= GROUND_Y + o.y - 2.5 &&
    y <= GROUND_Y + o.y + o.height + 2.0
  );
}

export function isInsideShanghaiTowerElevator(x, z, margin = 0, y = null) {
  for (const p of SHANGHAI_TOWER_ELEVATOR.portals) {
    if (y !== null && Math.abs(y - (GROUND_Y + p.y)) > 5.0) continue;
    if (
      Math.abs(x - p.x) <= SHANGHAI_TOWER_ELEVATOR.halfW + margin &&
      Math.abs(z - p.z) <= SHANGHAI_TOWER_ELEVATOR.halfD + margin
    ) {
      return true;
    }
  }
  return false;
}

export function getShanghaiTowerZone(x, y, z) {
  if (isInsideShanghaiTowerElevator(x, z, 0.3, y)) {
    const fl = y > GROUND_Y + 200 ? '118F · 546m' : '1F 登塔大堂';
    return { id: 'st_elev', label: `上海中心大厦 · 超高速观光电梯 (${fl})` };
  }
  if (isInsideShanghaiTower118F(x, y, z, 0.8)) {
    return { id: 'st_118f', label: '上海中心大厦 · 118F 上海之巅观光厅 (546m) ☁️' };
  }
  if (isInsideShanghaiTowerLobby(x, z, 0.8) && y >= GROUND_Y - 1.0 && y <= GROUND_Y + SHANGHAI_TOWER.lobby.height + 1.0) {
    return { id: 'st_lobby', label: '上海中心大厦 · 1F 挑高迎宾大堂 & 登塔厅' };
  }
  return null;
}

// Coachella Shanghai Waterfront Music & Arts Festival (浦东陆家嘴南部沿江户外音乐节 — 172m x 164m Empire Polo Club Layout!)
export const COACHELLA = {
  cx: 320,
  cz: 328,
  halfW: 86, // x in [234, 406] (cleanly between Pudong Binjiang Ave & x=420 avenue!)
  halfD: 82  // z in [246, 410] (South of Lujiazui core, North of Nanpu Bridge!)
};

// Spectra Walk-In 7-Story Rainbow Spiral Observation Tower (NEWSUBSTANCE, 2018+)
export const SPECTRA_TOWER = {
  cx: COACHELLA.cx - 4,
  cz: COACHELLA.cz - 2,
  outerR: 7.2,
  coreR: 3.55,
  height: 20.4,
  turns: 6,
  risePerTurn: 3.2 // 6 turns × 3.2m = 19.2m climb to 360° Rooftop Observation Deck!
};

export function getSpectraHeight(x, z, currentY = GROUND_Y) {
  const { cx, cz, outerR, coreR, turns, risePerTurn } = SPECTRA_TOWER;
  const dx = x - cx;
  const dz = z - cz;
  const r = Math.hypot(dx, dz);
  if (r > outerR + 0.35) return null;

  const topDeckY = GROUND_Y + 0.25 + turns * risePerTurn; // ~21.05m world Y

  // Rooftop 360° panoramic observation deck (covers full circular roof once player reaches top!)
  if (currentY >= topDeckY - 1.65 && r <= outerR) {
    return topDeckY;
  }

  // Interior spiral walkway annulus (coreR .. outerR)
  if (r >= coreR - 0.25 && r <= outerR + 0.2) {
    let ang = Math.atan2(dz, dx); // [-PI, PI], 0 = East entrance doorway (+X)
    if (ang < 0) ang += Math.PI * 2; // [0, 2*PI)
    const frac = ang / (Math.PI * 2);

    // Find the spiral turn k whose deck elevation is closest to currentY!
    let bestY = null;
    let bestDiff = Infinity;
    for (let k = 0; k <= turns; k++) {
      const turnVal = k + frac;
      if (turnVal > turns + 0.08) continue;
      const y = GROUND_Y + 0.25 + Math.min(turns, turnVal) * risePerTurn;
      const diff = Math.abs(y - currentY);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestY = y;
      }
    }
    if (bestY !== null && bestDiff < 2.2) {
      return bestY;
    }
  }
  return null;
}

export function isInsideCoachella(x, z, margin = 0) {
  return (
    Math.abs(x - COACHELLA.cx) <= COACHELLA.halfW + margin &&
    Math.abs(z - COACHELLA.cz) <= COACHELLA.halfD + margin
  );
}

export function getCoachellaZone(x, y, z) {
  if (!isInsideCoachella(x, z, 8) || y > GROUND_Y + 48) return null;
  const lx = x - COACHELLA.cx;
  const lz = z - COACHELLA.cz;
  if (lx < -10 && lz < -8) return { id: 'main', label: '科切拉音乐节 · COACHELLA STAGE 主舞台 (Pop Anthem 124 BPM) 🎤' };
  if (lx >= -10 && lz < -18) return { id: 'outdoor', label: '科切拉音乐节 · OUTDOOR THEATRE 户外剧场 (Indie Funk 116 BPM) 🎸' };
  if (lx > 22 && lz >= -18 && lz < 42) return { id: 'sahara', label: '科切拉音乐节 · SAHARA 电音巨蛋 (Rave EDM 134 BPM) ⚡' };
  if (lx >= -18 && lx <= 24 && lz >= 36) return { id: 'yuma', label: '科切拉音乐节 · YUMA 地下电音帐篷 🦈 (Deep House 126 BPM)' };
  if (Math.hypot(x - SPECTRA_TOWER.cx, z - SPECTRA_TOWER.cz) <= SPECTRA_TOWER.outerR + 1.0 && y > GROUND_Y + 1.5) {
    return {
      id: 'chill',
      label: y >= GROUND_Y + 18.0
        ? '科切拉音乐节 · SPECTRA 彩虹塔顶层 360° 观景台 🌈'
        : '科切拉音乐节 · SPECTRA 彩虹螺旋通道 🌈'
    };
  }
  if (lx < -30 && lz >= 14) return { id: 'chill', label: '科切拉音乐节 · LE GRANDE 标志摩天轮 🎡' };
  return { id: 'chill', label: '科切拉音乐节 · SPECTRA 彩虹塔草坪 🌴' };
}

// Lakeville Heritage Villas (翠湖天地风貌别墅区 — Xintiandi Puxi, 10 Detached Heritage Villas: 4F Above + 2F Underground!)
export const LAKEVILLE = {
  cx: -586,
  cz: 389,
  halfW: 80, // x in [-666, -506] (cleanly between x=-680 & x=-490 avenues, 100% clear of North-South Elevated!)
  halfD: 55  // z in [334, 444] (cleanly between z=320 & z=460, 110m south of Yan'an Elevated cloverleaf!)
};

// Jacky & Ricky's "J&R PRIVATE ESTATE" — 10,000m² Futuristic Organic Luxury Private Estate & 7-Level Walk-In Mansion!
export const JR_ESTATE_GROUNDS = {
  cx: -586,
  cz: 484,
  halfW: 72, // x in [-658, -514] (144m wide private estate grounds!)
  halfD: 56  // z in [428, 540] (112m deep private estate park directly connected to J&R Main Mansion!)
};

export const JR_RESIDENCE = {
  cx: -586,
  cz: 415,
  halfW: 14.5, // 29m wide grand mansion footprint!
  halfD: 10.2, // 20.4m deep grand mansion footprint!
  levels: [
    { id: 'B1',   y: -5.2,  label: 'J&R PRIVATE ESTATE · B1 THE UNDERGROUND (柏林地下夜店 & 暗室) 🪩' },
    { id: '1F',   y: 1.15,  label: 'J&R PRIVATE ESTATE · 1F THE GRAND ARRIVAL (迎宾大厅/水疗/Gemini休息室) ✨' },
    { id: '2F',   y: 6.05,  label: 'J&R PRIVATE ESTATE · 2F THE SOCIAL CLUB (16人宴会厅/酒窖/影院/黑胶室) 🍷' },
    { id: '3F',   y: 10.95, label: 'J&R PRIVATE ESTATE · 3F THE LOST FOREST (室内热带雨林/瀑布/悬空步道) 🌿' },
    { id: '4F',   y: 15.85, label: 'J&R PRIVATE ESTATE · 4F THE PRIVATE RETREAT (三大主题客卧 & 森林悬廊) 🛏️' },
    { id: '5F',   y: 20.75, label: 'J&R PRIVATE ESTATE · 5F THE PENTHOUSE (Jacky & Ricky 顶层主人套房) 🥂' },
    { id: 'ROOF', y: 25.65, label: 'J&R PRIVATE ESTATE · ROOFTOP ABOVE THE CLOUDS (DJ露台/无边戏水池/星空) 🎧' }
  ],
  // Central Panoramic Glass Home Elevator (local x=0, z=-5.8 -> rotated 180° = world x=-586, z=420.8)
  elev: {
    wx: -586,
    wz: 420.8,
    halfW: 2.2,
    halfD: 2.2
  }
};

export function isInsideJRResidence(x, z, margin = 0) {
  return (
    Math.abs(x - JR_RESIDENCE.cx) <= JR_RESIDENCE.halfW + margin &&
    Math.abs(z - JR_RESIDENCE.cz) <= JR_RESIDENCE.halfD + margin
  );
}

export function getJRResidenceHeight(x, z, currentY = GROUND_Y) {
  const { cx, cz, levels } = JR_RESIDENCE;
  // Front wide granite entry staircase climbing from poolside patio (z=403.8) up to 1F plinth (z=406.5)
  if (z >= 403.5 && z <= 406.8 && Math.abs(x - cx) <= 4.2) {
    const u = Math.max(0, Math.min(1, (z - 403.8) / 2.6));
    return GROUND_Y + 0.16 + u * (levels[1].y - 0.16);
  }
  if (!isInsideJRResidence(x, z, 0.25)) return null;

  const relY = currentY - GROUND_Y;
  // Default to 1F when walking in from outside ground level (not B1!)
  let bestY = levels[1].y;
  let bestDiff = Infinity;
  for (let i = 0; i < levels.length; i++) {
    const d = Math.abs(levels[i].y - relY);
    if (d < bestDiff) {
      bestDiff = d;
      bestY = levels[i].y;
    }
  }
  return GROUND_Y + bestY;
}

export function getJRResidenceFloorIdx(y) {
  const relY = y - GROUND_Y;
  let best = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < JR_RESIDENCE.levels.length; i++) {
    const d = Math.abs(JR_RESIDENCE.levels[i].y - relY);
    if (d < bestDiff) {
      bestDiff = d;
      best = i;
    }
  }
  return best;
}

export function getLakevilleZone(x, y, z) {
  if (isInsideJRResidence(x, z, 1.5) && y < GROUND_Y + 38) {
    const fl = getJRResidenceFloorIdx(y);
    return { id: 'jr_residence', label: JR_RESIDENCE.levels[fl].label };
  }
  if (
    Math.abs(x - JR_ESTATE_GROUNDS.cx) <= JR_ESTATE_GROUNDS.halfW + 4 &&
    Math.abs(z - JR_ESTATE_GROUNDS.cz) <= JR_ESTATE_GROUNDS.halfD + 4 &&
    y < GROUND_Y + 40
  ) {
    const lx = x - JR_ESTATE_GROUNDS.cx;
    const lz = z - JR_ESTATE_GROUNDS.cz;
    if (lx < -28 && lz < -8) return { id: 'jr_estate', label: 'J&R PRIVATE ESTATE · The Glasshouse 玻璃植物温室 🌺' };
    if (lx > 28 && lz < -8) return { id: 'jr_estate', label: 'J&R PRIVATE ESTATE · Gemini’s Kingdom 专属宠物乐园 🐾' };
    if (lx > 24 && lz >= 14) return { id: 'jr_estate', label: 'J&R PRIVATE ESTATE · The Guest Manor 意式庄园副楼 🏛️' };
    if (lx < -26 && lz >= 16) return { id: 'jr_estate', label: 'J&R PRIVATE ESTATE · The Secret Garden 秘密迷宫花园 🌿' };
    if (Math.abs(lx) <= 26 && lz >= 18) return { id: 'jr_estate', label: 'J&R PRIVATE ESTATE · The Festival Lawn & 星空影院 🎬' };
    return { id: 'jr_estate', label: 'J&R PRIVATE ESTATE · The Grand Garden 意式喷泉雕塑花园 ⛲' };
  }
  if (
    Math.abs(x - LAKEVILLE.cx) <= LAKEVILLE.halfW + 6 &&
    Math.abs(z - LAKEVILLE.cz) <= LAKEVILLE.halfD + 6 &&
    y < GROUND_Y + 35
  ) {
    return { id: 'lakeville', label: '新天地 · 翠湖天地风貌别墅区 (10栋独栋 4F+B2)' };
  }
  return null;
}

// Qu Shui Lan Ting (曲水兰亭 — South Bund Secret B1 + 4F Grand Luxury Thermal Resort, 80m × 68m!)
export const QUSHUI = {
  cx: -222,
  cz: 374,
  halfW: 40,
  halfD: 34,
  b1H: 6.2,      // Secret B1 Private VIP Suites underground level (y = GROUND_Y - 6.2)
  floor1H: 10.4, // Soaring 2-story double-height on EVERY above-ground floor (1F–4F)!
  floorH: 10.4,
  floors: 4
};

// Walkable Interactive Elevator inside Qu Shui Lan Ting (Flush against NE stairwell wall, 1F–4F!)
export const QUSHUI_ELEVATOR = {
  lx: 35.8,
  lz: -22.6,
  halfW: 1.9,
  halfD: 1.9,
  currentY: 0, // Relative to GROUND_Y, updated live each frame by qushuiLanting.update()
  targetFloor: 0
};

export function isInsideQuShuiElevator(x, z, margin = 0) {
  const lx = x - QUSHUI.cx;
  const lz = z - QUSHUI.cz;
  return (
    Math.abs(lx - QUSHUI_ELEVATOR.lx) <= QUSHUI_ELEVATOR.halfW + margin &&
    Math.abs(lz - QUSHUI_ELEVATOR.lz) <= QUSHUI_ELEVATOR.halfD + margin
  );
}

export function getQuShuiLevelY(floorIdx) {
  if (floorIdx < 0) return -QUSHUI.b1H;
  if (floorIdx === 0) return 0;
  return QUSHUI.floor1H + (floorIdx - 1) * QUSHUI.floorH;
}

export function isInsideQuShui(x, z, margin = 0) {
  return (
    Math.abs(x - QUSHUI.cx) <= QUSHUI.halfW + margin &&
    Math.abs(z - QUSHUI.cz) <= QUSHUI.halfD + margin
  );
}

// Unified check: is the player physically inside any walkable indoor building (Club Gemini, Daimaru 1F, Qu Shui 1F–4F)?
export function isInsideWalkableBuilding(x, y, z, margin = 0) {
  if (
    isInsideClubGemini(x, z, margin) &&
    y >= GROUND_Y - CLUB_GEMINI.floorH - 2.0 &&
    y <= GROUND_Y + CLUB_GEMINI.floorH * CLUB_GEMINI.floors + 2.0
  ) {
    return true;
  }
  if (isInsideDaimaru(x, z, margin) && y >= GROUND_Y - 1.0 && y <= GROUND_Y + DAIMARU.floor1H + 1.0) {
    return true;
  }
  const qsTop = GROUND_Y + QUSHUI.floor1H + (QUSHUI.floors - 1) * QUSHUI.floorH + 2.0;
  if (isInsideQuShui(x, z, margin) && y >= GROUND_Y - QUSHUI.b1H - 2.0 && y <= qsTop) {
    return true;
  }
  if (
    (isInsideWHotelLobby(x, z, margin) && y >= GROUND_Y - 1.0 && y <= GROUND_Y + W_HOTEL.lobby.height + 1.0) ||
    isInsideWHotel10F(x, y, z, margin) ||
    isInsideWHotel48F(x, y, z, margin) ||
    (isInsideWElevator(x, z, margin) && y >= GROUND_Y - 1.0 && y <= W_HOTEL.helipadY - 2.0)
  ) {
    return true;
  }
  if (
    (isInsideShanghaiTowerLobby(x, z, margin) && y >= GROUND_Y - 1.0 && y <= GROUND_Y + SHANGHAI_TOWER.lobby.height + 1.0) ||
    isInsideShanghaiTower118F(x, y, z, margin)
  ) {
    return true;
  }
  if (
    isInsideHongqiaoTerminal(x, z, margin) &&
    y >= GROUND_Y - 1.0 &&
    y <= GROUND_Y + HONGQIAO_AIRPORT.terminal.height + 1.0
  ) {
    return true;
  }
  if (isInsideJRResidence(x, z, margin) && y >= GROUND_Y - 7.0 && y < GROUND_Y + 34) return true;
  return false;
}

export function getQuShuiZone(x, y, z) {
  if (!isInsideQuShui(x, z, 1.2)) return null;
  const relY = y - GROUND_Y;
  const maxH = QUSHUI.floor1H + (QUSHUI.floors - 1) * QUSHUI.floorH;
  if (relY < -QUSHUI.b1H - 1.8 || relY > maxH + 4) return null;
  const floor =
    relY < -1.8
      ? -1
      : relY < QUSHUI.floor1H - 1.6
        ? 1
        : Math.min(4, Math.max(2, Math.floor((relY - QUSHUI.floor1H + 1.6) / QUSHUI.floorH) + 2));
  const lx = x - QUSHUI.cx;
  const lz = z - QUSHUI.cz;
  if (isInsideQuShuiElevator(x, z, 0.2)) {
    const fTag = floor === -1 ? 'B1' : `${floor}F`;
    return { floor, id: 'qs_elevator', label: `曲水兰亭 · 奢华直达电梯 (${fTag})` };
  }
  if (floor === -1) {
    return { floor: -1, id: 'qs_b1', label: '曲水兰亭 · 隐秘 B1 私密尊享套房' };
  }
  if (floor === 1) {
    if (lx > 20) return { floor: 1, id: 'qs_lobby', label: '曲水兰亭 · 1F 挑高迎宾大堂 & 换鞋区' };
    if (lx > 8) {
      return lz < 4.6
        ? { floor: 1, id: 'qs_m_locker', label: '曲水兰亭 · 1F 男宾独立更衣柜 & 戴森洗护区' }
        : { floor: 1, id: 'qs_f_locker', label: '曲水兰亭 · 1F 女宾独立更衣柜 & 戴森梳妆区' };
    }
    if (lz < 4.6) {
      if (lx < -30 && lz > -16) return { floor: 1, id: 'qs_m_scrub', label: '曲水兰亭 · 1F 男宾沐浴区 · 恒温玉石床搓澡区' };
      return { floor: 1, id: 'qs_m_bath', label: '曲水兰亭 · 1F 男宾挑高沐浴汤泉区' };
    }
    if (lx < -30 && lz < 25) return { floor: 1, id: 'qs_f_scrub', label: '曲水兰亭 · 1F 女宾沐浴区 · 恒温玉石床搓澡区' };
    return { floor: 1, id: 'qs_f_bath', label: '曲水兰亭 · 1F 女宾挑高沐浴汤泉区' };
  }
  if (floor === 2) {
    if (lx < -4 && lz < 10) return { floor: 2, id: 'qs_buffet', label: '曲水兰亭 · 2F 环球海鲜水果自助 & 深夜食堂' };
    if (lx < -8 && lz >= 10) return { floor: 2, id: 'qs_kids', label: '曲水兰亭 · 2F 独立亲子托管区' };
    if (lx >= 10 && lz > 8) return { floor: 2, id: 'qs_bar', label: '曲水兰亭 · 2F 微醺酒吧 & 精品咖啡' };
    return { floor: 2, id: 'qs_bookbar', label: '曲水兰亭 · 2F 下沉式社交广场 & 阶梯书吧' };
  }
  if (floor === 3) {
    if (lx < -10) return { floor: 3, id: 'qs_steam3', label: '曲水兰亭 · 3F 主题汗蒸 & 星空窑洞休息格' };
    if (lx > 12 && lz < 6) return { floor: 3, id: 'qs_esports', label: '曲水兰亭 · 3F 电竞黑房 & 主机潮玩区' };
    if (lx > 8 && lz >= 6) return { floor: 3, id: 'qs_ktv', label: '曲水兰亭 · 3F 私人影院 / KTV / 全景棋牌室' };
    return { floor: 3, id: 'qs_sports', label: '曲水兰亭 · 3F 模拟高尔夫 / 台球 / 迷你保龄球' };
  }
  if (lx >= 28.5 && lz >= 18.0) return { floor: 4, id: 'qs_yoga', label: '曲水兰亭 · 4F 禅意江景瑜伽室' };
  if (lx >= 11.0 && lz >= 18.0) return { floor: 4, id: 'qs_gym', label: '曲水兰亭 · 4F 豪华健身中心 (有氧/无氧)' };
  if (lx > 18) return { floor: 4, id: 'qs_terrace', label: '曲水兰亭 · 4F VIP行政酒廊 & 恒温篝火江景露台' };
  if (lx < -10 && lz < 8) return { floor: 4, id: 'qs_spa', label: '曲水兰亭 · 4F 奢华SPA静音套房中心' };
  if (lz >= 10) return { floor: 4, id: 'qs_foot', label: '曲水兰亭 · 4F 头等舱级影院足道厅' };
  return { floor: 4, id: 'qs_rooms', label: '曲水兰亭 · 4F 精品过夜客房 & 静音太空舱' };
}

export function getQuShuiFloorHeight(x, z, currentY = GROUND_Y) {
  const lx = x - QUSHUI.cx;
  const lz = z - QUSHUI.cz;
  if (Math.abs(lx) > QUSHUI.halfW || Math.abs(lz) > QUSHUI.halfD) return null;

  // Standing inside the moving 1F–4F elevator cab -> lock smoothly to live cab floor elevation!
  if (isInsideQuShuiElevator(x, z, 0.1)) {
    return GROUND_Y + QUSHUI_ELEVATOR.currentY;
  }

  const candidates = [];

  // North-East Grand Zen Staircase zone (lz in [-32.2, -25.4], lx in [-12.0, +16.0]):
  //   Ramp A (lz in [-32.2, -28.9]): climbs West (+16 -> -12) for 1F->2F (0->10.4m) and 3F->4F (15.8->21.2m)
  //   Ramp B (lz in [-28.7, -25.4]): climbs East (-12 -> +16) for 2F->3F (10.4->15.8m)
  const inRampA = lz >= -32.2 && lz <= -28.9 && lx >= -12.0 && lx <= 16.0;
  const inRampB = lz >= -28.7 && lz <= -25.4 && lx >= -12.0 && lx <= 16.0;
  const inCutA = lz >= -32.2 && lz <= -28.9 && lx >= -11.2 && lx <= 16.0;
  const inCutB = lz >= -28.7 && lz <= -25.4 && lx >= -12.0 && lx <= 15.2;

  for (let f = -1; f < QUSHUI.floors; f++) {
    if ((f === 1 || f === 3) && inCutA) continue;
    if (f === 2 && inCutB) continue;
    candidates.push(GROUND_Y + getQuShuiLevelY(f));
  }

  if (inRampA) {
    const tA = (16.0 - lx) / 28.0;
    candidates.push(GROUND_Y + tA * QUSHUI.floor1H);
    candidates.push(GROUND_Y + getQuShuiLevelY(2) + tA * QUSHUI.floorH);
  }
  if (inRampB) {
    const tB = (lx + 12.0) / 28.0;
    candidates.push(GROUND_Y + getQuShuiLevelY(1) + tB * QUSHUI.floorH);
  }

  let bestY = currentY < GROUND_Y - 1.8 ? GROUND_Y - QUSHUI.b1H : GROUND_Y;
  let found = false;
  for (let i = 0; i < candidates.length; i++) {
    const cy = candidates[i];
    if (cy <= currentY + 1.8) {
      if (!found || cy > bestY) {
        bestY = cy;
        found = true;
      }
    }
  }
  return found ? bestY : GROUND_Y;
}

export function isOnWHotelHelipad(x, y, z) {
  const d = Math.hypot(x - W_HOTEL.cx, z - W_HOTEL.cz);
  return d <= W_HOTEL.helipadRadius && y >= W_HOTEL.helipadY - 2.5 && y <= W_HOTEL.helipadY + 8.0;
}

export function isInsideClubGemini(x, z, margin = 0) {
  return (
    Math.abs(x - CLUB_GEMINI.cx) <= CLUB_GEMINI.halfW + margin &&
    Math.abs(z - CLUB_GEMINI.cz) <= CLUB_GEMINI.halfD + margin
  );
}

export function getClubGeminiZone(x, y, z) {
  if (!isInsideClubGemini(x, z, 1.5)) return null;
  const relY = y - GROUND_Y;
  if (relY < -CLUB_GEMINI.floorH - 1.8 || relY > CLUB_GEMINI.floorH * CLUB_GEMINI.floors + 4) return null;
  if (relY < -1.8) return { floor: -1, id: 'basement', label: 'Club Gemini · B1 暗红皮革地下室 · DARK TECHNO' };
  const floor = Math.min(5, Math.max(1, Math.floor((relY + 1.8) / CLUB_GEMINI.floorH) + 1));
  const lx = x - CLUB_GEMINI.cx;
  const lz = z - CLUB_GEMINI.cz;
  if (floor === 1) return { floor: 1, id: 'lounge', label: 'Club Gemini · 1F 清吧 Lounge' };
  if (floor === 2) return { floor: 2, id: 'disco', label: 'Club Gemini · 2F 蹦迪舞池' };
  if (floor === 3) return { floor: 3, id: 'darkroom', label: 'Club Gemini · 3F 迷宫暗室 · TRANCE' };
  if (floor === 4) return { floor: 4, id: 'melodic', label: 'Club Gemini · 4F Melodic Techno 专场' };
  if (lx >= 1.2 && lz > -6.0) return { floor: 5, id: 'pop', label: 'Club Gemini · 5F 江景露台 · 《Bad Boy》' };
  return { floor: 5, id: 'hard', label: 'Club Gemini · 5F Hard Techno 专场' };
}

export function getClubGeminiFloorHeight(x, z, currentY = GROUND_Y) {
  const lx = x - CLUB_GEMINI.cx;
  const lz = z - CLUB_GEMINI.cz;
  if (Math.abs(lx) > CLUB_GEMINI.halfW || Math.abs(lz) > CLUB_GEMINI.halfD) return null;

  // Standing inside the walk-in Club Gemini corner elevator cab (B1–5F)!
  if (isInsideClubElevator(x, z, 0.2)) {
    return GROUND_Y + CLUB_ELEVATOR.currentY;
  }

  const H = CLUB_GEMINI.floorH;
  const candidates = [];

  // North stairwell zone:
  //   Ramp A (lz in [-12.4, -9.4], lx in [-10.5, +9.5]): climbs West (+9.5 -> -10.5) for 1F->2F and 3F->4F
  //   Ramp B (lz in [-9.2, -6.2], lx in [-10.5, +9.5]): climbs East (-10.5 -> +9.5) for B1->1F, 2F->3F and 4F->5F
  const inRampA = lz >= -12.4 && lz <= -9.4 && lx >= -10.5 && lx <= 9.5;
  const inRampB = lz >= -9.2 && lz <= -6.2 && lx >= -10.5 && lx <= 9.5;
  const inCutA = lz >= -12.4 && lz <= -9.4 && lx >= -9.8 && lx <= 9.5;
  const inCutB = lz >= -9.2 && lz <= -6.2 && lx >= -10.5 && lx <= 8.8;

  for (let f = -1; f < CLUB_GEMINI.floors; f++) {
    // Cut openings directly over the arriving flight so player transitions smoothly between B1 & 1F-5F!
    if ((f === 1 || f === 3) && inCutA) continue;
    if ((f === 0 || f === 2 || f === 4) && inCutB) continue;
    candidates.push(GROUND_Y + f * H);
  }

  if (inRampA) {
    const tA = (9.5 - lx) / 20.0;
    candidates.push(GROUND_Y + (0 + tA) * H);
    candidates.push(GROUND_Y + (2 + tA) * H);
  }
  if (inRampB) {
    const tB = (lx + 10.5) / 20.0;
    candidates.push(GROUND_Y + (-1 + tB) * H);
    candidates.push(GROUND_Y + (1 + tB) * H);
    candidates.push(GROUND_Y + (3 + tB) * H);
  }

  // Pick the highest reachable surface within comfortable step-up tolerance (+1.8m)
  const fallbackY = currentY < GROUND_Y - 1.5 ? GROUND_Y - H : GROUND_Y;
  let bestY = fallbackY;
  let found = false;
  for (let i = 0; i < candidates.length; i++) {
    const cy = candidates[i];
    if (cy <= currentY + 1.8) {
      if (!found || cy > bestY) {
        bestY = cy;
        found = true;
      }
    }
  }
  return found ? bestY : fallbackY;
}

// Unified ground/bridge/road height query for ground vehicles & walking
export function getSupportHeight(x, z, currentY = GROUND_Y) {
  // Hongqiao T2 Elevated 2F Departure Viaduct, Approach Ramps, Indoor Escalators & 2F Concourse!
  const hqSupport = getHongqiaoSupportHeight(x, z, currentY);
  if (hqSupport) return hqSupport;

  // Shanghai Tower 118F Top of Shanghai 360° Observatory (546m!)
  if (isInsideShanghaiTower118F(x, currentY, z, 0.4)) {
    return { y: GROUND_Y + SHANGHAI_TOWER.obs118.y, surface: 'indoor' };
  }

  // W Shanghai 10F Bonnie & Josh Fashion Wedding Hall (32m high walkable floor inside tower!)
  if (isInsideWHotel10F(x, currentY, z, 0.4)) {
    return { y: GROUND_Y + W_HOTEL.wedding10.y, surface: 'indoor' };
  }

  // W Shanghai 48F Panoramic Sky Suites (128m high walkable floor inside tower!)
  if (isInsideWHotel48F(x, currentY, z, 0.4)) {
    return { y: GROUND_Y + W_HOTEL.rooms48.y, surface: 'indoor' };
  }

  // W Shanghai - The Bund Rooftop Helipad (148m high, landable by helicopter & walkable!)
  if (
    Math.hypot(x - W_HOTEL.cx, z - W_HOTEL.cz) <= W_HOTEL.helipadRadius &&
    currentY >= W_HOTEL.helipadY - 4.5
  ) {
    return { y: W_HOTEL.helipadY, surface: 'helipad' };
  }

  const clubY = getClubGeminiFloorHeight(x, z, currentY);
  if (clubY !== null) return { y: clubY, surface: 'indoor' };

  const qushuiY = getQuShuiFloorHeight(x, z, currentY);
  if (qushuiY !== null) return { y: qushuiY, surface: 'indoor' };

  const nanpu = getNanpuBridgeHeight(x, z);
  if (nanpu !== null) return { y: nanpu, surface: 'bridge' };

  const mobius = getMobiusBridgeHeight(x, z);
  if (mobius !== null) return { y: mobius, surface: 'bridge' };

  const spiral = getNanpuSpiralHeight(x, z, currentY);
  if (spiral !== null && Math.abs(spiral - currentY) < 6.5) {
    return { y: spiral, surface: 'bridge' };
  }

  const nsElev = getNorthSouthElevatedHeight(x, z, currentY);
  if (nsElev !== null) return { y: nsElev, surface: 'elevated' };

  const waibaidu = getWaibaiduBridgeHeight(x, z);
  if (waibaidu !== null) return { y: waibaidu, surface: 'bridge' };

  // Suzhou Creek Walkable Wooden Waterfront Boardwalks (苏州河两岸亲水平台!)
  if (x >= -920 && x <= -194) {
    const creekZ = SUZHOU_CREEK_Z + Math.sin(x * 0.008) * 14;
    const dCreek = Math.abs(z - creekZ);
    if (dCreek >= SUZHOU_CREEK_HALF_W - 2.6 && dCreek <= SUZHOU_CREEK_HALF_W + 3.2) {
      return { y: GROUND_Y - 0.52, surface: 'pier' };
    }
  }

  // Legend of the Seas Mega Cruise Boarding Quay (walkable waterfront quay at z = 275!)
  if (Math.abs(z - 275) <= 38) {
    const west = getRiverBanks(z).west;
    if (x >= west - 2 && x <= west + 13) return { y: GROUND_Y + 0.38, surface: 'pier' };
  }

  // Jacky & Ricky's Walk-In 5-Level J&R Residence (1F–5F + Front Entry Stairs + Curved Balconies!)
  const jrY = getJRResidenceHeight(x, z, currentY);
  if (jrY !== null) return { y: jrY, surface: 'indoor' };

  // Spectra Walk-In Rainbow Spiral Observation Tower (walkable 6-turn spiral ramp + 360° rooftop deck!)
  const spectraY = getSpectraHeight(x, z, currentY);
  if (spectraY !== null) return { y: spectraY, surface: 'indoor' };

  // Grand Elevated Bund Waterfront Viewing Terrace & Ceremonial Staircases (walkable!)
  const bundPromY = getBundPromenadeHeight(x, z);
  if (bundPromY !== null) return { y: bundPromY, surface: 'promenade' };

  // Bund Pier & Lujiazui Pier floating tourist wharves (walkable!)
  if (Math.abs(z - BUND_PIER.z) <= BUND_PIER.halfLength) {
    const west = getRiverBanks(z).west;
    if (x >= west - 2 && x <= west + 20) return { y: BUND_PIER.deckY, surface: 'pier' };
  }
  if (Math.abs(z - LUJIAZUI_PIER.z) <= LUJIAZUI_PIER.halfLength) {
    const east = getRiverBanks(z).east;
    if (x <= east + 2 && x >= east - 20) return { y: LUJIAZUI_PIER.deckY, surface: 'pier' };
  }

  // Elevated road: snap onto it if on ramp or already elevated near deck height
  const yanan = getYananElevatedHeight(x, z);
  if (yanan !== null && (x > YANAN_ELEVATED.xRampStart + 10 || currentY > 6.5)) {
    return { y: yanan, surface: 'elevated' };
  }

  // Lujiazui Ring skywalk (if player is near its elevation)
  const dr = Math.hypot(x - LUJIAZUI_RING.cx, z - LUJIAZUI_RING.cz);
  if (Math.abs(dr - LUJIAZUI_RING.radius) < LUJIAZUI_RING.halfWidth && currentY > 5.0) {
    return { y: LUJIAZUI_RING.height, surface: 'skywalk' };
  }

  // Lujiazui North Public Naturist Beach: raised Miami Beach Club deck + gentle sandy shoreline slope!
  if (z >= LUJIAZUI_BEACH.zMin && z <= LUJIAZUI_BEACH.zMax) {
    const { east } = getRiverBanks(z);
    const dx = x - east;
    if (z >= -352 && z <= -292 && dx >= 30 && dx <= 66) {
      return { y: GROUND_Y + 0.52, surface: 'land' };
    }
    if (dx >= -5.5 && dx <= 1.5) {
      const t = Math.max(0, Math.min(1, (dx + 5.5) / 7.0));
      return { y: WATER_Y + 0.12 + t * (GROUND_Y + 0.17 - (WATER_Y + 0.12)), surface: 'land' };
    }
    if (dx > 1.5 && dx <= LUJIAZUI_BEACH.depth) {
      return { y: GROUND_Y + 0.17, surface: 'land' };
    }
  }

  if (isOverWater(x, z)) {
    return { y: WATER_Y, surface: 'water' };
  }

  return { y: GROUND_Y, surface: 'land' };
}

// Shared collision registry for buildings (2D AABBs with optional minY for multi-floor interiors!)
export const buildingColliders = [];

export function registerCollider(cx, cz, halfW, halfD, height, minY = GROUND_Y) {
  buildingColliders.push({
    minX: cx - halfW,
    maxX: cx + halfW,
    minZ: cz - halfD,
    maxZ: cz + halfD,
    minY,
    height
  });
}

// Iconic Landmarks & Teleport Points
// Yaw convention: forward = (sin(yaw), cos(yaw))
//   0 = South (+Z), PI/2 = East (+X, Pudong), PI = North (-Z), -PI/2 = West (-X, Puxi)
export const LANDMARKS = [
  {
    id: 'bund',
    name: '外滩观景台',
    en: 'The Bund',
    x: -162,
    z: 20,
    y: GROUND_Y,
    yaw: Math.PI * 0.48,
    preferredVehicle: 'car',
    district: '浦西 · 外滩万国建筑群'
  },
  {
    id: 'lujiazui',
    name: '陆家嘴核心区',
    en: 'Lujiazui CBD',
    x: 345,
    z: 120,
    y: GROUND_Y,
    yaw: Math.PI * 0.42,
    preferredVehicle: 'car',
    district: '浦东 · 陆家嘴金融城'
  },
  {
    id: 'pearl',
    name: '东方明珠塔',
    en: 'Oriental Pearl',
    x: 222,
    z: -68,
    y: GROUND_Y,
    yaw: Math.PI * 0.84,
    preferredVehicle: 'walk',
    district: '浦东 · 陆家嘴明珠广场'
  },
  {
    id: 'river',
    name: '黄浦江江心',
    en: 'Huangpu River',
    x: 0,
    z: 120,
    y: WATER_Y,
    yaw: Math.PI * 0.92,
    preferredVehicle: 'boat',
    district: '黄浦江 · 核心观光水域'
  },
  {
    id: 'nanpu',
    name: '南浦盘旋大桥',
    en: 'Nanpu Spiral Bridge',
    x: -257,
    z: 460,
    y: 4.5,
    yaw: Math.PI * 0.5,
    preferredVehicle: 'car',
    district: '浦西 · 南浦大桥盘旋引桥'
  },
  {
    id: 'nanjing',
    name: '南京路步行街',
    en: 'Nanjing Road',
    x: -375,
    z: -60,
    y: GROUND_Y,
    yaw: Math.PI * 0.5,
    preferredVehicle: 'bike',
    district: '浦西 · 南京东路霓虹商圈'
  },
  {
    id: 'skyline',
    name: '高空云端俯瞰',
    en: 'Skyline Aerial',
    x: -65,
    z: 190,
    y: 165,
    yaw: Math.PI * 0.62,
    preferredVehicle: 'heli',
    district: '上海低空 · 陆家嘴天际线空域'
  },
  {
    id: 'swfc_gap',
    name: '穿行环球中心',
    en: 'SWFC Sky Portal',
    x: 385,
    z: 122,
    y: 266,
    yaw: Math.PI * 0.5,
    preferredVehicle: 'heli',
    district: '陆家嘴高空 · 环球金融中心云端'
  },
  {
    id: 'bund_pier',
    name: '外滩游船码头',
    en: 'Bund Cruise Pier',
    x: -116,
    z: 102,
    y: BUND_PIER.deckY,
    yaw: Math.PI * 0.35,
    preferredVehicle: 'walk',
    district: '浦西 · 外滩观光游船码头'
  },
  {
    id: 'dragon_pillar',
    name: '延安高架龙柱',
    en: 'Dragon Pillar Interchange',
    x: -445,
    z: 195,
    y: GROUND_Y,
    yaw: -Math.PI * 0.68,
    preferredVehicle: 'car',
    district: '浦西 · 延安高架九龙柱立交'
  },
  {
    id: 'club_gemini',
    name: 'Club Gemini',
    en: 'JR Lifestyle · Club Gemini',
    x: -210,
    z: -274,
    y: GROUND_Y,
    yaw: -Math.PI * 0.5,
    preferredVehicle: 'walk',
    district: 'JR Lifestyle · Club Gemini 🏳️‍🌈'
  },
  {
    id: 'hongqiao_t2',
    name: '虹桥T2航站楼',
    en: 'Hongqiao T2 Terminal',
    x: -1036,
    z: 220,
    y: GROUND_Y + 8.0,
    yaw: Math.PI * 0.5,
    preferredVehicle: 'walk',
    district: '浦西 · 上海虹桥国际机场 T2 高架出发层'
  },
  {
    id: 'hongqiao',
    name: '虹桥机场观机台',
    en: 'Hongqiao Airport (SHA)',
    x: -1178,
    z: 195,
    y: GROUND_Y,
    yaw: -Math.PI * 0.48,
    preferredVehicle: 'walk',
    district: '浦西 · 上海虹桥国际机场 T2'
  },
  {
    id: 'legend_cruise',
    name: '海洋传奇号邮轮',
    en: 'Legend of the Seas',
    x: -104,
    z: 248,
    y: GROUND_Y + 0.38,
    yaw: Math.PI * 0.32,
    preferredVehicle: 'walk',
    district: '浦西 · 海洋传奇号邮轮登船处'
  },
  {
    id: 'daimaru',
    name: '大丸百货 (南京路)',
    en: 'Daimaru Dept Store',
    x: -405,
    z: -71,
    y: GROUND_Y,
    yaw: Math.PI,
    preferredVehicle: 'walk',
    district: '浦西 · 新世界大丸百货'
  },
  {
    id: 'shanghai_tower_lobby',
    name: '上海中心大堂',
    en: 'Shanghai Tower Lobby',
    x: 470,
    z: 294,
    y: GROUND_Y,
    yaw: Math.PI,
    preferredVehicle: 'walk',
    district: '陆家嘴 · 上海中心大厦 VIP 上下车点 & 118F 观光入口'
  },
  {
    id: 'w_hotel_lobby',
    name: '上海W酒店大堂',
    en: 'W Shanghai Lobby',
    x: -147,
    z: -404,
    y: GROUND_Y,
    yaw: Math.PI,
    preferredVehicle: 'walk',
    district: '北外滩 · 上海W酒店 VIP 下客区 & 3层潮堂'
  },
  {
    id: 'w_hotel',
    name: '上海W酒店停机坪',
    en: 'W Shanghai Helipad',
    x: -135,
    z: -468,
    y: GROUND_Y + 148.2,
    yaw: Math.PI * 0.28,
    preferredVehicle: 'heli',
    district: '北外滩 · 上海W酒店顶楼停机坪'
  },
  {
    id: 'lakeville',
    name: '翠湖天地风貌别墅区 (新天地)',
    en: 'Lakeville Heritage Villas',
    x: -501,
    z: 389,
    y: GROUND_Y + 0.12,
    yaw: -Math.PI * 0.5,
    preferredVehicle: 'walk',
    district: '新天地 · 翠湖天地风貌别墅区'
  },
  {
    id: 'sara_george_villa',
    name: 'Sara & George 婚房 (翠湖天地1号)',
    en: "Sara & George's Villa",
    x: -586,
    z: 381,
    y: GROUND_Y + 0.14,
    yaw: Math.PI,
    preferredVehicle: 'walk',
    district: '新天地 · Sara & George 婚房'
  },
  {
    id: 'jr_residence',
    name: 'J&R Residence (Jacky & Ricky 别墅)',
    en: 'J&R Residence',
    x: -586,
    z: 392,
    y: GROUND_Y + 0.14,
    yaw: 0,
    preferredVehicle: 'walk',
    district: '新天地 · J&R Residence (Jacky & Ricky)'
  },
  {
    id: 'kevin_chua_villa',
    name: 'Kevin & Chua 别墅 (翠湖天地2号)',
    en: "Kevin & Chua's Villa",
    x: -557,
    z: 381,
    y: GROUND_Y + 0.14,
    yaw: Math.PI,
    preferredVehicle: 'walk',
    district: '新天地 · Kevin & Chua 别墅'
  },
  {
    id: 'rui_ding_villa',
    name: 'Rui & Ding 别墅 (翠湖天地3号)',
    en: "Rui & Ding's Curved Sequence",
    x: -615,
    z: 381,
    y: GROUND_Y + 0.14,
    yaw: Math.PI,
    preferredVehicle: 'walk',
    district: '新天地 · Rui & Ding 别墅'
  },
  {
    id: 'coachella',
    name: '科切拉音乐节 (浦东滨江)',
    en: 'Coachella Shanghai',
    x: 378,
    z: 376,
    y: GROUND_Y + 0.14,
    yaw: Math.PI * 0.72,
    preferredVehicle: 'walk',
    district: '浦东 · 陆家嘴南部滨江 Coachella 音乐节 🎡'
  },
  {
    id: 'qushui',
    name: '曲水兰亭 (南外滩)',
    en: 'Qu Shui Lan Ting',
    x: -168,
    z: 374,
    y: GROUND_Y,
    yaw: -Math.PI * 0.5,
    preferredVehicle: 'walk',
    district: '南外滩 · 曲水兰亭奢华汤泉度假村'
  },
  {
    id: 'lujiazui_beach',
    name: '陆家嘴天体沙滩',
    en: 'Lujiazui Miami Beach',
    x: 138,
    z: -324,
    y: GROUND_Y + 0.12,
    yaw: -Math.PI * 0.44,
    preferredVehicle: 'walk',
    district: '陆家嘴北滨江 · 公共天体日光浴沙滩 ☀️'
  },
  {
    id: 'mobius_bridge',
    name: '莫比乌斯星环大桥',
    en: 'Möbius Halo Bridge',
    x: 10,
    z: -515,
    y: 16.5,
    yaw: Math.PI * 0.5,
    preferredVehicle: 'car',
    district: '黄浦江北段 · 莫比乌斯星环大桥 🌌'
  },
  {
    id: 'starlight_park',
    name: '星光摩天轮 & 潮流街区',
    en: 'Starlight Wynwood Park',
    x: 266,
    z: -324,
    y: GROUND_Y + 0.14,
    yaw: Math.PI * 0.35,
    preferredVehicle: 'walk',
    district: '陆家嘴北滨江 · 102m 星光摩天轮 & 潮流艺术街区 🎡'
  },
  {
    id: 'xlb_coaster',
    name: '小笼包102m过山车',
    en: 'Xiaolongbao Coaster',
    x: 211,
    z: -247,
    y: GROUND_Y + 0.16,
    yaw: Math.PI,
    preferredVehicle: 'walk',
    district: '陆家嘴北滨江 · 102m 爆汁小笼包极速过山车 🥟'
  }
];

export const NAMED_POIS = [
  { name: '滨江星光摩天轮 & 迈阿密潮流艺术街区', x: 306, z: -336 },
  { name: '莫比乌斯星环大桥 (浦东↔浦西)', x: 130, z: -515 },
  { name: '陆家嘴北滨江 · 公共天体沙滩 & Beach Club', x: 158, z: -328 },
  { name: 'Rui & Ding 别墅 (翠湖天地3号)', x: -615, z: 363 },
  { name: 'Kevin & Chua 别墅 (翠湖天地2号)', x: -557, z: 363 },
  { name: 'J&R Residence (Jacky & Ricky)', x: -586, z: 415 },
  { name: 'Sara & George 婚房 (翠湖天地1号)', x: -586, z: 363 },
  { name: '翠湖天地风貌别墅区 (新天地)', x: -586, z: 389 },
  { name: '科切拉音乐节 (浦东滨江)', x: 320, z: 328 },
  { name: '曲水兰亭 (南外滩4F汤泉)', x: -222, z: 374 },
  { name: '上海外滩W酒店 (北外滩)', x: -135, z: -468 },
  { name: '新世界大丸百货 (南京东路)', x: -405, z: -104 },
  { name: '海洋传奇号万吨邮轮 (Legend of the Seas)', x: -82, z: 275 },
  { name: '上海虹桥国际机场 T2 (SHA)', x: -1150, z: 220 },
  { name: 'Club Gemini (JR Lifestyle)', x: -246, z: -274 },
  { name: '上海中心大厦 (632m)', x: 470, z: 212 },
  { name: '上海环球金融中心 (492m)', x: 536, z: 122 },
  { name: '金茂大厦 (420m)', x: 462, z: 84 },
  { name: '东方明珠广播电视塔', x: 262, z: -118 },
  { name: '上海国际会议中心', x: 186, z: -158 },
  { name: '国金中心双子塔 IFC', x: 356, z: 40 },
  { name: '正大广场 & 浦东香格里拉', x: 234, z: 44 },
  { name: '震旦大厦 & 花旗集团大厦', x: 245, z: 160 },
  { name: '陆家嘴中心绿地', x: 468, z: -68 },
  { name: '和平饭店 · 沙逊大厦', x: -206, z: -30 },
  { name: '江海关大楼 · 大钟楼', x: -206, z: 72 },
  { name: '浦发银行大楼 (原汇丰)', x: -206, z: 126 },
  { name: '外滩中心 (金莲花皇冠)', x: -355, z: 118 },
  { name: '外滩观光游船码头', x: -120, z: 115 },
  { name: '外白渡桥 & 英雄纪念塔', x: -168, z: -335 },
  { name: '南京东路站 (2/10号线)', x: -342, z: -44 },
  { name: '陆家嘴站 (2/14号线)', x: 240, z: -14 },
  { name: '南浦大桥盘旋引桥', x: -325, z: 460 },
  { name: '延安高架 · 九龙柱立交', x: -490, z: 165 }
];

export function getDistrictAndNearestPOI(x, y, z) {
  const clubZone = getClubGeminiZone(x, y, z);
  if (clubZone) {
    return {
      district: clubZone.label,
      nearestName: 'JR Lifestyle · Jacky Yu & Ricky Xin',
      nearestDist: 0
    };
  }

  const daimaruZone = getDaimaruZone(x, y, z);
  if (daimaruZone) {
    return {
      district: daimaruZone.label,
      nearestName: '新世界大丸百货 (南京东路)',
      nearestDist: 0
    };
  }

  const qushuiZone = getQuShuiZone(x, y, z);
  if (qushuiZone) {
    return {
      district: qushuiZone.label,
      nearestName: '曲水兰亭 · 南外滩奢华汤泉',
      nearestDist: 0
    };
  }

  const stZone = getShanghaiTowerZone(x, y, z);
  if (stZone) {
    return {
      district: stZone.label,
      nearestName: '上海中心大厦 (632m · 118F 上海之巅)',
      nearestDist: 0
    };
  }

  const wZone = getWHotelZone(x, y, z);
  if (wZone) {
    return {
      district: wZone.label,
      nearestName: '上海外滩W酒店 (W Shanghai)',
      nearestDist: 0
    };
  }

  const hqTermZone = getHongqiaoTerminalZone(x, y, z);
  if (hqTermZone) {
    return {
      district: hqTermZone.label,
      nearestName: '上海虹桥国际机场 T2 航站楼',
      nearestDist: 0
    };
  }

  const lakevilleZone = getLakevilleZone(x, y, z);
  if (lakevilleZone) {
    return {
      district: lakevilleZone.label,
      nearestName: '翠湖天地风貌别墅区 (新天地)',
      nearestDist: 0
    };
  }

  const coachellaZone = getCoachellaZone(x, y, z);
  if (coachellaZone) {
    return {
      district: coachellaZone.label,
      nearestName: 'Coachella 科切拉音乐节 (浦东滨江)',
      nearestDist: 0
    };
  }

  const beachZone = getLujiazuiBeachZone(x, y, z);
  if (beachZone) {
    return {
      district: beachZone.label,
      nearestName: '陆家嘴北滨江 · 公共天体沙滩 & Beach Club',
      nearestDist: 0
    };
  }

  const starlightZone = getStarlightDistrictZone(x, y, z);
  if (starlightZone) {
    return {
      district: starlightZone.label,
      nearestName: '滨江星光摩天轮 & 迈阿密潮流艺术街区',
      nearestDist: 0
    };
  }

  if (isOnWHotelHelipad(x, y, z)) {
    return {
      district: '北外滩 · 上海W酒店顶楼停机坪 🚁',
      nearestName: '上海外滩W酒店 (W Shanghai)',
      nearestDist: 0
    };
  }

  let district = '上海市区';
  const { west, east } = getRiverBanks(z);

  if (y > 95) {
    district = x > west ? '上海低空 · 陆家嘴天际线空域' : '上海低空 · 外滩浦西空域';
  } else if (Math.abs(z - NANPU_BRIDGE.z) < 28 && x > -290 && x < 380) {
    district = '黄浦江 · 南浦大桥跨江段';
  } else if (Math.abs(z - MOBIUS_BRIDGE.z) < 24 && x > MOBIUS_BRIDGE.xStart && x < MOBIUS_BRIDGE.xEnd) {
    district = '黄浦江北段 · 莫比乌斯星环大桥 🌌';
  } else if (isOverWater(x, z)) {
    district = isInSuzhouCreek(x, z) ? '苏州河 · 外白渡桥水域' : '黄浦江 · 浦江游览航道';
  } else if (x >= east) {
    if (z > -220 && z < 240 && x < 620) {
      district = '浦东 · 陆家嘴金融城';
    } else if (x < east + 45) {
      district = '浦东 · 陆家嘴滨江大道';
    } else {
      district = '浦东新区 · 世纪大道片区';
    }
  } else {
    if (x < -1020 && z > -300 && z < 760) {
      district = '浦西 · 上海虹桥国际机场 (SHA)';
    } else if (x > west - 110 && z > -320 && z < 280) {
      district = '浦西 · 外滩万国建筑群';
    } else if (Math.abs(z + 60) < 75 && x < west - 90) {
      district = '浦西 · 南京东路商圈';
    } else if (Math.abs(z - YANAN_ELEVATED.z) < 30) {
      district = '浦西 · 延安东路高架走廊';
    } else if (z < -340) {
      district = '浦西 · 北外滩虹口片区';
    } else {
      district = '浦西 · 黄浦核心城区';
    }
  }

  let nearest = NAMED_POIS[0];
  let bestDist = Infinity;
  for (const poi of NAMED_POIS) {
    const d = Math.hypot(x - poi.x, z - poi.z);
    if (d < bestDist) {
      bestDist = d;
      nearest = poi;
    }
  }

  return {
    district,
    nearestName: nearest.name,
    nearestDist: Math.round(bestDist)
  };
}
