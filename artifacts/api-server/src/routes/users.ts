import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, rolesTable, departmentsTable } from "@workspace/db";
import { eq, ilike, or, count, desc } from "drizzle-orm";

const router = Router();

router.get("/users", async (req, res) => {
  try {
    const { search, role, status, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    let query = db
      .select({
        id: usersTable.id,
        username: usersTable.username,
        fullName: usersTable.fullName,
        email: usersTable.email,
        phone: usersTable.phone,
        roleId: usersTable.roleId,
        roleName: rolesTable.name,
        departmentId: usersTable.departmentId,
        departmentName: departmentsTable.name,
        isActive: usersTable.isActive,
        lastLogin: usersTable.lastLogin,
        avatar: usersTable.avatar,
        createdAt: usersTable.createdAt,
        updatedAt: usersTable.updatedAt,
      })
      .from(usersTable)
      .leftJoin(rolesTable, eq(usersTable.roleId, rolesTable.id))
      .leftJoin(departmentsTable, eq(usersTable.departmentId, departmentsTable.id))
      .$dynamic();

    const filters: any[] = [];
    if (search) {
      filters.push(
        or(
          ilike(usersTable.fullName, `%${search}%`),
          ilike(usersTable.email, `%${search}%`),
          ilike(usersTable.username, `%${search}%`)
        )
      );
    }
    if (status === "active") filters.push(eq(usersTable.isActive, true));
    if (status === "inactive") filters.push(eq(usersTable.isActive, false));

    const users = await db
      .select({
        id: usersTable.id,
        username: usersTable.username,
        fullName: usersTable.fullName,
        email: usersTable.email,
        phone: usersTable.phone,
        roleId: usersTable.roleId,
        roleName: rolesTable.name,
        departmentId: usersTable.departmentId,
        departmentName: departmentsTable.name,
        isActive: usersTable.isActive,
        lastLogin: usersTable.lastLogin,
        avatar: usersTable.avatar,
        createdAt: usersTable.createdAt,
        updatedAt: usersTable.updatedAt,
      })
      .from(usersTable)
      .leftJoin(rolesTable, eq(usersTable.roleId, rolesTable.id))
      .leftJoin(departmentsTable, eq(usersTable.departmentId, departmentsTable.id))
      .orderBy(desc(usersTable.createdAt))
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await db.select({ total: count() }).from(usersTable);

    res.json({
      data: users.map(u => ({
        ...u,
        lastLogin: u.lastLogin?.toISOString() ?? null,
        createdAt: u.createdAt.toISOString(),
        updatedAt: u.updatedAt.toISOString(),
      })),
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/users", async (req, res) => {
  try {
    const { username, fullName, email, phone, password, roleId, departmentId, isActive = true } = req.body;
    const passwordHash = `hashed_${password}`;

    const [user] = await db.insert(usersTable).values({
      username, fullName, email, phone, passwordHash,
      roleId: roleId ?? null, departmentId: departmentId ?? null, isActive,
    }).returning();

    res.status(201).json({
      ...user,
      lastLogin: null,
      roleName: null,
      departmentName: null,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    });
  } catch (err: any) {
    if (err.code === "23505") {
      res.status(409).json({ error: "Username or email already exists" });
    } else {
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [user] = await db
      .select({
        id: usersTable.id,
        username: usersTable.username,
        fullName: usersTable.fullName,
        email: usersTable.email,
        phone: usersTable.phone,
        roleId: usersTable.roleId,
        roleName: rolesTable.name,
        departmentId: usersTable.departmentId,
        departmentName: departmentsTable.name,
        isActive: usersTable.isActive,
        lastLogin: usersTable.lastLogin,
        avatar: usersTable.avatar,
        createdAt: usersTable.createdAt,
        updatedAt: usersTable.updatedAt,
      })
      .from(usersTable)
      .leftJoin(rolesTable, eq(usersTable.roleId, rolesTable.id))
      .leftJoin(departmentsTable, eq(usersTable.departmentId, departmentsTable.id))
      .where(eq(usersTable.id, id));

    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({
      ...user,
      lastLogin: user.lastLogin?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { username, fullName, email, phone, roleId, departmentId, isActive } = req.body;

    const [user] = await db.update(usersTable)
      .set({
        ...(username !== undefined && { username }),
        ...(fullName !== undefined && { fullName }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(roleId !== undefined && { roleId }),
        ...(departmentId !== undefined && { departmentId }),
        ...(isActive !== undefined && { isActive }),
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, id))
      .returning();

    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({
      ...user,
      lastLogin: user.lastLogin?.toISOString() ?? null,
      roleName: null,
      departmentName: null,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(usersTable).where(eq(usersTable.id, id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// ROLES
router.get("/roles", async (_req, res) => {
  try {
    const roles = await db.select().from(rolesTable).orderBy(rolesTable.name);
    const userCounts = await db
      .select({ roleId: usersTable.roleId, cnt: count() })
      .from(usersTable)
      .groupBy(usersTable.roleId);

    const countMap = new Map(userCounts.map(r => [r.roleId, Number(r.cnt)]));

    res.json(roles.map(r => ({
      ...r,
      permissions: r.permissions as string[],
      userCount: countMap.get(r.id) ?? 0,
      createdAt: r.createdAt.toISOString(),
    })));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/roles", async (req, res) => {
  try {
    const { name, description, permissions = [] } = req.body;
    const [role] = await db.insert(rolesTable).values({ name, description, permissions }).returning();
    res.status(201).json({
      ...role,
      permissions: role.permissions as string[],
      userCount: 0,
      createdAt: role.createdAt.toISOString(),
    });
  } catch (err: any) {
    if (err.code === "23505") {
      res.status(409).json({ error: "Role name already exists" });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

router.put("/roles/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, description, permissions } = req.body;
    const [role] = await db.update(rolesTable)
      .set({ name, description, permissions, updatedAt: new Date() })
      .where(eq(rolesTable.id, id))
      .returning();
    if (!role) return res.status(404).json({ error: "Role not found" });
    res.json({
      ...role,
      permissions: role.permissions as string[],
      userCount: 0,
      createdAt: role.createdAt.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/roles/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(rolesTable).where(eq(rolesTable.id, id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
