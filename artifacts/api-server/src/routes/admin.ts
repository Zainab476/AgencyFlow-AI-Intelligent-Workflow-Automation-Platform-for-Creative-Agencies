import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, ne } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import { z } from "zod/v4";

const router = Router();
router.use(requireAuth, requireRole("admin"));

// GET /api/admin/users
router.get("/users", async (req, res) => {
  const rows = await db
    .select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, createdAt: usersTable.createdAt })
    .from(usersTable)
    .orderBy(usersTable.createdAt);

  res.json(rows.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() })));
});

// PATCH /api/admin/users/:id/role
const UpdateRoleBody = z.object({
  role: z.enum(["admin", "manager", "employee"]),
});

router.patch("/users/:id/role", async (req, res) => {
  const id = parseInt(req.params["id"] ?? "");
  if (isNaN(id)) { res.status(400).json({ error: "Invalid user ID" }); return; }

  // Prevent self-demotion
  if (id === req.user!.userId) { res.status(400).json({ error: "Cannot change your own role" }); return; }

  const parsed = UpdateRoleBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid role" }); return; }

  const [updated] = await db
    .update(usersTable)
    .set({ role: parsed.data.role, updatedAt: new Date() })
    .where(eq(usersTable.id, id))
    .returning({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role });

  if (!updated) { res.status(404).json({ error: "User not found" }); return; }
  res.json(updated);
});

export default router;
