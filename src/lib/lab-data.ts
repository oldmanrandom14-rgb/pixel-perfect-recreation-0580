// Mock data + calculations for Paracetamol 500 mg IR tablets.

export const PRODUCT = "Paracetamol 500 mg IR Tablets";

// ---------- Linear regression ----------
export function linreg(xs: number[], ys: number[]) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i]! - mx, dy = ys[i]! - my;
    sxy += dx * dy;
    sxx += dx ** 2;
    syy += dy ** 2;
  }
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const r2 = (sxy * sxy) / (sxx * syy);
  return { slope, intercept, r2 };
}

// ---------- HPLC ----------
export const hplcStandards = [
  { id: "STD-01", conc: 80, area: 997320 },
  { id: "STD-02", conc: 90, area: 1121480 },
  { id: "STD-03", conc: 100, area: 1241910 },
  { id: "STD-04", conc: 110, area: 1374020 },
  { id: "STD-05", conc: 120, area: 1494750 },
];

export const hplcCal = linreg(
  hplcStandards.map((s) => s.conc),
  hplcStandards.map((s) => s.area),
);

const rawSamples = [
  { id: "PCM-B2411-01", area: 1238450 },
  { id: "PCM-B2411-02", area: 1251870 },
  { id: "PCM-B2411-03", area: 1229930 },
  { id: "PCM-B2411-04", area: 1108240 },
  { id: "PCM-B2411-05", area: 1247610 },
  { id: "PCM-B2411-06", area: 1262040 },
];

/** Assay % of label claim; nominal sample concentration 100 µg/mL. Spec 95.0–105.0 %. */
export function computeSamples(labelClaim: number, dilution: number) {
  const nominal = (labelClaim / 500) * 100 * (dilution / 1000); // 100 µg/mL at defaults
  return rawSamples.map((s) => {
    const conc = (s.area - hplcCal.intercept) / hplcCal.slope;
    const assay = (conc / nominal) * 100;
    return { ...s, conc, assay, pass: assay >= 95 && assay <= 105 };
  });
}

// ---------- Dissolution ----------
export const dissoTimes = [0, 5, 10, 15, 20, 30, 45, 60];
const base = [0, 36.2, 61.8, 78.4, 87.9, 94.6, 98.1, 99.4];
const vesselOffsets = [
  [0, 2.1, 1.4, 0.9, 0.6, 0.3, 0.2, 0.1],
  [0, -1.8, -2.2, -1.5, -0.9, -0.6, -0.3, 0.0],
  [0, 3.4, 2.6, 1.8, 1.1, 0.7, 0.1, -0.2],
  [0, -2.9, -1.7, -1.1, -0.4, -0.2, 0.3, 0.2],
  [0, 0.8, 0.5, 0.2, 0.3, 0.1, -0.2, 0.1],
  [0, -1.6, -0.6, -0.3, -0.7, -0.3, -0.1, -0.2],
];
export const dissoReference = [0, 33.5, 58.9, 76.2, 86.4, 93.8, 97.6, 99.1];

export const dissoRows = dissoTimes.map((t, i) => {
  const v = vesselOffsets.map((o) => +(base[i]! + o[i]!).toFixed(1));
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (v.length - 1));
  return {
    t,
    v1: v[0], v2: v[1], v3: v[2], v4: v[3], v5: v[4], v6: v[5],
    mean: +mean.toFixed(2),
    sd: +sd.toFixed(2),
    band: [+(mean - sd).toFixed(2), +(mean + sd).toFixed(2)] as [number, number],
    ref: dissoReference[i]!,
  };
});

/** FDA f2 similarity, using time points up to first point where both ≥85 % (+1). */
export function f2(test: number[], ref: number[]) {
  const n = test.length;
  const sum = test.reduce((a, x, i) => a + (x - ref[i]!) ** 2, 0);
  return 50 * Math.log10(100 / Math.sqrt(1 + sum / n));
}

const f2Idx = [1, 2, 3, 4];
export const f2Value = f2(
  f2Idx.map((i) => dissoRows[i]!.mean),
  f2Idx.map((i) => dissoReference[i]!),
);
export const dissoVesselCount = 6;
export const maxCvEarly = Math.max(
  ...dissoRows.filter((r) => r.t > 0 && r.t <= 10).map((r) => (r.sd / r.mean) * 100),
);

export const kineticModels = [
  { name: "Zero-order", eq: "Qt = Q0 + K0·t", r2: 0.7124, k: "K0 = 2.11 %/min" },
  { name: "First-order", eq: "ln(100−Qt) = ln100 − K1·t", r2: 0.9912, k: "K1 = 0.0921 min⁻¹" },
  { name: "Higuchi", eq: "Qt = KH·√t", r2: 0.9267, k: "KH = 17.84 %/min½" },
  { name: "Korsmeyer–Peppas", eq: "Mt/M∞ = K·tⁿ", r2: 0.9738, k: "n = 0.62 (anomalous)" },
];

// ---------- AI prediction (Weibull surrogate model) ----------
export function predictProfile(d50: number, polymer: number, force: number) {
  // td: time to 63.2 % dissolved (min)
  const td = 1 + 0.11 * d50 + 2.4 * polymer + 0.35 * force;
  const b = 1.05 + 0.02 * polymer;
  const pts = [];
  for (let t = 0; t <= 60; t += 2.5) {
    const y = 100 * (1 - Math.exp(-((t / td) ** b)));
    const ci = t === 0 ? 0 : 3 + 0.04 * d50 + 0.4 * polymer * Math.exp(-t / 40);
    pts.push({
      t,
      mean: +y.toFixed(2),
      ci: [+Math.max(0, y - ci).toFixed(2), +Math.min(100, y + ci).toFixed(2)] as [number, number],
    });
  }
  const q80 = td * (-Math.log(0.2)) ** (1 / b);
  return { pts, td, q80 };
}

