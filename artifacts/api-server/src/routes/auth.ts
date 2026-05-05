import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, adminsTable } from "@workspace/db";
import { LoginBody } from "@workspace/api-zod";
import { hashPassword, verifyPassword, generateToken, verifyToken } from "../lib/auth";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { username, password } = parsed.data;
  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.username, username));

  if (!admin || !verifyPassword(password, admin.passwordHash)) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = generateToken(admin.id, admin.username);
  res.json({
    token,
    user: { id: admin.id, username: admin.username, email: admin.email },
  });
});

router.post("/auth/logout", (_req, res): void => {
  res.json({ success: true });
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const adminPayload = (req as any).admin as { id: number; username: string };
  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.id, adminPayload.id));

  if (!admin) {
    res.status(401).json({ error: "Not found" });
    return;
  }

  res.json({ id: admin.id, username: admin.username, email: admin.email });
});

export default router;
