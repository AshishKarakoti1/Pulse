import User from "../models/User.js";
import { endUserSession } from "./session.js";

export async function requireAuth(req, res, next) {
  const userId = req.session.userId;
  const user = userId ? await User.findById(userId).select("name email sessionVersion") : null;

  if (!user || (req.session.sessionVersion ?? 0) !== user.sessionVersion) {
    // Sessions created before versioning belong to version zero.
    if (userId) await endUserSession(req, res);

    return res.status(401).json({
      success: false,
      code: "UNAUTHENTICATED",
      message: "Please sign in to continue.",
    });
  }

  req.user = { id: user.id, name: user.name, email: user.email };
  next();
}
