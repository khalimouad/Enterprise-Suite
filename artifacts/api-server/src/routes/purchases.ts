import { Router } from "express";
import { db } from "@workspace/db";
import { purchaseOrdersTable, purchaseOrderLinesTable, contactsTable } from "@workspace/db";
import { eq, ilike, count, desc, and } from "drizzle-orm";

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

router.get("/purchase-orders", async (req, res) => {
  try {
    const { search, status, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions: any[] = [];
    if (status) conditions.push(eq(purchaseOrdersTable.status, status as any));
    if (search) {
      conditions.push(ilike(purchaseOrdersTable.number, `%${search}%`));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const orders = await db
      .select({
        id: purchaseOrdersTable.id,
        number: purchaseOrdersTable.number,
        date: purchaseOrdersTable.date,
        expectedDeliveryDate: purchaseOrdersTable.expectedDeliveryDate,
        supplierId: purchaseOrdersTable.supplierId,
        status: purchaseOrdersTable.status,
        notes: purchaseOrdersTable.notes,
        paymentTermId: purchaseOrdersTable.paymentTermId,
        currencyId: purchaseOrdersTable.currencyId,
        totalHT: purchaseOrdersTable.totalHT,
        totalTax: purchaseOrdersTable.totalTax,
        totalTTC: purchaseOrdersTable.totalTTC,
        createdAt: purchaseOrdersTable.createdAt,
        updatedAt: purchaseOrdersTable.updatedAt,
        supplierName: contactsTable.companyName,
      })
      .from(purchaseOrdersTable)
      .leftJoin(contactsTable, eq(purchaseOrdersTable.supplierId, contactsTable.id))
      .where(where)
      .orderBy(desc(purchaseOrdersTable.createdAt))
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: count() })
      .from(purchaseOrdersTable)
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

router.post("/purchase-orders", async (req, res) => {
  try {
    const body = req.body;

    const [{ cnt }] = await db.select({ cnt: count() }).from(purchaseOrdersTable);
    const number = `PO-${String(Number(cnt) + 1).padStart(5, "0")}`;

    const lines = body.lines || [];
    let totalHT = 0;
    let totalTax = 0;
    for (const l of lines) {
      const sub = (l.qty || 0) * (l.unitPrice || 0);
      totalHT += sub;
      totalTax += sub * ((l.taxRate || 0) / 100);
    }

    const [order] = await db.insert(purchaseOrdersTable).values({
      number,
      date: body.date,
      expectedDeliveryDate: body.expectedDeliveryDate ?? null,
      supplierId: body.supplierId,
      status: body.status ?? "draft",
      notes: body.notes ?? null,
      paymentTermId: body.paymentTermId ?? null,
      currencyId: body.currencyId ?? null,
      totalHT: String(totalHT),
      totalTax: String(totalTax),
      totalTTC: String(totalHT + totalTax),
    }).returning();

    if (lines.length > 0) {
      await db.insert(purchaseOrderLinesTable).values(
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

router.get("/purchase-orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [order] = await db
      .select({
        id: purchaseOrdersTable.id,
        number: purchaseOrdersTable.number,
        date: purchaseOrdersTable.date,
        expectedDeliveryDate: purchaseOrdersTable.expectedDeliveryDate,
        supplierId: purchaseOrdersTable.supplierId,
        status: purchaseOrdersTable.status,
        notes: purchaseOrdersTable.notes,
        paymentTermId: purchaseOrdersTable.paymentTermId,
        currencyId: purchaseOrdersTable.currencyId,
        totalHT: purchaseOrdersTable.totalHT,
        totalTax: purchaseOrdersTable.totalTax,
        totalTTC: purchaseOrdersTable.totalTTC,
        createdAt: purchaseOrdersTable.createdAt,
        updatedAt: purchaseOrdersTable.updatedAt,
        supplierName: contactsTable.companyName,
      })
      .from(purchaseOrdersTable)
      .leftJoin(contactsTable, eq(purchaseOrdersTable.supplierId, contactsTable.id))
      .where(eq(purchaseOrdersTable.id, id));
    if (!order) return res.status(404).json({ error: "Purchase order not found" });

    const lines = await db.select().from(purchaseOrderLinesTable).where(eq(purchaseOrderLinesTable.orderId, id));

    res.json({ ...serializeOrder(order), lines: lines.map(serializeLine) });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/purchase-orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body;

    const updates: any = { updatedAt: new Date() };
    const fields = ["date", "expectedDeliveryDate", "supplierId", "status", "notes", "paymentTermId", "currencyId"];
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

      await db.delete(purchaseOrderLinesTable).where(eq(purchaseOrderLinesTable.orderId, id));
      if (body.lines.length > 0) {
        await db.insert(purchaseOrderLinesTable).values(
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

    const [order] = await db.update(purchaseOrdersTable).set(updates).where(eq(purchaseOrdersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Purchase order not found" });
    res.json(serializeOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/purchase-orders/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: "Status is required" });

    const [order] = await db.update(purchaseOrdersTable).set({ status, updatedAt: new Date() }).where(eq(purchaseOrdersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Purchase order not found" });
    res.json(serializeOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/purchase-orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(purchaseOrderLinesTable).where(eq(purchaseOrderLinesTable.orderId, id));
    await db.delete(purchaseOrdersTable).where(eq(purchaseOrdersTable.id, id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
