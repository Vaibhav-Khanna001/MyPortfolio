import { mulberry32 } from "../random";

/**
 * Lifeline's matching rules on an abstract map: a verified request alerts compatible, eligible donors in
 * widening waves and stops once enough units are committed. Positions, groups and replies are seeded.
 */
export const WAVES_KM = [3, 8, 15] as const;
export type BloodGroup = "O-" | "O+" | "A-" | "A+" | "B-" | "B+" | "AB-" | "AB+";
export type Donor = { id: number; x: number; y: number; km: number; group: BloodGroup; eligible: boolean; accepts: boolean };
export type Wave = { km: number; alerted: number[]; accepted: number[] };
export type RequestRun = { group: BloodGroup; units: number; donors: Donor[]; waves: Wave[]; committed: number[]; filled: boolean; filledInWave?: number };

/** Red-cell compatibility: ABO antigens of the donor must be a subset of the recipient's, and Rh+ only to Rh+. */
export function canDonate(donor: BloodGroup, recipient: BloodGroup): boolean {
  const abo = (g: BloodGroup) => g.replace(/[+-]$/, "");
  const antigens = (g: BloodGroup) => (abo(g) === "O" ? "" : abo(g));
  const aboOk = [...antigens(donor)].every((a) => antigens(recipient).includes(a));
  const rhOk = donor.endsWith("-") || recipient.endsWith("+");
  return aboOk && rhOk;
}

// Rough population mix, weighted toward common groups so the map looks plausible.
const MIX: [BloodGroup, number][] = [["O+", 0.32], ["B+", 0.3], ["A+", 0.22], ["AB+", 0.08], ["O-", 0.03], ["B-", 0.02], ["A-", 0.02], ["AB-", 0.01]];
const DONORS = 36;
const MAX_KM = 16;

export function simulateRequest(group: BloodGroup, units: number, seed: number): RequestRun {
  const rand = mulberry32(seed);
  const donors: Donor[] = Array.from({ length: DONORS }, (_, id) => {
    const km = MAX_KM * Math.sqrt(rand()); // uniform over the disc's area
    const angle = rand() * Math.PI * 2;
    let pick = rand(), g: BloodGroup = "O+";
    for (const [name, share] of MIX) if ((pick -= share) <= 0) { g = name; break; }
    return { id, km, x: Math.cos(angle) * km, y: Math.sin(angle) * km, group: g, eligible: rand() > 0.25, accepts: rand() > 0.45 };
  });

  const alerted = new Set<number>();
  const committed: number[] = [];
  const waves: Wave[] = [];
  for (const [k, km] of WAVES_KM.entries()) {
    const now = donors
      .filter((d) => !alerted.has(d.id) && d.eligible && d.km <= km && canDonate(d.group, group))
      .sort((a, b) => a.km - b.km);
    now.forEach((d) => alerted.add(d.id));
    const accepted: number[] = [];
    for (const d of now) {
      if (committed.length >= units) break; // filled: outstanding alerts are withdrawn
      if (d.accepts) { accepted.push(d.id); committed.push(d.id); }
    }
    waves.push({ km, alerted: now.map((d) => d.id), accepted });
    if (committed.length >= units) return { group, units, donors, waves, committed, filled: true, filledInWave: k };
  }
  return { group, units, donors, waves, committed, filled: false };
}
