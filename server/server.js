import trackRoutes from "./routes/track.js";
import websiteRoutes from "./routes/websites.js";
import { createSessionMiddleware } from "./middleware/session.js";
import authRoutes from "./routes/auth.js";
import express from "express";
import mongoose from "mongoose";
import connectDB from "./config/db.js";

import User from "./models/User.js";
import Website from "./models/Website.js";
import PageView from "./models/PageView.js";

import {
  securityHeaders,
  corsOptions,
  apiLimiter,
} from "./middleware/security.js";

import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

app.disable("x-powered-by");

app.use(securityHeaders);
app.use("/api/track", trackRoutes);
app.use(corsOptions);
app.use(["/api/auth", "/api/websites"], (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use("/api", apiLimiter);

app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Pulse API is running",
  });
});

app.get("/api/ready", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new Error("Database unavailable");
    }

    await mongoose.connection.db.command({ ping: 1 });

    return res.status(200).json({
      success: true,
      message: "Pulse API is ready",
    });
  } catch {
    return res.status(503).json({
      success: false,
      code: "DATABASE_UNAVAILABLE",
      message: "Database is temporarily unavailable",
    });
  }
});

const startServer = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.init(),
      Website.init(),
      PageView.init(),
    ]);

    console.log("Database models initialized");

    // Production assumes one trusted reverse proxy in front of Express.
    if (NODE_ENV === "production") app.set("trust proxy", 1);
    const session = createSessionMiddleware();
    app.use("/api/auth", session, authRoutes);
    app.use("/api/websites", session, websiteRoutes);
    app.use(notFound);
    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log(`Pulse API running on http://localhost:${PORT}`);
      console.log(`Environment: ${NODE_ENV}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.code || error.name);
    process.exit(1);
  }
};

startServer();