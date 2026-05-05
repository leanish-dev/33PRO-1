import { Router, type IRouter } from "express";
import { eq, sql, ilike, and, type SQL } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { CreateProductBody, UpdateProductBody, ListProductsQueryParams, GetProductParams, DeleteProductParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

async function buildProductResponse(product: any, category: any) {
  return {
    ...product,
    price: parseFloat(product.price),
    comparePrice: product.comparePrice ? parseFloat(product.comparePrice) : null,
    images: product.images ?? [],
    category: category ? { ...category, productCount: 0 } : null,
    createdAt: product.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db
    .select({ product: productsTable, category: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(and(eq(productsTable.featured, true), eq(productsTable.active, true)))
    .limit(8);

  const result = await Promise.all(products.map(r => buildProductResponse(r.product, r.category)));
  res.json(result);
});

router.get("/products", async (req, res): Promise<void> => {
  const q = ListProductsQueryParams.safeParse(req.query);
  if (!q.success) { res.status(400).json({ error: q.error.message }); return; }

  const { categoryId, featured, search, limit = 20, offset = 0 } = q.data;

  const conditions: SQL[] = [eq(productsTable.active, true)];
  if (categoryId != null) conditions.push(eq(productsTable.categoryId, categoryId));
  if (featured != null) conditions.push(eq(productsTable.featured, featured));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(productsTable)
    .where(and(...conditions));

  const products = await db
    .select({ product: productsTable, category: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(and(...conditions))
    .limit(limit)
    .offset(offset);

  const items = await Promise.all(products.map(r => buildProductResponse(r.product, r.category)));
  res.json({ products: items, total, limit, offset });
});

router.post("/products", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const data = {
    ...parsed.data,
    price: String(parsed.data.price),
    comparePrice: parsed.data.comparePrice != null ? String(parsed.data.comparePrice) : null,
    images: parsed.data.images ?? [],
  };
  const [product] = await db.insert(productsTable).values(data).returning();

  let category = null;
  if (product.categoryId) {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId));
    category = cat ?? null;
  }
  res.status(201).json(await buildProductResponse(product, category));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [row] = await db
    .select({ product: productsTable, category: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, id));

  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await buildProductResponse(row.product, row.category));
});

router.put("/products/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const data = {
    ...parsed.data,
    price: String(parsed.data.price),
    comparePrice: parsed.data.comparePrice != null ? String(parsed.data.comparePrice) : null,
    images: parsed.data.images ?? [],
  };
  const [product] = await db.update(productsTable).set(data).where(eq(productsTable.id, id)).returning();
  if (!product) { res.status(404).json({ error: "Not found" }); return; }

  let category = null;
  if (product.categoryId) {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId));
    category = cat ?? null;
  }
  res.json(await buildProductResponse(product, category));
});

router.delete("/products/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.sendStatus(204);
});

export default router;
