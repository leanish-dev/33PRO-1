import { Router, type IRouter } from "express";
import { db, storeSettingsTable, paymentTransactionsTable, ordersTable, couponsTable } from "@workspace/db";
import { eq, and, gte, or, isNull, sql } from "drizzle-orm";

const router: IRouter = Router();

async function getPaymentSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(storeSettingsTable);
  const settings: Record<string, string> = {};
  for (const row of rows) settings[row.key] = row.value;
  return settings;
}

interface MpPaymentResponse {
  id: number;
  status: string;
  message?: string;
  point_of_interaction?: { transaction_data?: { qr_code?: string; qr_code_base64?: string } };
  transaction_details?: { external_resource_url?: string };
  barcode?: { content?: string };
  external_reference?: string;
}

interface MpPreferenceResponse {
  id: string;
  init_point: string;
  message?: string;
}

router.post("/checkout/payment", async (req, res): Promise<void> => {
  const { orderId, method, amount, customerName, customerEmail, customerCpf, description } = req.body as {
    orderId: number; method: string; amount: number;
    customerName?: string; customerEmail?: string; customerCpf?: string; description?: string;
  };

  if (!orderId || !method || !amount) {
    res.status(400).json({ error: "orderId, method, and amount are required" });
    return;
  }

  const settings = await getPaymentSettings();
  const useSandbox = settings["payment_mp_sandbox"] === "true";
  const mpAccessToken = useSandbox
    ? (settings["payment_mp_access_token_test"] || "")
    : (settings["payment_mp_access_token"] || "");
  const mpEnabled = settings["payment_mp_enabled"] === "true";
  const pixKey = settings["payment_pix_key"] || "11910609495";

  const finalAmount = parseFloat(String(amount));
  const cleanCpf = (customerCpf || "00000000000").replace(/\D/g, "");
  const firstName = customerName?.split(" ")[0] || "Cliente";
  const lastName = customerName?.split(" ").slice(1).join(" ") || "SAMORE";
  const email = customerEmail || "cliente@samore.com.br";

  if (method === "pix") {
    if (!mpEnabled || !mpAccessToken) {
      const pixQrCode = `00020126580014BR.GOV.BCB.PIX0136${pixKey}5204000053039865802BR5915SAMORE INDUSTRI6009SAO PAULO62070503***6304ABCD`;
      const tx = await db.insert(paymentTransactionsTable).values({
        orderId, gateway: "manual_pix", method: "pix",
        amount: String(finalAmount), currency: "BRL", status: "pending",
        pixQrCode, rawResponse: { message: "Manual PIX - configure Mercado Pago in admin settings" } as object,
      }).returning();
      res.json({ transactionId: tx[0].id, status: "pending", pixQrCode, pixQrCodeBase64: null });
      return;
    }
    try {
      const mpRes = await fetch("https://api.mercadopago.com/v1/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${mpAccessToken}`,
          "X-Idempotency-Key": `pix-${orderId}-${Date.now()}`,
        },
        body: JSON.stringify({
          transaction_amount: finalAmount,
          description: description || `Pedido #${orderId}`,
          payment_method_id: "pix",
          payer: { email, first_name: firstName, last_name: lastName, identification: { type: "CPF", number: cleanCpf } },
          date_of_expiration: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        }),
      });
      const mpData = await mpRes.json() as MpPaymentResponse;
      if (!mpRes.ok) throw new Error(mpData.message || "Erro ao criar pagamento PIX");
      const pixQrCode = mpData.point_of_interaction?.transaction_data?.qr_code || "";
      const pixQrBase64 = mpData.point_of_interaction?.transaction_data?.qr_code_base64 || "";
      const tx = await db.insert(paymentTransactionsTable).values({
        orderId, gateway: "mercadopago", method: "pix",
        gatewayPaymentId: String(mpData.id),
        amount: String(finalAmount), currency: "BRL",
        status: mpData.status || "pending",
        pixQrCode, pixQrCodeBase64: pixQrBase64,
        pixExpiration: new Date(Date.now() + 30 * 60 * 1000),
        rawResponse: mpData as object,
      }).returning();
      res.json({ transactionId: tx[0].id, gatewayPaymentId: mpData.id, status: mpData.status, pixQrCode, pixQrCodeBase64: pixQrBase64 });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao processar PIX";
      res.status(500).json({ error: msg });
    }
    return;
  }

  if (method === "boleto") {
    if (!mpEnabled || !mpAccessToken) {
      const tx = await db.insert(paymentTransactionsTable).values({
        orderId, gateway: "manual_boleto", method: "boleto",
        amount: String(finalAmount), currency: "BRL", status: "pending",
        rawResponse: { message: "Manual boleto - configure Mercado Pago in admin settings" } as object,
      }).returning();
      res.json({ transactionId: tx[0].id, status: "pending", boletoUrl: null, boletoBarcode: null });
      return;
    }
    try {
      const boletoAmount = Math.round(finalAmount * 0.95 * 100) / 100;
      const mpRes = await fetch("https://api.mercadopago.com/v1/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${mpAccessToken}`,
          "X-Idempotency-Key": `boleto-${orderId}-${Date.now()}`,
        },
        body: JSON.stringify({
          transaction_amount: boletoAmount,
          description: description || `Pedido #${orderId}`,
          payment_method_id: "bolbradesco",
          payer: { email, first_name: firstName, last_name: lastName, identification: { type: "CPF", number: cleanCpf } },
          date_of_expiration: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        }),
      });
      const mpData = await mpRes.json() as MpPaymentResponse;
      if (!mpRes.ok) throw new Error(mpData.message || "Erro ao criar boleto");
      const boletoUrl = mpData.transaction_details?.external_resource_url || "";
      const boletoBarcode = mpData.barcode?.content || "";
      const tx = await db.insert(paymentTransactionsTable).values({
        orderId, gateway: "mercadopago", method: "boleto",
        gatewayPaymentId: String(mpData.id),
        amount: String(boletoAmount), currency: "BRL",
        status: mpData.status || "pending",
        boletoUrl, boletoBarcode,
        rawResponse: mpData as object,
      }).returning();
      res.json({ transactionId: tx[0].id, status: mpData.status, boletoUrl, boletoBarcode });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao gerar boleto";
      res.status(500).json({ error: msg });
    }
    return;
  }

  if (method === "credit_card") {
    if (!mpEnabled || !mpAccessToken) {
      res.json({ status: "pending", checkoutUrl: null, message: "Configure o Mercado Pago no painel admin." });
      return;
    }
    try {
      const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId));
      const baseUrl = process.env.APP_URL || process.env.REPLIT_DEV_DOMAIN
        ? `https://${process.env.REPLIT_DEV_DOMAIN}`
        : "";
      const mpRes = await fetch("https://api.mercadopago.com/checkout/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${mpAccessToken}` },
        body: JSON.stringify({
          items: [{ title: description || `Pedido #${orderId}`, quantity: 1, unit_price: finalAmount, currency_id: "BRL" }],
          payer: { email },
          external_reference: String(orderId),
          payment_methods: { installments: 12 },
          auto_return: "approved",
          back_urls: {
            success: `${baseUrl}/checkout/success?order=${order?.orderNumber || orderId}`,
            failure: `${baseUrl}/cart`,
            pending: `${baseUrl}/checkout/success?order=${order?.orderNumber || orderId}&status=pending`,
          },
        }),
      });
      const mpData = await mpRes.json() as MpPreferenceResponse;
      if (!mpRes.ok) throw new Error(mpData.message || "Erro ao criar preferência de pagamento");
      const tx = await db.insert(paymentTransactionsTable).values({
        orderId, gateway: "mercadopago", method: "credit_card",
        gatewayPaymentId: mpData.id,
        amount: String(finalAmount), currency: "BRL", status: "pending",
        checkoutUrl: mpData.init_point,
        rawResponse: mpData as object,
      }).returning();
      res.json({ transactionId: tx[0].id, checkoutUrl: mpData.init_point, status: "pending" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao criar checkout";
      res.status(500).json({ error: msg });
    }
    return;
  }

  res.status(400).json({ error: "Método inválido. Use: pix, boleto, credit_card" });
});

