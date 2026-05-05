import { Router, type IRouter } from "express";
import { eq, sql, ilike, and, type SQL } from "drizzle-orm";
import { db, customersTable, ordersTable } from "@workspace/db";
import { ListCustomersQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

async function buildCustomerResponse(customer: any) {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(ordersTable)
    .where(eq(ordersTable.customerId, customer.id));

  const [{ total }] = await db
    .select({ total: sql<string>`coalesce(sum(total_amount), 0)::text` })
    .from(ordersTable)
    .where(eq(ordersTable.customerId, customer.id));

  return {
    ...customer,
    totalOrders: count ?? 0,
    totalSpent: parseFloat(total ?? "0"),
    createdAt: customer.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

router.get("/customers", requireAuth, async (req, res): Promise<void> => {
  const q = ListCustomersQueryParams.safeParse(req.query);
  if (!q.success) { res.status(400).json({ error: q.error.message }); return; }

  const { search, limit = 20, offset = 0 } = q.data;
  const conditions: SQL[] = [];
  if (search) conditions.push(ilike(customersTable.name, `%${search}%`));

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(customersTable)
    .where(conditions.length ? and(...conditions) : undefined);

  const customers = await db
    .select()
    .from(customersTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .limit(limit)
    .offset(offset);

  const items = await Promise.all(customers.map(buildCustomerResponse));
  res.json({ customers: items, total, limit, offset });
});

router.get("/customers/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, id));
  if (!customer) { res.status(404).json({ error: "Not found" }); return; }

  res.json(await buildCustomerResponse(customer));
});

export default router;
