import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, storeSettingsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

const DEFAULT_SETTINGS: Record<string, string> = {
  store_name: "33 PRO Variedades",
  store_email: "contato@samore.com.br",
  store_phone: "(11) 91060-9495",
  store_whatsapp: "5511910609495",
  store_address: "São Paulo, SP — Brasil",
  store_cnpj: "",
  store_description: "Soluções industriais de alta performance.",
  store_logo_url: "/logo-33pro.png",
  seo_title: "33 PRO Variedades | Soluções Industriais",
  seo_description: "Produtos industriais de alta performance: adesivos, trava-roscas, fixadores e pasta desengraxante.",
  seo_keywords: "adesivo industrial, trava rosca, fixador, pasta gel desengraxante",
  shipping_free_above: "0",
  order_min_amount: "0",
  maintenance_mode: "false",
};

router.get("/settings", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db.select().from(storeSettingsTable);
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  res.json(settings);
});

router.put("/settings", requireAuth, async (req, res): Promise<void> => {
  const updates = req.body as Record<string, string>;
  if (typeof updates !== "object" || Array.isArray(updates)) {
    res.status(400).json({ error: "Body must be an object of key-value pairs" });
    return;
  }
  for (const [key, value] of Object.entries(updates)) {
    const existing = await db.select().from(storeSettingsTable).where(eq(storeSettingsTable.key, key));
    if (existing.length > 0) {
      await db.update(storeSettingsTable).set({ value: String(value) }).where(eq(storeSettingsTable.key, key));
    } else {
      await db.insert(storeSettingsTable).values({ key, value: String(value) });
    }
  }
  const rows = await db.select().from(storeSettingsTable);
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  res.json(settings);
});

export default router;
