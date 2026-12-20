// Lantern Skies — shared tuning constants for the dusk courier run.
export const VIEW = { w: 1280, h: 720, horizon: 318, focal: 620 };

export const PLANE = {
  startAlt: 420,          // feet above the sea
  startSpeed: 96,         // knots
  minSpeed: 42,           // stall begins below this
  maxSpeed: 178,
  cruiseThrottle: 0.55,
  maxBank: 0.95,          // radians of roll
  turnRate: 0.8,          // heading radians per second at full bank
  climbRate: 46,          // feet per second at full pitch
  fuelBurn: 0.55,         // percent per second at full throttle
};

export const COURSE = {
  ringCount: 6,
  ringSpacing: 950,       // world units between sky rings
  ringRadius: 122,        // feet of forgiveness around a ring centre
  padCount: 3,
  runwayZ: 9800,          // where the home strip begins
  runwayLength: 1500,
  runwayHalfWidth: 120,
};

export const SCORE = {
  ring: 300, ringCentre: 150, pad: 500, balloon: 120,
  landing: 800, gentleLanding: 400, fuelLeft: 6, hullLeft: 4,
};

export const COLORS = {
  ink: "#17203c", paper: "#fff3d6", amber: "#ffb84d", ember: "#ff7a45",
  teal: "#39d0c4", rose: "#ff6b8a", sky: "#8fd8ff", good: "#7ee08a",
};
