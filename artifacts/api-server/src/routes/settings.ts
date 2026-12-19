import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable, userPreferencesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, signToken } from "../middlewares/auth";
import { z } from "zod/v4";

const router = Router();
router.use(requireAuth);

// ── Profile ───────────────────────────────────────────────────────────────────

const UpdateProfileBody = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.email().optional(),
});

// GET /api/settings/profile
router.get("/profile", async (req, res) => {
  const [user] = await db
    .select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, createdAt: usersTable.createdAt, updatedAt: usersTable.updatedAt })
    .from(usersTable)
    .where(eq(usersTable.id, req.user!.userId))
    .limit(1);

  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt.toISOString(), updatedAt: user.updatedAt.toISOString() });
});

// PATCH /api/settings/profile
router.patch("/profile", async (req, res) => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request body", details: parsed.error.issues }); return; }

  const userId = req.user!.userId;
  const { name, email } = parsed.data;

  if (!name && !email) { res.status(400).json({ error: "Provide at least one field to update" }); return; }

  if (email) {
    const [existing] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (existing && existing.id !== userId) { res.status(409).json({ error: "Email already in use" }); return; }
  }

  const [updated] = await db
    .update(usersTable)
    .set({ ...(name ? { name: name.trim() } : {}), ...(email ? { email: email.toLowerCase() } : {}), updatedAt: new Date() })
    .where(eq(usersTable.id, userId))
    .returning();

  res.json({ id: updated.id, name: updated.name, email: updated.email, role: updated.role, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() });
});

// ── Password ───────────────────────────────────────────────────────────────────

const ChangePasswordBody = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

// PATCH /api/settings/password
router.patch("/password", async (req, res) => {
  const parsed = ChangePasswordBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request body", details: parsed.error.issues }); return; }

  const { currentPassword, newPassword } = parsed.data;
  const userId = req.user!.userId;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) { res.status(400).json({ error: "Current password is incorrect" }); return; }

  const newHash = await bcrypt.hash(newPassword, 12);
  await db.update(usersTable).set({ passwordHash: newHash, updatedAt: new Date() }).where(eq(usersTable.id, userId));

  // Issue a new token since credentials changed
  const newToken = signToken({ userId: user.id, email: user.email, role: user.role });
  res.json({ success: true, message: "Password updated successfully", token: newToken });
});

// ── Preferences ───────────────────────────────────────────────────────────────

const UpdatePreferencesBody = z.object({
  theme: z.enum(["system", "light", "dark"]).optional(),
  emailNotifications: z.boolean().optional(),
  inAppNotifications: z.boolean().optional(),
  weeklyDigest: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
});

async function getOrCreatePrefs(userId: number) {
  const [existing] = await db
    .select()
    .from(userPreferencesTable)
    .where(eq(userPreferencesTable.userId, userId))
    .limit(1);

  if (existing) return existing;

  const [created] = await db
    .insert(userPreferencesTable)
    .values({ userId })
    .returning();
  return created;
}

// GET /api/settings/preferences
router.get("/preferences", async (req, res) => {
  const prefs = await getOrCreatePrefs(req.user!.userId);
  res.json(prefs);
});

// PATCH /api/settings/preferences
router.patch("/preferences", async (req, res) => {
  const parsed = UpdatePreferencesBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request body", details: parsed.error.issues }); return; }

  const userId = req.user!.userId;
  await getOrCreatePrefs(userId); // ensure row exists

  const [updated] = await db
    .update(userPreferencesTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(userPreferencesTable.userId, userId))
    .returning();

  res.json(updated);
});

export default router;
