import { pgTable, serial, text, integer, numeric, timestamp, date, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const salesOrderStatusEnum = pgEnum("sales_order_status", ["draft", "confirmed", "invoiced", "cancelled"]);

export const salesOrdersTable = pgTable("sales_orders", {
  id: serial("id").primaryKey(),
  number: text("number").notNull().unique(),
  date: date("date").notNull(),
  dueDate: date("due_date"),
  customerId: integer("customer_id").notNull(),
  status: salesOrderStatusEnum("status").default("draft").notNull(),
  notes: text("notes"),
  paymentTermId: integer("payment_term_id"),
  currencyId: integer("currency_id"),
  totalHT: numeric("total_ht", { precision: 15, scale: 2 }).default("0").notNull(),
  totalTax: numeric("total_tax", { precision: 15, scale: 2 }).default("0").notNull(),
  totalTTC: numeric("total_ttc", { precision: 15, scale: 2 }).default("0").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const salesOrderLinesTable = pgTable("sales_order_lines", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  productId: integer("product_id"),
  description: text("description"),
  qty: numeric("qty", { precision: 15, scale: 2 }).default("1").notNull(),
  unitPrice: numeric("unit_price", { precision: 15, scale: 2 }).default("0").notNull(),
  taxRate: numeric("tax_rate", { precision: 5, scale: 2 }).default("0").notNull(),
  subtotal: numeric("subtotal", { precision: 15, scale: 2 }).default("0").notNull(),
});

export const insertSalesOrderSchema = createInsertSchema(salesOrdersTable).omit({ id: true, number: true, createdAt: true, updatedAt: true });
export const insertSalesOrderLineSchema = createInsertSchema(salesOrderLinesTable).omit({ id: true });

export type SalesOrder = typeof salesOrdersTable.$inferSelect;
export type SalesOrderLine = typeof salesOrderLinesTable.$inferSelect;
export type InsertSalesOrder = z.infer<typeof insertSalesOrderSchema>;
export type InsertSalesOrderLine = z.infer<typeof insertSalesOrderLineSchema>;
