import { z } from "zod";

const dayMs = 86_400_000;

export const analyticsQuery = z.strictObject({
  from: z.iso.date(),
  to: z.iso.date(),
  compare: z.enum(["true", "false"]).default("false"),
}).transform(({ from, to, compare }, ctx) => {
  const now = Date.now();
  const today = Math.floor(now / dayMs) * dayMs;
  const start = Date.parse(from);
  const end = Date.parse(to);

  if (start > end) {
    ctx.addIssue({ code: "custom", path: ["to"], message: "End date must be on or after the start date." });
  }
  if (end > today) {
    ctx.addIssue({ code: "custom", path: ["to"], message: "Future dates are unavailable." });
  }
  // Today counts as one of the 180 selectable UTC days.
  const earliest = today - 179 * dayMs;
  if (start < earliest) {
    ctx.addIssue({ code: "custom", path: ["from"], message: "Choose dates within the last 180 UTC days." });
  }

  return {
    from,
    to,
    compare: compare === "true",
    earliest: new Date(earliest),
    startAt: new Date(start),
    endAt: new Date(Math.min(end + dayMs - 1, now)),
  };
});
