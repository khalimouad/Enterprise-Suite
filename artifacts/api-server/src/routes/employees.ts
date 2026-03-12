import { Router } from "express";
import { db } from "@workspace/db";
import { employeesTable } from "@workspace/db";
import { eq, ilike, or, count, desc, and } from "drizzle-orm";

const router = Router();

function serializeEmployee(e: any) {
  return {
    ...e,
    salary: e.salary ? parseFloat(e.salary) : null,
    createdAt: e.createdAt instanceof Date ? e.createdAt.toISOString() : e.createdAt,
    updatedAt: e.updatedAt instanceof Date ? e.updatedAt.toISOString() : e.updatedAt,
  };
}

router.get("/employees", async (req, res) => {
  try {
    const { search, department, status, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions: any[] = [];
    if (department) conditions.push(eq(employeesTable.department, department));
    if (status) conditions.push(eq(employeesTable.status, status as any));
    if (search) {
      conditions.push(
        or(
          ilike(employeesTable.firstName, `%${search}%`),
          ilike(employeesTable.lastName, `%${search}%`),
          ilike(employeesTable.email, `%${search}%`),
          ilike(employeesTable.jobTitle, `%${search}%`)
        )
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const employees = await db
      .select()
      .from(employeesTable)
      .where(where)
      .orderBy(desc(employeesTable.createdAt))
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: count() })
      .from(employeesTable)
      .where(where);

    res.json({
      data: employees.map(serializeEmployee),
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/employees", async (req, res) => {
  try {
    const body = req.body;
    const [employee] = await db.insert(employeesTable).values({
      firstName: body.firstName,
      lastName: body.lastName,
      jobTitle: body.jobTitle ?? null,
      department: body.department ?? null,
      cnie: body.cnie ?? null,
      cnss: body.cnss ?? null,
      contractType: body.contractType ?? "CDI",
      startDate: body.startDate ?? null,
      phone: body.phone ?? null,
      email: body.email ?? null,
      salary: body.salary ? String(body.salary) : null,
      status: body.status ?? "active",
    }).returning();

    res.status(201).json(serializeEmployee(employee));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/employees/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, id));
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json(serializeEmployee(employee));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/employees/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body;

    const updates: any = { updatedAt: new Date() };
    const fields = ["firstName", "lastName", "jobTitle", "department", "cnie", "cnss", "contractType", "startDate", "phone", "email", "status"];
    for (const f of fields) {
      if (body[f] !== undefined) updates[f] = body[f];
    }
    if (body.salary !== undefined) updates.salary = body.salary ? String(body.salary) : null;

    const [employee] = await db.update(employeesTable).set(updates).where(eq(employeesTable.id, id)).returning();
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json(serializeEmployee(employee));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/employees/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(employeesTable).where(eq(employeesTable.id, id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
