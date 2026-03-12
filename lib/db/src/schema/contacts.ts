import { pgTable, serial, text, boolean, timestamp, integer, numeric, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contactTypeEnum = pgEnum("contact_type", ["customer", "supplier"]);
export const entityTypeEnum = pgEnum("entity_type", ["individual", "company"]);
export const contactStatusEnum = pgEnum("contact_status", ["active", "inactive", "blocked"]);
export const taxRegimeEnum = pgEnum("tax_regime", ["foret", "real", "simplified"]);
export const salesModeEnum = pgEnum("sales_mode", ["cash", "credit"]);

export const contactsTable = pgTable("contacts", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  type: contactTypeEnum("type").notNull(),
  entityType: entityTypeEnum("entity_type").notNull().default("company"),
  companyName: text("company_name"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  legalForm: text("legal_form"),
  ice: text("ice"),
  ifNumber: text("if_number"),
  rc: text("rc"),
  patente: text("patente"),
  cin: text("cin"),
  email: text("email"),
  phone: text("phone"),
  mobile: text("mobile"),
  address: text("address"),
  city: text("city"),
  postalCode: text("postal_code"),
  region: text("region"),
  country: text("country").default("Maroc").notNull(),
  vatSubject: boolean("vat_subject").default(true).notNull(),
  taxRegime: taxRegimeEnum("tax_regime"),
  salesMode: salesModeEnum("sales_mode"),
  creditLimit: numeric("credit_limit", { precision: 15, scale: 2 }),
  currentBalance: numeric("current_balance", { precision: 15, scale: 2 }).default("0").notNull(),
  category: text("category"),
  paymentTermId: integer("payment_term_id"),
  status: contactStatusEnum("status").default("active").notNull(),
  notes: text("notes"),
  tags: text("tags").array().default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertContactSchema = createInsertSchema(contactsTable).omit({ id: true, code: true, createdAt: true, updatedAt: true });

export type Contact = typeof contactsTable.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
