import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const prefix = ["scrypt", options.N, options.r, options.p].join("$");

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, 64, options);
  return [prefix, salt.toString("hex"), key.toString("hex")].join("$");
}

export async function verifyPassword(password, storedHash) {
  const parts = typeof storedHash === "string" ? storedHash.split("$") : [];
  const valid = parts.length === 6 && parts.slice(0, 4).join("$") === prefix
    && /^[a-f0-9]{32}$/.test(parts[4]) && /^[a-f0-9]{128}$/.test(parts[5]);

  // Do the same expensive work even if the account does not exist.
  const salt = valid ? Buffer.from(parts[4], "hex") : Buffer.alloc(16);
  const expected = valid ? Buffer.from(parts[5], "hex") : Buffer.alloc(64);
  const actual = await deriveKey(password, salt, 64, options);
  return timingSafeEqual(actual, expected) && valid;
}
