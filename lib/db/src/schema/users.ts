<<<<<<< HEAD
import { pgTable, serial, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
=======
import { pgEnum, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
>>>>>>> febab6e72b1875347b8f5341918b14359e5ae23c
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userRoleEnum = pgEnum("user_role", ["admin", "manager", "employee"]);

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
<<<<<<< HEAD
  role: userRoleEnum("role").default("employee").notNull(),
=======
  role: userRoleEnum("role").notNull().default("employee"),
>>>>>>> febab6e72b1875347b8f5341918b14359e5ae23c
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
export type UserRole = "admin" | "manager" | "employee";
