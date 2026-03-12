import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable } from "@workspace/db";
import { eq, ilike, or, count, desc, and } from "drizzle-orm";

const router = Router();

function serializeProduct(p: any) {
  return {
    ...p,
    salePrice: parseFloat(p.salePrice ?? "0"),
    purchasePrice: parseFloat(p.purchasePrice ?? "0"),
  };
}

router.get("/products", async (req, res) => {
  try {
    const { search, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions: any[] = [];
    if (search) {
      conditions.push(
        or(
          ilike(productsTable.name, `%${search}%`),
          ilike(productsTable.reference, `%${search}%`)
        )
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const products = await db
      .select()
      .from(productsTable)
      .where(where)
      .orderBy(desc(productsTable.id))
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: count() })
      .from(productsTable)
      .where(where);

    res.json({
      data: products.map(serializeProduct),
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/products", async (req, res) => {
  try {
    const body = req.body;
    const [product] = await db.insert(productsTable).values({
      reference: body.reference,
      name: body.name,
      description: body.description ?? null,
      categoryId: body.categoryId ?? null,
      unitId: body.unitId ?? null,
      salePrice: body.salePrice ? String(body.salePrice) : "0",
      purchasePrice: body.purchasePrice ? String(body.purchasePrice) : "0",
      taxId: body.taxId ?? null,
      minStock: body.minStock ?? 0,
      stockQty: body.stockQty ?? 0,
      isActive: body.isActive ?? true,
    }).returning();

    res.status(201).json(serializeProduct(product));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(serializeProduct(product));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body;

    const updates: any = {};
    const fields = ["reference", "name", "description", "categoryId", "unitId", "taxId", "minStock", "stockQty", "isActive"];
    for (const f of fields) {
      if (body[f] !== undefined) updates[f] = body[f];
    }
    if (body.salePrice !== undefined) updates.salePrice = String(body.salePrice);
    if (body.purchasePrice !== undefined) updates.purchasePrice = String(body.purchasePrice);

    const [product] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(serializeProduct(product));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
