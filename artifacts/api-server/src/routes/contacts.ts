import { Router } from "express";
import { db } from "@workspace/db";
import { contactsTable } from "@workspace/db";
import { eq, ilike, or, count, desc, and, sql } from "drizzle-orm";

const router = Router();

function serializeContact(c: any) {
  return {
    ...c,
    if_number: c.ifNumber,
    currentBalance: parseFloat(c.currentBalance ?? "0"),
    creditLimit: c.creditLimit ? parseFloat(c.creditLimit) : null,
    tags: c.tags ?? [],
    createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
    updatedAt: c.updatedAt instanceof Date ? c.updatedAt.toISOString() : c.updatedAt,
  };
}

router.get("/contacts", async (req, res) => {
  try {
    const { type = "all", search, status, category, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions: any[] = [];
    if (type !== "all") conditions.push(eq(contactsTable.type, type as any));
    if (status) conditions.push(eq(contactsTable.status, status as any));
    if (category) conditions.push(eq(contactsTable.category, category));
    if (search) {
      conditions.push(
        or(
          ilike(contactsTable.companyName, `%${search}%`),
          ilike(contactsTable.firstName, `%${search}%`),
          ilike(contactsTable.lastName, `%${search}%`),
          ilike(contactsTable.email, `%${search}%`),
          ilike(contactsTable.code, `%${search}%`),
          ilike(contactsTable.phone, `%${search}%`)
        )
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const contacts = await db
      .select()
      .from(contactsTable)
      .where(where)
      .orderBy(desc(contactsTable.createdAt))
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: count() })
      .from(contactsTable)
      .where(where);

    res.json({
      data: contacts.map(serializeContact),
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/contacts", async (req, res) => {
  try {
    const body = req.body;
    const { type } = body;

    // Generate code
    const prefix = type === "customer" ? "CLI" : "FRN";
    const [{ cnt }] = await db
      .select({ cnt: count() })
      .from(contactsTable)
      .where(eq(contactsTable.type, type));
    const code = `${prefix}-${String(Number(cnt) + 1).padStart(4, "0")}`;

    const [contact] = await db.insert(contactsTable).values({
      code,
      type: body.type,
      entityType: body.entityType ?? "company",
      companyName: body.companyName ?? null,
      firstName: body.firstName ?? null,
      lastName: body.lastName ?? null,
      legalForm: body.legalForm ?? null,
      ice: body.ice ?? null,
      ifNumber: body.if_number ?? null,
      rc: body.rc ?? null,
      patente: body.patente ?? null,
      cin: body.cin ?? null,
      email: body.email ?? null,
      phone: body.phone ?? null,
      mobile: body.mobile ?? null,
      address: body.address ?? null,
      city: body.city ?? null,
      postalCode: body.postalCode ?? null,
      region: body.region ?? null,
      country: body.country ?? "Maroc",
      vatSubject: body.vatSubject ?? true,
      taxRegime: body.taxRegime ?? null,
      salesMode: body.salesMode ?? null,
      creditLimit: body.creditLimit ? String(body.creditLimit) : null,
      category: body.category ?? null,
      paymentTermId: body.paymentTermId ?? null,
      status: body.status ?? "active",
      notes: body.notes ?? null,
      tags: body.tags ?? [],
    }).returning();

    res.status(201).json(serializeContact(contact));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/contacts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [contact] = await db.select().from(contactsTable).where(eq(contactsTable.id, id));
    if (!contact) return res.status(404).json({ error: "Contact not found" });
    res.json(serializeContact(contact));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/contacts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body;

    const updates: any = { updatedAt: new Date() };
    const fields = [
      "companyName", "firstName", "lastName", "legalForm", "ice",
      "rc", "patente", "cin", "email", "phone", "mobile", "address",
      "city", "postalCode", "region", "country", "vatSubject",
      "taxRegime", "salesMode", "category", "paymentTermId", "status", "notes", "tags"
    ];
    for (const f of fields) {
      if (body[f] !== undefined) updates[f] = body[f];
    }
    if (body.if_number !== undefined) updates.ifNumber = body.if_number;
    if (body.creditLimit !== undefined) updates.creditLimit = body.creditLimit ? String(body.creditLimit) : null;

    const [contact] = await db.update(contactsTable).set(updates).where(eq(contactsTable.id, id)).returning();
    if (!contact) return res.status(404).json({ error: "Contact not found" });
    res.json(serializeContact(contact));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/contacts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(contactsTable).where(eq(contactsTable.id, id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
