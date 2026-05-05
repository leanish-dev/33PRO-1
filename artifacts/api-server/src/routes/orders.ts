import { Router, type IRouter } from "express";
import { eq, sql, desc, and, type SQL } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, productsTable, customersTable } from "@workspace/db";
import { CreateOrderBody, UpdateOrderStatusBody, ListOrdersQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

function generateOrderNumber(): string {
  const now = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SAM-${now}-${rand}`;
}

async function buildOrderResponse(order: any) {
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  return {
    ...order,
    totalAmount: parseFloat(order.totalAmount),
    createdAt: order.createdAt?.toISOString() ?? new Date().toISOString(),
    updatedAt: order.updatedAt?.toISOString() ?? new Date().toISOString(),
    items: items.map(item => ({
      ...item,
      unitPrice: parseFloat(item.unitPrice),
      totalPrice: parseFloat(item.totalPrice),
    })),
  };
}

router.get("/orders/recent", requireAuth, async (_req, res): Promise<void> => {
  const orders = await db
    .select()
    .from(ordersTable)
    .orderBy(desc(ordersTable.createdAt))
    .limit(10);

  const result = await Promise.all(orders.map(buildOrderResponse));
  res.json(result);
});

router.get("/orders", requireAuth, async (req, res): Promise<void> => {
  const q = ListOrdersQueryParams.safeParse(req.query);
  if (!q.success) { res.status(400).json({ error: q.error.message }); return; }

  const { status, limit = 20, offset = 0 } = q.data;
  const conditions: SQL[] = [];
  if (status) conditions.push(eq(ordersTable.status, status));

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(ordersTable)
    .where(conditions.length ? and(...conditions) : undefined);

  const orders = await db
    .select()
    .from(ordersTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(ordersTable.createdAt))
    .limit(limit)
    .offset(offset);

  const items = await Promise.all(orders.map(buildOrderResponse));
  res.json({ orders: items, total, limit, offset });
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const { items, customerEmail, customerName, customerPhone, company, notes, type } = parsed.data;

  let totalAmount = 0;
  const enrichedItems: Array<{ productId: number; productName: string; quantity: number; unitPrice: number }> = [];

  for (const item of items) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    if (!product) { res.status(400).json({ error: `Product ${item.productId} not found` }); return; }
    const unitPrice = parseFloat(product.price);
    totalAmount += unitPrice * item.quantity;
    enrichedItems.push({ productId: item.productId, productName: product.name, quantity: item.quantity, unitPrice });
  }

  let customer = await db.select().from(customersTable).where(eq(customersTable.email, customerEmail)).then(r => r[0]);
  if (!customer) {
    const [c] = await db.insert(customersTable).values({
      name: customerName,
      email: customerEmail,
      phone: customerPhone ?? null,
      company: company ?? null,
    }).returning();
    customer = c;
  }

  const [order] = await db.insert(ordersTable).values({
    orderNumber: generateOrderNumber(),
    status: "pending",
    type: type || "quote",
    customerName,
    customerEmail,
    customerPhone: customerPhone ?? null,
    company: company ?? null,
    notes: notes ?? null,
    totalAmount: String(totalAmount),
    customerId: customer.id,
  }).returning();

  for (const item of enrichedItems) {
    await db.insert(orderItemsTable).values({
      orderId: order.id,
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: String(item.unitPrice),
      totalPrice: String(item.unitPrice * item.quantity),
    });
  }

  res.status(201).json(await buildOrderResponse(order));
});

router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
  if (!order) { res.status(404).json({ error: "Not found" }); return; }

  res.json(await buildOrderResponse(order));
});

router.put("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = UpdateOrderStatusBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [order] = await db.update(ordersTable).set({ status: parsed.data.status }).where(eq(ordersTable.id, id)).returning();
  if (!order) { res.status(404).json({ error: "Not found" }); return; }

  res.json(await buildOrderResponse(order));
});

export default router;
