import { pgTable, text, serial, integer, numeric, timestamp, jsonb } from "drizzle-orm/pg-core";
import { ordersTable } from "./orders";

export const paymentTransactionsTable = pgTable("payment_transactions", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => ordersTable.id),
  gateway: text("gateway").notNull(),
  gatewayPaymentId: text("gateway_payment_id"),
  status: text("status").notNull().default("pending"),
  method: text("method").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("BRL"),
  pixQrCode: text("pix_qr_code"),
  pixQrCodeBase64: text("pix_qr_code_base64"),
  pixExpiration: timestamp("pix_expiration", { withTimezone: true }),
  boletoUrl: text("boleto_url"),
  boletoBarcode: text("boleto_barcode"),
  checkoutUrl: text("checkout_url"),
  rawResponse: jsonb("raw_response"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type PaymentTransaction = typeof paymentTransactionsTable.$inferSelect;
