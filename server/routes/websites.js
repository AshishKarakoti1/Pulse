import { getActiveVisitors, getTrafficReport } from "../services/analytics.js";
import { analyticsQuery } from "../validators/analytics.validator.js";
import PageView from "../models/PageView.js";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireTrustedRequest } from "../middleware/requireTrustedRequest.js";
import validate from "../middleware/validate.js";
import Website from "../models/Website.js";
import { websiteSchema } from "../validators/website.validator.js";

const router = Router();
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  keyGenerator: (req) => req.user.id,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    code: "TOO_MANY_REQUESTS",
    message: "Too many website requests. Try again later.",
  },
});

function websiteDetails({ id, name, domain, trackingId, lastEventAt = null }) {
  let status = "Waiting";
  if (lastEventAt) {
    const age = Date.now() - lastEventAt.getTime();
    status = age <= 24 * 60 * 60 * 1000 ? "Active" : "Inactive";
  }
  return { id, name, domain, trackingId, lastEventAt, status };
}

router.use(requireAuth);

router.get("/", async (req, res) => {
  const websites = await Website.find({ ownerId: req.user.id })
    .select("name domain trackingId lastEventAt")
    .sort({ createdAt: 1, _id: 1 });

  res.json({ success: true, websites: websites.map(websiteDetails) });
});

router.post("/", requireTrustedRequest, writeLimiter, validate(websiteSchema), async (req, res) => {
  const { name, domain } = req.body;
  try {
    const website = await Website.create({ ownerId: req.user.id, name, domain });
    res.status(201).json({ success: true, website: websiteDetails(website) });
  } catch (error) {
    if (error.code !== 11000 || !error.keyPattern?.domain) throw error;
    res.status(409).json({
      success: false,
      code: "DOMAIN_EXISTS",
      message: "This domain is already in your account.",
    });
  }
});

function missingWebsite(res) {
  return res.status(404).json({
    success: false, code: "WEBSITE_NOT_FOUND", message: "Website not found.",
  });
}

async function requireOwnedWebsite(req, res, next) {
  const { id } = req.params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return missingWebsite(res);

  const website = await Website.findOne({ _id: id, ownerId: req.user.id }).select("_id");
  if (!website) return missingWebsite(res);

  res.locals.websiteId = website._id;
  next();
}

router.get("/:id/analytics/active", requireOwnedWebsite, async (req, res) => {
  const activeVisitors = await getActiveVisitors(res.locals.websiteId);
  res.json({ success: true, activeVisitors });
});

router.get("/:id/analytics", validate(analyticsQuery, "query"), requireOwnedWebsite, async (req, res) => {
  const report = await getTrafficReport(res.locals.websiteId, res.locals.query);
  res.json({ success: true, report });
});

router.patch("/:id", requireTrustedRequest, writeLimiter, validate(websiteSchema), async (req, res) => {
  const { id } = req.params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return missingWebsite(res);

  const { name, domain } = req.body;
  try {
    const website = await Website.findOneAndUpdate(
      { _id: id, ownerId: req.user.id },
      { $set: { name, domain } },
      { returnDocument: "after", runValidators: true }
    );
    if (!website) return missingWebsite(res);
    res.json({ success: true, website: websiteDetails(website) });
  } catch (error) {
    if (error.code !== 11000 || !error.keyPattern?.domain) throw error;
    res.status(409).json({
      success: false,
      code: "DOMAIN_EXISTS",
      message: "This domain is already in your account.",
    });
  }
});

router.delete("/:id", requireTrustedRequest, writeLimiter, async (req, res) => {
  const { id } = req.params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return missingWebsite(res);

  // Roll back the website deletion if removing its analytics fails.
  const deleted = await Website.db.transaction(async (session) => {
    const website = await Website.findOneAndDelete(
      { _id: id, ownerId: req.user.id },
      { session }
    );
    if (!website) return false;

    await PageView.deleteMany({ websiteId: website._id }, { session });
    return true;
  });

  if (!deleted) return missingWebsite(res);
  res.json({ success: true });
});

export default router;
