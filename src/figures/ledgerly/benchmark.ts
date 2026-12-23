export type Contention = "uniform" | "hot";
export type Strategy = "ordered-row-lock" | "optimistic-cas" | "serializable-retry";
export type BenchmarkRow = { contention: Contention; strategy: Strategy; tps: number; p50Ms: number; p99Ms: number; shed: number };

const CONTENTION: Record<string, Contention> = {
  "Uniform, 40 accounts": "uniform",
  "60% on one hot row": "hot",
};
const STRATEGIES: readonly string[] = ["ordered-row-lock", "optimistic-cas", "serializable-retry"];

/** Reads the case study's benchmark table, so the figure and the table can never disagree. */
export function parseBenchmark(rows: string[][]): BenchmarkRow[] {
  let contention: Contention | undefined;
  return rows.map(([label, strategy, tps, p50, p99, shed]) => {
    if (label) {
      contention = CONTENTION[label];
      if (!contention) throw new Error(`Unknown contention label: ${label}`);
    }
    if (!contention) throw new Error("First benchmark row must name its contention");
    if (!STRATEGIES.includes(strategy)) throw new Error(`Unknown strategy: ${strategy}`);
    const ms = (v: string) => Number(v.replace(/\s*ms$/, ""));
    return { contention, strategy: strategy as Strategy, tps: Number(tps), p50Ms: ms(p50), p99Ms: ms(p99), shed: Number(shed) };
  });
}

export type PostingLine = { direction: "DEBIT" | "CREDIT"; amount: string };
export type PostingCheck = { ok: true } | { ok: false; reason: string };

const AMOUNT = /^\d{1,10}(\.\d{1,2})?$/;
const INVALID = "Enter amounts in rupees, up to 2 decimal places, greater than 0";

/** Rupees as typed → integer paise. No floating point: 0.1 + 0.2 must equal 0.3 exactly. */
function toPaise(amount: string): number | null {
  const text = amount.trim();
  if (!AMOUNT.test(text)) return null;
  const [rupees, paise = ""] = text.split(".");
  const value = Number(rupees) * 100 + Number(paise.padEnd(2, "0"));
  return value > 0 ? value : null;
}

/** Mirrors the ledger's invariant: signed postings (debit +, credit −) must sum to zero. */
export function checkPostings(lines: PostingLine[]): PostingCheck {
  let sum = 0;
  for (const line of lines) {
    const paise = toPaise(line.amount);
    if (paise === null) return { ok: false, reason: INVALID };
    sum += line.direction === "DEBIT" ? paise : -paise;
  }
  if (sum === 0) return { ok: true };
  const abs = Math.abs(sum);
  const rupees = `${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
  return { ok: false, reason: `Refused: postings sum to ${sum > 0 ? "+" : "−"}${rupees}, must sum to 0` };
}
