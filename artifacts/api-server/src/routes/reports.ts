import { Router, type IRouter } from "express";
import { sql, gte, and, eq } from "drizzle-orm";
import { db, ordersTable, productsTable, customersTable, orderItemsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/reports/financial", requireAuth, async (req, res): Promise<void> => {
  const { period = "30" } = req.query;
  const days = parseInt(String(period), 10) || 30;

  const since = new Date();
  since.setDate(since.getDate() - days);

  const [current] = await db.select({
    revenue: sql<string>`coalesce(sum(total_amount), 0)::text`,
    orders: sql<number>`count(*)::int`,
  }).from(ordersTable).where(gte(ordersTable.createdAt, since));

  const prevSince = new Date(since);
  prevSince.setDate(prevSince.getDate() - days);
  const [prev] = await db.select({
    revenue: sql<string>`coalesce(sum(total_amount), 0)::text`,
    orders: sql<number>`count(*)::int`,
  }).from(ordersTable).where(and(gte(ordersTable.createdAt, prevSince), sql`created_at < ${since}`));

  const dailyRows = await db.execute(sql`
    SELECT 
      date_trunc('day', created_at)::date::text as date,
      count(*)::int as orders,
      coalesce(sum(total_amount), 0)::float as revenue
    FROM orders
    WHERE created_at >= ${since}
    GROUP BY date_trunc('day', created_at)
    ORDER BY date_trunc('day', created_at)
  `);

  const statusRows = await db.execute(sql`
    SELECT status, count(*)::int as count, coalesce(sum(total_amount), 0)::float as revenue
    FROM orders
    WHERE created_at >= ${since}
    GROUP BY status
  `);

  const topProductsRows = await db.execute(sql`
    SELECT 
      oi.product_name as name,
      sum(oi.quantity)::int as qty,
      sum(oi.total_price)::float as revenue
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.created_at >= ${since}
    GROUP BY oi.product_name
    ORDER BY revenue DESC
    LIMIT 10
  `);

  const currentRevenue = parseFloat(current.revenue ?? "0");
  const prevRevenue = parseFloat(prev.revenue ?? "0");
  const currentOrders = current.orders ?? 0;
  const prevOrders = prev.orders ?? 0;
  const avgTicket = currentOrders > 0 ? currentRevenue / currentOrders : 0;
  const prevAvgTicket = prevOrders > 0 ? prevRevenue / prevOrders : 0;

  res.json({
    period: days,
    revenue: currentRevenue,
    revenueGrowth: prevRevenue > 0 ? ((currentRevenue - prevRevenue) / prevRevenue) * 100 : 0,
    orders: currentOrders,
    ordersGrowth: prevOrders > 0 ? ((currentOrders - prevOrders) / prevOrders) * 100 : 0,
    avgTicket,
    avgTicketGrowth: prevAvgTicket > 0 ? ((avgTicket - prevAvgTicket) / prevAvgTicket) * 100 : 0,
    daily: (dailyRows.rows as any[]),
    byStatus: (statusRows.rows as any[]),
    topProducts: (topProductsRows.rows as any[]),
  });
});

router.get("/reports/stock", requireAuth, async (_req, res): Promise<void> => {
  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(productsTable);
  const [{ outOfStock }] = await db.select({ outOfStock: sql<number>`count(*)::int` }).from(productsTable).where(eq(productsTable.stock, 0));
  const [{ lowStock }] = await db.select({ lowStock: sql<number>`count(*)::int` }).from(productsTable).where(sql`stock > 0 AND stock <= 5`);
  const [{ totalValue }] = await db.select({ totalValue: sql<string>`coalesce(sum(price::numeric * stock), 0)::text` }).from(productsTable);

  const byCategoryRows = await db.execute(sql`
    SELECT c.name as category, count(p.id)::int as products, coalesce(sum(p.stock), 0)::int as stock
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    GROUP BY c.name
    ORDER BY stock DESC
  `);

  const criticalRows = await db.select().from(productsTable).where(sql`stock <= 5`).orderBy(productsTable.stock).limit(20);

  res.json({
    total,
    outOfStock,
    lowStock,
    totalValue: parseFloat(totalValue ?? "0"),
    byCategory: byCategoryRows.rows,
    critical: criticalRows.map(p => ({
      ...p,
      price: parseFloat(p.price),
      createdAt: p.createdAt.toISOString(),
    })),
  });
});

router.get("/reports/customers", requireAuth, async (_req, res): Promise<void> => {
  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(customersTable);

  const newLast30 = await db.execute(sql`
    SELECT count(*)::int as count FROM customers 
    WHERE created_at >= now() - interval '30 days'
  `);

  const topCustomers = await db.execute(sql`
    SELECT 
      c.name, c.email,
      count(o.id)::int as orders,
      coalesce(sum(o.total_amount), 0)::float as spent
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id
    GROUP BY c.id, c.name, c.email
    ORDER BY spent DESC
    LIMIT 10
  `);

  res.json({
    total,
    newLast30: (newLast30.rows[0] as any)?.count ?? 0,
    topCustomers: topCustomers.rows,
  });
});

export default router;
