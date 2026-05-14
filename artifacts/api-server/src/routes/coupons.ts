import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, couponsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/coupons", requireAuth, async (_req, res): Promise<void> => {
  const coupons = await db.select().from(couponsTable).orderBy(couponsTable.createdAt);
  res.json(coupons.map(c => ({
    ...c,
    value: parseFloat(c.value),
    minOrderAmount: c.minOrderAmount ? parseFloat(c.minOrderAmount) : null,
    expiresAt: c.expiresAt?.toISOString() ?? null,
    createdAt: c.createdAt.toISOString(),
  })));
});

router.post("/coupons", requireAuth, async (req, res): Promise<void> => {
  const { code, type, value, minOrderAmount, maxUses, active, description, expiresAt } = req.body;
  if (!code || !type || value === undefined) {
    res.status(400).json({ error: "code, type and value are required" });
    return;
  }
  const [coupon] = await db.insert(couponsTable).values({
    code: String(code).toUpperCase().trim(),
    type,
    value: String(value),
    minOrderAmount: minOrderAmount ? String(minOrderAmount) : null,
    maxUses: maxUses ? Number(maxUses) : null,
    active: active !== false,
    description: description ?? null,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
  }).returning();
  res.status(201).json({
    ...coupon,
    value: parseFloat(coupon.value),
    minOrderAmount: coupon.minOrderAmount ? parseFloat(coupon.minOrderAmount) : null,
    expiresAt: coupon.expiresAt?.toISOString() ?? null,
    createdAt: coupon.createdAt.toISOString(),
  });
});

router.get("/coupons/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.id, id));
  if (!coupon) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    ...coupon,
    value: parseFloat(coupon.value),
    minOrderAmount: coupon.minOrderAmount ? parseFloat(coupon.minOrderAmount) : null,
    expiresAt: coupon.expiresAt?.toISOString() ?? null,
    createdAt: coupon.createdAt.toISOString(),
  });
});

router.put("/coupons/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { code, type, value, minOrderAmount, maxUses, active, description, expiresAt } = req.body;
  const updateData: Record<string, unknown> = {};
  if (code !== undefined) updateData.code = String(code).toUpperCase().trim();
  if (type !== undefined) updateData.type = type;
  if (value !== undefined) updateData.value = String(value);
  if (minOrderAmount !== undefined) updateData.minOrderAmount = minOrderAmount ? String(minOrderAmount) : null;
  if (maxUses !== undefined) updateData.maxUses = maxUses ? Number(maxUses) : null;
  if (active !== undefined) updateData.active = active;
  if (description !== undefined) updateData.description = description;
  if (expiresAt !== undefined) updateData.expiresAt = expiresAt ? new Date(expiresAt) : null;
  const [coupon] = await db.update(couponsTable).set(updateData).where(eq(couponsTable.id, id)).returning();
  if (!coupon) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    ...coupon,
    value: parseFloat(coupon.value),
    minOrderAmount: coupon.minOrderAmount ? parseFloat(coupon.minOrderAmount) : null,
    expiresAt: coupon.expiresAt?.toISOString() ?? null,
    createdAt: coupon.createdAt.toISOString(),
  });
});

router.delete("/coupons/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(couponsTable).where(eq(couponsTable.id, id));
  res.sendStatus(204);
});

router.post("/coupons/validate", async (req, res): Promise<void> => {
  const { code, orderAmount } = req.body;
  if (!code) { res.status(400).json({ error: "code is required" }); return; }
  const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, String(code).toUpperCase().trim()));
  if (!coupon || !coupon.active) { res.status(404).json({ error: "Cupom inválido ou inativo" }); return; }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) { res.status(400).json({ error: "Cupom expirado" }); return; }
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) { res.status(400).json({ error: "Cupom atingiu limite de uso" }); return; }
  const minAmt = coupon.minOrderAmount ? parseFloat(coupon.minOrderAmount) : 0;
  if (orderAmount && parseFloat(orderAmount) < minAmt) {
    res.status(400).json({ error: `Pedido mínimo de R$ ${minAmt.toFixed(2)} para usar este cupom` });
    return;
  }
  res.json({ valid: true, coupon: { ...coupon, value: parseFloat(coupon.value), minOrderAmount: coupon.minOrderAmount ? parseFloat(coupon.minOrderAmount) : null } });
});

export default router;