router.post("/checkout/webhook/mercadopago", async (req, res): Promise<void> => {
  const { type, data } = req.body as { type?: string; data?: { id?: string } };
  if (type === "payment" && data?.id) {
    const settings = await getPaymentSettings();
    const useSandbox = settings["payment_mp_sandbox"] === "true";
    const mpAccessToken = useSandbox
      ? (settings["payment_mp_access_token_test"] || "")
      : (settings["payment_mp_access_token"] || "");
    if (mpAccessToken) {
      try {
        const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${data.id}`, {
          headers: { "Authorization": `Bearer ${mpAccessToken}` },
        });
        const payment = await mpRes.json() as MpPaymentResponse;
        await db.update(paymentTransactionsTable)
          .set({ status: payment.status, rawResponse: payment as object, updatedAt: new Date() })
          .where(eq(paymentTransactionsTable.gatewayPaymentId, String(data.id)));
        if (payment.status === "approved" && payment.external_reference) {
          await db.update(ordersTable)
            .set({ status: "confirmed" })
            .where(eq(ordersTable.id, parseInt(payment.external_reference)));
        }
      } catch (err: unknown) {
        req.log?.error({ err }, "Webhook processing error");
      }
    }
  }
  res.status(200).json({ received: true });
});

router.post("/coupons/validate", async (req, res): Promise<void> => {
  const { code, orderAmount } = req.body as { code?: string; orderAmount?: number };
  if (!code) { res.status(400).json({ error: "code is required" }); return; }
  try {
    const now = new Date();
    const [coupon] = await db.select().from(couponsTable).where(
      and(
        eq(couponsTable.code, code.toUpperCase()),
        eq(couponsTable.active, true),
        or(isNull(couponsTable.expiresAt), gte(couponsTable.expiresAt!, now)),
      )
    );
    if (!coupon) { res.json({ valid: false, message: "Cupom inválido ou expirado" }); return; }
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      res.json({ valid: false, message: "Cupom esgotado" }); return;
    }
    const minAmount = coupon.minOrderAmount ? parseFloat(String(coupon.minOrderAmount)) : 0;
    if (minAmount > 0 && (orderAmount || 0) < minAmount) {
      res.json({ valid: false, message: `Pedido mínimo de ${minAmount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} para este cupom` }); return;
    }
    res.json({ valid: true, type: coupon.type, value: parseFloat(String(coupon.value)), description: coupon.description });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erro ao validar cupom";
    res.status(500).json({ error: msg });
  }
});

export default router;
