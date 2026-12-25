import { createHmac } from "node:crypto";

export function getVisitorId(websiteId, ip, userAgent, timestamp) {
  const secret = process.env.VISITOR_SECRET;
  if (!ip || !secret || !/^[a-f0-9]{64}$/i.test(secret)) return null;

  const day = timestamp.toISOString().slice(0, 10);
  const dailyKey = createHmac("sha256", Buffer.from(secret, "hex"))
    .update(day)
    .digest();

  return createHmac("sha256", dailyKey)
    .update(JSON.stringify([String(websiteId), ip, userAgent]))
    .digest("hex");
}