// ---------- Activity / audit ----------
export const activity = [
  { time: "2026-11-03 15:42", user: "Dr. A. Rahman", type: "upload", text: "Uploaded raw_hplc_batch2411.csv (HPLC peak table, 11 injections)" },
  { time: "2026-11-03 15:44", user: "System", type: "calc", text: "Assay calculation v2.3.1 completed — 5 Pass, 1 OOS" },
  { time: "2026-11-03 14:18", user: "M. Haddad", type: "upload", text: "Uploaded disso_B2411_USP2_50rpm.xlsx (6 vessels, 8 points)" },
  { time: "2026-11-03 14:20", user: "System", type: "calc", text: "Dissolution kinetics fitted — best model First-order (R² 0.9912)" },
  { time: "2026-11-03 11:05", user: "Dr. A. Rahman", type: "oos", text: "OOS flag raised: PCM-B2411-04 assay 89.0 % (spec 95–105 %)" },
  { time: "2026-11-02 17:31", user: "S. Karim", type: "calc", text: "AI prediction run — formulation F-07, predicted Q80 at 21 min" },
  { time: "2026-11-02 09:12", user: "M. Haddad", type: "upload", text: "Uploaded sst_B2410.csv — system suitability passed (RSD 0.42 %)" },
];

function hash(seed: number) {
  let h = "";
  let x = seed * 2654435761;
  for (let i = 0; i < 64; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    h += "0123456789abcdef"[x % 16];
  }
  return h;
}

export const auditTrail = [
  ["2026-11-03 15:44:12", "system", "Calculated assay results for batch B2411", "v2.3.1", "Verified"],
  ["2026-11-03 15:42:07", "a.rahman", "Uploaded raw_hplc_batch2411.csv", "—", "Verified"],
  ["2026-11-03 14:20:55", "system", "Fitted kinetic models (4) for disso_B2411", "v1.8.0", "Verified"],
  ["2026-11-03 14:18:31", "m.haddad", "Uploaded disso_B2411_USP2_50rpm.xlsx", "—", "Verified"],
  ["2026-11-03 11:05:48", "a.rahman", "Raised OOS investigation OOS-2026-117", "v2.3.1", "Under Review"],
  ["2026-11-03 10:59:02", "a.rahman", "E-signature: approved calibration curve (R² 0.99998)", "v2.3.1", "Signed"],
  ["2026-11-02 17:31:20", "s.karim", "Ran AI prediction model DissoNet for F-07", "model 4.2", "Verified"],
  ["2026-11-02 16:02:44", "m.haddad", "Attempted edit of locked result PCM-B2410-03", "—", "Rejected"],
  ["2026-11-02 09:12:10", "m.haddad", "Uploaded sst_B2410.csv", "—", "Verified"],
  ["2026-11-01 08:00:00", "system", "Daily integrity check — 1,284 records, 0 mismatches", "v1.0.4", "Verified"],
].map(([ts, user, action, ver, status], i) => ({ ts: ts!, user: user!, action: action!, hash: hash(i + 7), ver: ver!, status: status! }));

// ---------- Molecule (paracetamol, C8H9NO2) ----------
export type Atom = { el: "C" | "N" | "O" | "H"; x: number; y: number; z: number };
export const atoms: Atom[] = [
  { el: "C", x: 0, y: 1.4, z: 0 }, { el: "C", x: 1.21, y: 0.7, z: 0 }, { el: "C", x: 1.21, y: -0.7, z: 0 },
  { el: "C", x: 0, y: -1.4, z: 0 }, { el: "C", x: -1.21, y: -0.7, z: 0 }, { el: "C", x: -1.21, y: 0.7, z: 0 },
  { el: "O", x: 0, y: -2.76, z: 0 }, { el: "N", x: 0, y: 2.8, z: 0.1 }, { el: "C", x: 1.2, y: 3.5, z: 0.25 },
  { el: "O", x: 2.3, y: 3.0, z: 0.3 }, { el: "C", x: 1.05, y: 5.0, z: 0.35 },
  { el: "H", x: 2.15, y: 1.25, z: 0 }, { el: "H", x: 2.15, y: -1.25, z: 0 }, { el: "H", x: -2.15, y: -1.25, z: 0 },
  { el: "H", x: -2.15, y: 1.25, z: 0 }, { el: "H", x: 0.9, y: -3.1, z: 0 }, { el: "H", x: -0.88, y: 3.3, z: 0 },
  { el: "H", x: 2.0, y: 5.45, z: 0.6 }, { el: "H", x: 0.6, y: 5.3, z: 1.25 }, { el: "H", x: 0.5, y: 5.35, z: -0.5 },
];
export const bonds: [number, number, number][] = [
  [0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1], [3, 6, 1], [0, 7, 1], [7, 8, 1],
  [8, 9, 2], [8, 10, 1], [1, 11, 1], [2, 12, 1], [4, 13, 1], [5, 14, 1], [6, 15, 1], [7, 16, 1],
  [10, 17, 1], [10, 18, 1], [10, 19, 1],
];
