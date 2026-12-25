import { Router, json } from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import Website from "../models/Website.js";
import PageView from "../models/PageView.js";

import { getVisitorId } from "../utils/visitor.js";
import { getTechnology } from "../utils/technology.js";

const router = Router();
const publicSegments = new Set([
  "home", "shop", "products", "product", "collections", "categories",
  "about", "contact", "cart", "wishlist", "checkout", "login", "register",
  "account", "orders", "profile", "reset-password", "search", "blog",
  "projects", "portfolio", "settings", "dashboard"
  ]);
publicSegments.add(":private");

function isSafePath(path) {
  if (path === "/") return true;
  const parts = path.split("/");
  return parts.shift() === "" && parts.length <= 8 && parts.every(part => publicSegments.has(part));
}

const eventSchema = z.strictObject({
  siteId: z.uuidv4(),
  path: z.string().max(200).refine(isSafePath),
  isEntry: z.boolean(),
  referrer: z.hostname().max(253).nullable(),
});

function getHostname(origin) {
  try {
    const url = new URL(origin);
    if (url.origin !== origin) return null;
    if (url.protocol === "https:") return url.hostname;
    if ((process.env.NODE_ENV || "development") === "development" &&
        url.protocol === "http:" && url.hostname.endsWith(".localhost")) {
      return url.hostname;
    }
  } catch {
    return null;
  }
  return null;
}

router.use(cors({ origin: "*", methods: ["POST"], allowedHeaders: ["Content-Type"] }));
router.use(rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: "draft-7", legacyHeaders: false }));

router.post("/", json({ limit: "2kb" }), async (req, res) => {
  if (!req.is("application/json")) return res.sendStatus(415);
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) return res.sendStatus(400);

  const { siteId, isEntry, referrer } = parsed.data;
  const domain = getHostname(req.get("Origin"));
  if (!domain) return res.sendStatus(403);
  if (referrer && (!isEntry || referrer.toLowerCase() === domain)) {
    return res.sendStatus(400);
  }

  const registered = await Website.exists({ trackingId: siteId, domain });
  if (!registered) return res.sendStatus(403);

  const timestamp = new Date();
  const userAgent = req.get("User-Agent") || "";
  const visitorId = getVisitorId(registered._id, req.ip, userAgent, timestamp);
  if (!visitorId) return res.sendStatus(503);

  const technology = getTechnology(userAgent);
  const stored = await Website.db.transaction(async (session) => {
    // Recheck ownership of the tracking ID and domain at write time.
    // Increment the version so even simultaneous views conflict with deletion.
    const update = await Website.updateOne(
      { _id: registered._id, trackingId: siteId, domain },
      { $max: { lastEventAt: timestamp }, $inc: { __v: 1 } },
      { session }
    );
    if (!update.matchedCount) return false;

    const view = new PageView({
      websiteId: registered._id,
      path: parsed.data.path,
      referrer: referrer?.toLowerCase() ?? null,
      isEntry,
      visitorId,
      ...technology,
      timestamp,
    });
    await view.save({ session });
    return true;
  });

  if (!stored) return res.sendStatus(403);
  return res.status(204).end();
});

export default router;
