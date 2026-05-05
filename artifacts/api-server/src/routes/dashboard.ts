import { Router, type IRouter } from "express";
import { eq, sql, desc, lte } from "drizzle-orm";
import { db, ordersTable, productsTable, customersTable, orderItemsTable, categoriesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/dashboard/stats", requireAuth, async (_req, res): Promise<void> => {
  const [orderStats] = await db.select({
    total: sql<number>`count(*)::int`,
    revenue: sql<string>`coalesce(sum(total_amount), 0)::text`,
  }).from(ordersTable);

  const [{ productCount }] = await db.select({ productCount: sql<number>`count(*)::int` }).from(productsTable);
  const [{ customerCount }] = await db.select({ customerCount: sql<number>`count(*)::int` }).from(customersTable);

  const [{ pendingCount }] = await db
    .select({ pendingCount: sql<number>`count(*)::int` })
    .from(ordersTable)
    .where(eq(ordersTable.status, "pending"));

  const [{ lowCount }] = await db
    .select({ lowCount: sql<number>`count(*)::int` })
    .from(productsTable)
    .where(lte(productsTable.stock, 5));

  const monthlyRows = await db.execute(sql`
    SELECT 
      to_char(date_trunc('month', created_at), 'Mon') as month,
      count(*)::int as orders,
      coalesce(sum(total_amount), 0)::float as revenue
    FROM orders
    WHERE created_at > now() - interval '6 months'
    GROUP BY date_trunc('month', created_at)
    ORDER BY date_trunc('month', created_at)
  `);

  const statusRows = await db.execute(sql`
    SELECT status, count(*)::int as count
    FROM orders
    GROUP BY status
  `);

  res.json({
    totalOrders: orderStats.total ?? 0,
    totalRevenue: parseFloat(orderStats.revenue ?? "0"),
    totalProducts: productCount ?? 0,
    totalCustomers: customerCount ?? 0,
    pendingOrders: pendingCount ?? 0,
    lowStockCount: lowCount ?? 0,
    monthlyRevenue: (monthlyRows.rows as any[]).map(r => ({
      month: r.month,
      revenue: parseFloat(r.revenue),
      orders: r.orders,
    })),
    ordersByStatus: (statusRows.rows as any[]).map(r => ({
      status: r.status,
      count: r.count,
    })),
  });
});

router.get("/dashboard/top-products", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db.execute(sql`
    SELECT 
      oi.product_id as "productId",
      oi.product_name as "productName",
      sum(oi.quantity)::int as "totalSold",
      sum(oi.total_price)::float as "totalRevenue"
    FROM order_items oi
    GROUP BY oi.product_id, oi.product_name
    ORDER BY "totalSold" DESC
    LIMIT 5
  `);

  res.json(rows.rows);
});

router.get("/dashboard/low-stock", requireAuth, async (_req, res): Promise<void> => {
  const products = await db
    .select({ product: productsTable, category: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(lte(productsTable.stock, 10))
    .orderBy(productsTable.stock)
    .limit(10);

  const result = products.map(r => ({
    ...r.product,
    price: parseFloat(r.product.price),
    comparePrice: r.product.comparePrice ? parseFloat(r.product.comparePrice) : null,
    images: r.product.images ?? [],
    category: r.category ? { ...r.category, productCount: 0 } : null,
    createdAt: r.product.createdAt?.toISOString() ?? new Date().toISOString(),
  }));
  res.json(result);
});

export default router;
