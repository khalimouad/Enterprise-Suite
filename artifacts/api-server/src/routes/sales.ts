import { Router } from "express";
import { db } from "@workspace/db";
import { salesOrdersTable, salesOrderLinesTable, contactsTable } from "@workspace/db";
import { eq, ilike, or, count, desc, and } from "drizzle-orm";

const router = Router();

function serializeOrder(o: any) {
  return {
    ...o,
    totalHT: parseFloat(o.totalHT ?? "0"),
    totalTax: parseFloat(o.totalTax ?? "0"),
    totalTTC: parseFloat(o.totalTTC ?? "0"),
    createdAt: o.createdAt instanceof Date ? o.createdAt.toISOString() : o.createdAt,
    updatedAt: o.updatedAt instanceof Date ? o.updatedAt.toISOString() : o.updatedAt,
  };
}

function serializeLine(l: any) {
  return {
    ...l,
    qty: parseFloat(l.qty ?? "0"),
    unitPrice: parseFloat(l.unitPrice ?? "0"),
    taxRate: parseFloat(l.taxRate ?? "0"),
    subtotal: parseFloat(l.subtotal ?? "0"),
  };
}

router.get("/sales-orders", async (req, res) => {
  try {
    const { search, status, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions: any[] = [];
    if (status) conditions.push(eq(salesOrdersTable.status, status as any));
    if (search) {
      conditions.push(
        ilike(salesOrdersTable.number, `%${search}%`)
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const orders = await db
      .select({
        id: salesOrdersTable.id,
        number: salesOrdersTable.number,
        date: salesOrdersTable.date,
        dueDate: salesOrdersTable.dueDate,
        customerId: salesOrdersTable.customerId,
        status: salesOrdersTable.status,
        notes: salesOrdersTable.notes,
        paymentTermId: salesOrdersTable.paymentTermId,
        currencyId: salesOrdersTable.currencyId,
        totalHT: salesOrdersTable.totalHT,
        totalTax: salesOrdersTable.totalTax,
        totalTTC: salesOrdersTable.totalTTC,
        createdAt: salesOrdersTable.createdAt,
        updatedAt: salesOrdersTable.updatedAt,
        customerName: contactsTable.companyName,
      })
      .from(salesOrdersTable)
      .leftJoin(contactsTable, eq(salesOrdersTable.customerId, contactsTable.id))
      .where(where)
      .orderBy(desc(salesOrdersTable.createdAt))
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: count() })
      .from(salesOrdersTable)
      .where(where);

    res.json({
      data: orders.map(serializeOrder),
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/sales-orders", async (req, res) => {
  try {
    const body = req.body;

    const [{ cnt }] = await db.select({ cnt: count() }).from(salesOrdersTable);
    const number = `SO-${String(Number(cnt) + 1).padStart(5, "0")}`;

    const lines = body.lines || [];
    let totalHT = 0;
    let totalTax = 0;
    for (const l of lines) {
      const sub = (l.qty || 0) * (l.unitPrice || 0);
      totalHT += sub;
      totalTax += sub * ((l.taxRate || 0) / 100);
    }

    const [order] = await db.insert(salesOrdersTable).values({
      number,
      date: body.date,
      dueDate: body.dueDate ?? null,
      customerId: body.customerId,
      status: body.status ?? "draft",
      notes: body.notes ?? null,
      paymentTermId: body.paymentTermId ?? null,
      currencyId: body.currencyId ?? null,
      totalHT: String(totalHT),
      totalTax: String(totalTax),
      totalTTC: String(totalHT + totalTax),
    }).returning();

    if (lines.length > 0) {
      await db.insert(salesOrderLinesTable).values(
        lines.map((l: any) => ({
          orderId: order.id,
          productId: l.productId ?? null,
          description: l.description ?? null,
          qty: String(l.qty || 1),
          unitPrice: String(l.unitPrice || 0),
          taxRate: String(l.taxRate || 0),
          subtotal: String((l.qty || 0) * (l.unitPrice || 0)),
        }))
      );
    }

    res.status(201).json(serializeOrder(order));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sales-orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [order] = await db
      .select({
        id: salesOrdersTable.id,
        number: salesOrdersTable.number,
        date: salesOrdersTable.date,
        dueDate: salesOrdersTable.dueDate,
        customerId: salesOrdersTable.customerId,
        status: salesOrdersTable.status,
        notes: salesOrdersTable.notes,
        paymentTermId: salesOrdersTable.paymentTermId,
        currencyId: salesOrdersTable.currencyId,
        totalHT: salesOrdersTable.totalHT,
        totalTax: salesOrdersTable.totalTax,
        totalTTC: salesOrdersTable.totalTTC,
        createdAt: salesOrdersTable.createdAt,
        updatedAt: salesOrdersTable.updatedAt,
        customerName: contactsTable.companyName,
      })
      .from(salesOrdersTable)
      .leftJoin(contactsTable, eq(salesOrdersTable.customerId, contactsTable.id))
      .where(eq(salesOrdersTable.id, id));
    if (!order) return res.status(404).json({ error: "Sales order not found" });

    const lines = await db.select().from(salesOrderLinesTable).where(eq(salesOrderLinesTable.orderId, id));

    res.json({ ...serializeOrder(order), lines: lines.map(serializeLine) });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/sales-orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body;

    const updates: any = { updatedAt: new Date() };
    const fields = ["date", "dueDate", "customerId", "status", "notes", "paymentTermId", "currencyId"];
    for (const f of fields) {
      if (body[f] !== undefined) updates[f] = body[f];
    }

    if (body.lines) {
      let totalHT = 0;
      let totalTax = 0;
      for (const l of body.lines) {
        const sub = (l.qty || 0) * (l.unitPrice || 0);
        totalHT += sub;
        totalTax += sub * ((l.taxRate || 0) / 100);
      }
      updates.totalHT = String(totalHT);
      updates.totalTax = String(totalTax);
      updates.totalTTC = String(totalHT + totalTax);

      await db.delete(salesOrderLinesTable).where(eq(salesOrderLinesTable.orderId, id));
      if (body.lines.length > 0) {
        await db.insert(salesOrderLinesTable).values(
          body.lines.map((l: any) => ({
            orderId: id,
            productId: l.productId ?? null,
            description: l.description ?? null,
            qty: String(l.qty || 1),
            unitPrice: String(l.unitPrice || 0),
            taxRate: String(l.taxRate || 0),
            subtotal: String((l.qty || 0) * (l.unitPrice || 0)),
          }))
        );
      }
    }

    const [order] = await db.update(salesOrdersTable).set(updates).where(eq(salesOrdersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Sales order not found" });
    res.json(serializeOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/sales-orders/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: "Status is required" });

    const [order] = await db.update(salesOrdersTable).set({ status, updatedAt: new Date() }).where(eq(salesOrdersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Sales order not found" });
    res.json(serializeOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/sales-orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(salesOrderLinesTable).where(eq(salesOrderLinesTable.orderId, id));
    await db.delete(salesOrdersTable).where(eq(salesOrdersTable.id, id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
