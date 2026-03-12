import { Router } from "express";
import { db } from "@workspace/db";
import {
  companySettingsTable, currenciesTable, citiesTable,
  taxesTable, paymentTermsTable, unitsTable
} from "@workspace/db";
import { eq, ilike, count, desc } from "drizzle-orm";
import { contactsTable, usersTable } from "@workspace/db";

const router = Router();

// Company settings
router.get("/settings/company", async (_req, res) => {
  try {
    let [company] = await db.select().from(companySettingsTable).limit(1);
    if (!company) {
      [company] = await db.insert(companySettingsTable).values({
        name: "Mon Entreprise",
        country: "Maroc",
        timezone: "Africa/Casablanca",
        language: "fr",
      }).returning();
    }

    const currency = company.defaultCurrencyId
      ? await db.select({ code: currenciesTable.code }).from(currenciesTable).where(eq(currenciesTable.id, company.defaultCurrencyId)).then(r => r[0])
      : null;

    res.json({
      ...company,
      if_number: company.ifNumber,
      defaultCurrencyCode: currency?.code ?? null,
      updatedAt: company.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/settings/company", async (req, res) => {
  try {
    const body = req.body;
    const updates: any = { updatedAt: new Date() };
    const fields = [
      "name", "legalForm", "ice", "rc", "cnss", "patente",
      "address", "city", "postalCode", "region", "country",
      "phone", "fax", "email", "website", "defaultCurrencyId",
      "fiscalYearStart", "timezone", "language"
    ];
    for (const f of fields) {
      if (body[f] !== undefined) updates[f] = body[f];
    }
    if (body.if_number !== undefined) updates.ifNumber = body.if_number;

    let [company] = await db.select().from(companySettingsTable).limit(1);
    if (!company) {
      [company] = await db.insert(companySettingsTable).values({ name: body.name ?? "Mon Entreprise", ...updates }).returning();
    } else {
      [company] = await db.update(companySettingsTable).set(updates).where(eq(companySettingsTable.id, company.id)).returning();
    }

    res.json({
      ...company,
      if_number: company.ifNumber,
      defaultCurrencyCode: null,
      updatedAt: company.updatedAt.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Currencies
router.get("/settings/currencies", async (_req, res) => {
  try {
    const currencies = await db.select().from(currenciesTable).orderBy(currenciesTable.code);
    res.json(currencies.map(c => ({
      ...c,
      exchangeRate: parseFloat(c.exchangeRate),
      updatedAt: c.updatedAt.toISOString(),
    })));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/settings/currencies", async (req, res) => {
  try {
    const { code, name, symbol, exchangeRate = 1, isDefault = false, isActive = true, decimalPlaces = 2 } = req.body;
    const [currency] = await db.insert(currenciesTable).values({
      code, name, symbol,
      exchangeRate: String(exchangeRate),
      isDefault, isActive, decimalPlaces,
    }).returning();
    res.status(201).json({
      ...currency,
      exchangeRate: parseFloat(currency.exchangeRate),
      updatedAt: currency.updatedAt.toISOString(),
    });
  } catch (err: any) {
    if (err.code === "23505") res.status(409).json({ error: "Currency code already exists" });
    else res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/settings/currencies/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { code, name, symbol, exchangeRate, isDefault, isActive, decimalPlaces } = req.body;
    const updates: any = { updatedAt: new Date() };
    if (code !== undefined) updates.code = code;
    if (name !== undefined) updates.name = name;
    if (symbol !== undefined) updates.symbol = symbol;
    if (exchangeRate !== undefined) updates.exchangeRate = String(exchangeRate);
    if (isDefault !== undefined) updates.isDefault = isDefault;
    if (isActive !== undefined) updates.isActive = isActive;
    if (decimalPlaces !== undefined) updates.decimalPlaces = decimalPlaces;
    const [currency] = await db.update(currenciesTable).set(updates).where(eq(currenciesTable.id, id)).returning();
    if (!currency) return res.status(404).json({ error: "Not found" });
    res.json({
      ...currency,
      exchangeRate: parseFloat(currency.exchangeRate),
      updatedAt: currency.updatedAt.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/settings/currencies/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(currenciesTable).where(eq(currenciesTable.id, id));
  res.status(204).send();
});

// Cities
router.get("/settings/cities", async (req, res) => {
  try {
    const { search, region } = req.query as Record<string, string>;
    let query = db.select().from(citiesTable).$dynamic();
    const cities = await db.select().from(citiesTable).orderBy(citiesTable.name);
    const filtered = cities.filter(c => {
      if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (region && c.region !== region) return false;
      return true;
    });
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/settings/cities", async (req, res) => {
  try {
    const { name, region, postalCode, country = "Maroc", isActive = true } = req.body;
    const [city] = await db.insert(citiesTable).values({ name, region, postalCode, country, isActive }).returning();
    res.status(201).json(city);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/settings/cities/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [city] = await db.update(citiesTable).set(req.body).where(eq(citiesTable.id, id)).returning();
    if (!city) return res.status(404).json({ error: "Not found" });
    res.json(city);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/settings/cities/:id", async (req, res) => {
  await db.delete(citiesTable).where(eq(citiesTable.id, parseInt(req.params.id)));
  res.status(204).send();
});

// Taxes
router.get("/settings/taxes", async (_req, res) => {
  try {
    const taxes = await db.select().from(taxesTable).orderBy(taxesTable.code);
    res.json(taxes.map(t => ({ ...t, rate: parseFloat(t.rate) })));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/settings/taxes", async (req, res) => {
  try {
    const { name, code, rate, type, isActive = true, description } = req.body;
    const [tax] = await db.insert(taxesTable).values({ name, code, rate: String(rate), type, isActive, description }).returning();
    res.status(201).json({ ...tax, rate: parseFloat(tax.rate) });
  } catch (err: any) {
    if (err.code === "23505") res.status(409).json({ error: "Tax code already exists" });
    else res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/settings/taxes/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updates = { ...req.body };
    if (updates.rate !== undefined) updates.rate = String(updates.rate);
    const [tax] = await db.update(taxesTable).set(updates).where(eq(taxesTable.id, id)).returning();
    if (!tax) return res.status(404).json({ error: "Not found" });
    res.json({ ...tax, rate: parseFloat(tax.rate) });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/settings/taxes/:id", async (req, res) => {
  await db.delete(taxesTable).where(eq(taxesTable.id, parseInt(req.params.id)));
  res.status(204).send();
});

// Payment Terms
router.get("/settings/payment-terms", async (_req, res) => {
  try {
    const terms = await db.select().from(paymentTermsTable).orderBy(paymentTermsTable.daysNet);
    res.json(terms);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/settings/payment-terms", async (req, res) => {
  try {
    const { name, daysNet, description, isActive = true } = req.body;
    const [term] = await db.insert(paymentTermsTable).values({ name, daysNet, description, isActive }).returning();
    res.status(201).json(term);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/settings/payment-terms/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [term] = await db.update(paymentTermsTable).set(req.body).where(eq(paymentTermsTable.id, id)).returning();
    if (!term) return res.status(404).json({ error: "Not found" });
    res.json(term);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/settings/payment-terms/:id", async (req, res) => {
  await db.delete(paymentTermsTable).where(eq(paymentTermsTable.id, parseInt(req.params.id)));
  res.status(204).send();
});

// Units
router.get("/settings/units", async (_req, res) => {
  try {
    const units = await db.select().from(unitsTable).orderBy(unitsTable.name);
    res.json(units);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/settings/units", async (req, res) => {
  try {
    const { name, abbreviation, type, isActive = true } = req.body;
    const [unit] = await db.insert(unitsTable).values({ name, abbreviation, type, isActive }).returning();
    res.status(201).json(unit);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/settings/units/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [unit] = await db.update(unitsTable).set(req.body).where(eq(unitsTable.id, id)).returning();
    if (!unit) return res.status(404).json({ error: "Not found" });
    res.json(unit);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/settings/units/:id", async (req, res) => {
  await db.delete(unitsTable).where(eq(unitsTable.id, parseInt(req.params.id)));
  res.status(204).send();
});

// Dashboard stats
router.get("/dashboard/stats", async (_req, res) => {
  try {
    const [{ totalContacts }] = await db.select({ totalContacts: count() }).from(contactsTable);
    const [{ totalCustomers }] = await db.select({ totalCustomers: count() }).from(contactsTable).where(eq(contactsTable.type, "customer"));
    const [{ totalSuppliers }] = await db.select({ totalSuppliers: count() }).from(contactsTable).where(eq(contactsTable.type, "supplier"));
    const [{ totalUsers }] = await db.select({ totalUsers: count() }).from(usersTable);
    const [{ activeUsers }] = await db.select({ activeUsers: count() }).from(usersTable).where(eq(usersTable.isActive, true));

    const recentContacts = await db.select().from(contactsTable).orderBy(desc(contactsTable.createdAt)).limit(5);

    res.json({
      totalContacts,
      totalCustomers,
      totalSuppliers,
      totalUsers,
      activeUsers,
      recentContacts: recentContacts.map(c => ({
        ...c,
        if_number: c.ifNumber,
        currentBalance: parseFloat(c.currentBalance ?? "0"),
        creditLimit: c.creditLimit ? parseFloat(c.creditLimit) : null,
        tags: c.tags ?? [],
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
