import session from "express-session";
import MongoStore from "connect-mongo";
import mongoose from "mongoose";
import { promisify } from "node:util";

const cookieName = "pulse_session";
const production = process.env.NODE_ENV === "production";
const cookieOptions = {
  path: "/",
  httpOnly: true,
  secure: production,
  sameSite: production ? "none" : "lax",
};

export function createSessionMiddleware() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short");
  }

  return session({
    name: cookieName,
    secret,
    store: MongoStore.create({
      client: mongoose.connection.getClient(),
      dbName: mongoose.connection.name,
      autoRemove: "native",
    }),
    saveUninitialized: false,
    resave: false,
    cookie: {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  });
}

export async function startUserSession(req, user) {
  await promisify(req.session.regenerate).call(req.session);
  req.session.userId = user.id;
  req.session.sessionVersion = user.sessionVersion;
  await promisify(req.session.save).call(req.session);
}

export async function endUserSession(req, res) {
  await promisify(req.session.destroy).call(req.session);
  res.clearCookie(cookieName, cookieOptions);
}
