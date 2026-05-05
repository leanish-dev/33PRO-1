import crypto from "crypto";

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "samore_salt_2024").digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export function generateToken(adminId: number, username: string): string {
  const payload = JSON.stringify({ id: adminId, username, iat: Date.now() });
  const token = Buffer.from(payload).toString("base64url");
  const sig = crypto.createHmac("sha256", "samore_jwt_secret_2024").update(token).digest("hex");
  return `${token}.${sig}`;
}

export function verifyToken(token: string): { id: number; username: string } | null {
  try {
    const [payload, sig] = token.split(".");
    if (!payload || !sig) return null;
    const expectedSig = crypto.createHmac("sha256", "samore_jwt_secret_2024").update(payload).digest("hex");
    if (sig !== expectedSig) return null;
    return JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    return null;
  }
}
