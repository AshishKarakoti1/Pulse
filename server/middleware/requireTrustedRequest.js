export function requireTrustedRequest(req, res, next) {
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
