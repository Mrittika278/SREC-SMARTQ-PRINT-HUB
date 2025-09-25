import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, jsonb, pgEnum, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const roleEnum = pgEnum("role", ["student", "faculty", "library_operator", "foodcourt_operator"]);
export const locationEnum = pgEnum("location", ["library", "foodcourt"]);
export const statusEnum = pgEnum("status", ["pending", "in_progress", "completed"]);
export const priorityEnum = pgEnum("priority", ["high", "medium", "low"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "paid", "failed"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: roleEnum("role").notNull(),
  walletBalance: decimal("wallet_balance", { precision: 10, scale: 2 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rates = pgTable("rates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  location: locationEnum("location").notNull(),
  bwRate: decimal("bw_rate", { precision: 10, scale: 2 }).notNull(),
  colorRate: decimal("color_rate", { precision: 10, scale: 2 }).notNull(),
  bindingRate: decimal("binding_rate", { precision: 10, scale: 2 }).notNull(),
  posterRate: decimal("poster_rate", { precision: 10, scale: 2 }).notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").notNull().references(() => users.id),
  location: locationEnum("location").notNull(),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  printOptions: jsonb("print_options").notNull(),
  pages: integer("pages").notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paymentStatus: paymentStatusEnum("payment_status").default("pending"),
  status: statusEnum("status").default("pending"),
  priority: priorityEnum("priority").default("medium"),
  isConfidential: text("is_confidential").default("false"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: uuid("order_id").notNull().references(() => orders.id),
  method: text("method").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: paymentStatusEnum("status").default("pending"),
  txnId: text("txn_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  payment: one(payments, { fields: [orders.id], references: [payments.orderId] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  walletBalance: true,
});

export const insertRateSchema = createInsertSchema(rates).omit({
  id: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  paymentStatus: true,
  status: true,
  priority: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  status: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Rate = typeof rates.$inferSelect;
export type InsertRate = z.infer<typeof insertRateSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

// Order with relations
export type OrderWithUser = Order & {
  user: User;
  payment?: Payment;
};
