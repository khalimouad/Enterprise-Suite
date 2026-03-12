import { pgTable, serial, text, boolean, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  categoryId: integer("category_id"),
  unitId: integer("unit_id"),
  salePrice: numeric("sale_price", { precision: 15, scale: 2 }).default("0").notNull(),
  purchasePrice: numeric("purchase_price", { precision: 15, scale: 2 }).default("0").notNull(),
  taxId: integer("tax_id"),
  minStock: integer("min_stock").default(0).notNull(),
  stockQty: integer("stock_qty").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true });
export type Product = typeof productsTable.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
