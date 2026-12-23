import { expect, test } from "vitest";
import { metrics } from "./profile";
import { flagshipProjects } from "./projects";

test("the Ledgerly TPS metric matches the benchmark row its description names", () => {
  const metric = metrics.find((m) => m.label.includes("TPS"))!;
  const rows = flagshipProjects.find((p) => p.slug === "ledgerly")!.table!.rows;
  const uniformTps = rows[0][2];
  const hotTps = rows[3][2];
  const claimsHot = /hot/i.test(metric.detail);
  const claimed = metric.value.replace(/,/g, "");
  expect(claimed).toBe(claimsHot ? hotTps : uniformTps);
});
