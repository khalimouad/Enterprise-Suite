import { pgTable, serial, text, boolean, timestamp, integer, numeric, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const taxTypeEnum = pgEnum("tax_type", ["vat", "withholding", "other"]);
export const unitTypeEnum = pgEnum("unit_type", ["mass", "length", "volume", "quantity", "time", "other"]);

export const companySettingsTable = pgTable("company_settings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  legalForm: text("legal_form"),
  ice: text("ice"),
  ifNumber: text("if_number"),
  rc: text("rc"),
  cnss: text("cnss"),
  patente: text("patente"),
  address: text("address"),
  city: text("city"),
  postalCode: text("postal_code"),
  region: text("region"),
  country: text("country").default("Maroc").notNull(),
  phone: text("phone"),
  fax: text("fax"),
  email: text("email"),
  website: text("website"),
  logo: text("logo"),
  defaultCurrencyId: integer("default_currency_id"),
  fiscalYearStart: text("fiscal_year_start"),
  timezone: text("timezone").default("Africa/Casablanca"),
  language: text("language").default("fr"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const currenciesTable = pgTable("currencies", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  symbol: text("symbol").notNull(),
  exchangeRate: numeric("exchange_rate", { precision: 15, scale: 6 }).default("1").notNull(),
  isDefault: boolean("is_default").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  decimalPlaces: integer("decimal_places").default(2).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const citiesTable = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  region: text("region"),
  postalCode: text("postal_code"),
  country: text("country").default("Maroc").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

export const taxesTable = pgTable("taxes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  rate: numeric("rate", { precision: 5, scale: 2 }).notNull(),
  type: taxTypeEnum("type").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  description: text("description"),
});

export const paymentTermsTable = pgTable("payment_terms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  daysNet: integer("days_net").notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true).notNull(),
});

export const unitsTable = pgTable("units", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  abbreviation: text("abbreviation").notNull(),
  type: unitTypeEnum("type").notNull().default("quantity"),
  isActive: boolean("is_active").default(true).notNull(),
});

export const insertCompanySettingsSchema = createInsertSchema(companySettingsTable).omit({ id: true, updatedAt: true });
export const insertCurrencySchema = createInsertSchema(currenciesTable).omit({ id: true, updatedAt: true });
export const insertCitySchema = createInsertSchema(citiesTable).omit({ id: true });
export const insertTaxSchema = createInsertSchema(taxesTable).omit({ id: true });
export const insertPaymentTermSchema = createInsertSchema(paymentTermsTable).omit({ id: true });
export const insertUnitSchema = createInsertSchema(unitsTable).omit({ id: true });

export type CompanySettings = typeof companySettingsTable.$inferSelect;
export type Currency = typeof currenciesTable.$inferSelect;
export type City = typeof citiesTable.$inferSelect;
export type Tax = typeof taxesTable.$inferSelect;
export type PaymentTerm = typeof paymentTermsTable.$inferSelect;
export type Unit = typeof unitsTable.$inferSelect;
