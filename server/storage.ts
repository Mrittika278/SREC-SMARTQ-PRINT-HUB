import { users, orders, payments, rates, type User, type InsertUser, type Order, type InsertOrder, type Payment, type InsertPayment, type Rate, type InsertRate, type OrderWithUser } from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateWalletBalance(userId: string, amount: string): Promise<void>;

  // Order methods
  createOrder(order: InsertOrder): Promise<Order>;
  getOrdersByUser(userId: string): Promise<OrderWithUser[]>;
  getOrdersByLocation(location: string): Promise<OrderWithUser[]>;
  updateOrderStatus(orderId: string, status: string): Promise<void>;
  getOrderById(id: string): Promise<OrderWithUser | undefined>;

  // Payment methods
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePaymentStatus(paymentId: string, status: string, txnId?: string): Promise<void>;

  // Rates methods
  getRatesByLocation(location: string): Promise<Rate | undefined>;
  updateRates(location: string, rates: Partial<InsertRate>): Promise<Rate>;

  // Session store
  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateWalletBalance(userId: string, amount: string): Promise<void> {
    await db
      .update(users)
      .set({ walletBalance: amount })
      .where(eq(users.id, userId));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db
      .insert(orders)
      .values(order)
      .returning();
    return newOrder;
  }

  async getOrdersByUser(userId: string): Promise<OrderWithUser[]> {
    const ordersWithUser = await db
      .select()
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .leftJoin(payments, eq(orders.id, payments.orderId))
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    return ordersWithUser.map(row => ({
      ...row.orders,
      user: row.users!,
      payment: row.payments || undefined,
    }));
  }

  async getOrdersByLocation(location: string): Promise<OrderWithUser[]> {
    const ordersWithUser = await db
      .select()
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .leftJoin(payments, eq(orders.id, payments.orderId))
      .where(eq(orders.location, location as any))
      .orderBy(desc(orders.createdAt));

    return ordersWithUser.map(row => ({
      ...row.orders,
      user: row.users!,
      payment: row.payments || undefined,
    }));
  }

  async updateOrderStatus(orderId: string, status: string): Promise<void> {
    await db
      .update(orders)
      .set({ status: status as any })
      .where(eq(orders.id, orderId));
  }

  async getOrderById(id: string): Promise<OrderWithUser | undefined> {
    const [orderWithUser] = await db
      .select()
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .leftJoin(payments, eq(orders.id, payments.orderId))
      .where(eq(orders.id, id));

    if (!orderWithUser) return undefined;

    return {
      ...orderWithUser.orders,
      user: orderWithUser.users!,
      payment: orderWithUser.payments || undefined,
    };
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db
      .insert(payments)
      .values(payment)
      .returning();
    return newPayment;
  }

  async updatePaymentStatus(paymentId: string, status: string, txnId?: string): Promise<void> {
    await db
      .update(payments)
      .set({ 
        status: status as any,
        ...(txnId && { txnId })
      })
      .where(eq(payments.id, paymentId));
  }

  async getRatesByLocation(location: string): Promise<Rate | undefined> {
    const [rate] = await db
      .select()
      .from(rates)
      .where(eq(rates.location, location as any));
    return rate || undefined;
  }

  async updateRates(location: string, rateUpdates: Partial<InsertRate>): Promise<Rate> {
    const [updatedRate] = await db
      .update(rates)
      .set(rateUpdates)
      .where(eq(rates.location, location as any))
      .returning();
    return updatedRate;
  }
}

export const storage = new DatabaseStorage();
