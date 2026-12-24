import { requireAuth } from "../middleware/requireAuth.js";
import { endUserSession, startUserSession } from "../middleware/session.js";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import User from "../models/User.js";
import validate from "../middleware/validate.js";
import { registerSchema, loginSchema, profileSchema, passwordSchema } from "../validators/auth.validator.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

const router = Router();

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    code: "TOO_MANY_REQUESTS",
    message: "Too many registration attempts. Try again later.",
  },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    code: "TOO_MANY_REQUESTS",
    message: "Too many login attempts. Try again later.",
  },
});

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => req.user.id,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    code: "TOO_MANY_REQUESTS",
    message: "Too many password change attempts. Please try again later.",
  },
});

function requireTrustedRequest(req, res, next) {
  const origin = req.get("Origin");
  if (!origin || origin !== process.env.CLIENT_URL || req.get("X-Pulse-Request") !== "1") {
    return res.status(403).json({
      success: false,
      code: "FORBIDDEN",
      message: "Request rejected",
    });
  }

  if (!req.is("application/json")) {
    return res.status(415).json({
      success: false,
      code: "UNSUPPORTED_MEDIA_TYPE",
      message: "Send a JSON request",
    });
  }

  next();
}

async function register(req, res) {
  const { name, email, password } = req.body;
  const passwordHash = await hashPassword(password);

  let user;
  try {
    user = await User.create({ name, email, passwordHash });
  } catch (error) {
    // The unique email index also handles simultaneous registrations.
    if (error.code !== 11000) throw error;
    return res.status(409).json({
      success: false,
      code: "REGISTRATION_CONFLICT",
      message: "Unable to register with these details. Try signing in.",
    });
  }

  try {
    await startUserSession(req, user);
  } catch {
    req.session = null;
    return res.status(503).json({
      success: false,
      code: "SESSION_START_FAILED",
      message: "Account created. Please sign in again later.",
    });
  }

  return res.status(201).json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  const matches = await verifyPassword(password, user?.passwordHash);

  if (!user || !matches) {
    return res.status(401).json({
      success: false,
      code: "INVALID_CREDENTIALS",
      message: "Invalid email or password.",
    });
  }

  try {
    await startUserSession(req, user);
  } catch {
    req.session = null;
    return res.status(503).json({
      success: false,
      code: "SESSION_START_FAILED",
      message: "Could not start a session. Please try again later.",
    });
  }

  return res.status(200).json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

router.post("/login", requireTrustedRequest, loginLimiter, validate(loginSchema), login);
router.post("/register", requireTrustedRequest, registerLimiter, validate(registerSchema), register);

router.get("/me", requireAuth, (req, res) => {
  res.json({ success: true, user: req.user });
});

router.patch(
  "/profile",
  requireTrustedRequest,
  requireAuth,
  validate(profileSchema),
  async (req, res) => {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { name: req.body.name } },
      { returnDocument: "after", runValidators: true }
    ).select("name email");

    if (!user) {
      await endUserSession(req, res);
      return res.status(401).json({
        success: false,
        code: "UNAUTHENTICATED",
        message: "Please sign in to continue.",
      });
    }

    res.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email },
    });
  }
);

router.patch(
  "/password",
  requireTrustedRequest,
  requireAuth,
  passwordLimiter,
  validate(passwordSchema),
  async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select("+passwordHash");
    if (!user || user.sessionVersion !== (req.session.sessionVersion ?? 0)) {
      await endUserSession(req, res);
      return res.status(401).json({
        success: false,
        code: "UNAUTHENTICATED",
        message: "Please sign in to continue.",
      });
    }

    if (!(await verifyPassword(currentPassword, user.passwordHash))) {
      return res.status(400).json({
        success: false,
        code: "INCORRECT_PASSWORD",
        message: "Current password is incorrect.",
      });
    }

    if (newPassword === currentPassword) {
      return res.status(400).json({
        success: false,
        code: "PASSWORD_REUSED",
        message: "Choose a different password.",
      });
    }

    // Only update if the password we just verified is still current.
    const passwordHash = await hashPassword(newPassword);
    const updated = await User.findOneAndUpdate(
      { _id: user.id, passwordHash: user.passwordHash },
      { $set: { passwordHash }, $inc: { sessionVersion: 1 } },
      { returnDocument: "after", runValidators: true }
    ).select("sessionVersion");

    if (!updated) {
      await endUserSession(req, res);
      return res.status(401).json({
        success: false,
        code: "UNAUTHENTICATED",
        message: "Please sign in again.",
      });
    }

    try {
      await startUserSession(req, updated);
    } catch {
      req.session = null;
      return res.status(503).json({
        success: false,
        code: "SESSION_START_FAILED",
        message: "Password changed. Sign in again with your new password.",
      });
    }

    res.json({ success: true, message: "Password changed successfully." });
  }
);

router.post("/logout", requireTrustedRequest, async (req, res) => {
  await endUserSession(req, res);
  res.json({ success: true, message: "Signed out successfully." });
});

export default router;
