import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  location: varchar("location"),
  userType: varchar("user_type"),
  subscriptionTier: varchar("subscription_tier").default("freemium"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Room data
export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  roomScanData: jsonb("room_scan_data"),
  existingFurnitureDetails: text("existing_furniture_details"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Style preferences
export const stylePreferences = pgTable("style_preferences", {
  id: serial("id").primaryKey(),
  styleName: varchar("style_name").notNull(),
  styleDescription: text("style_description"),
});

// User style preferences (many-to-many)
export const userStylePreferences = pgTable("user_style_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  styleId: integer("style_id").notNull().references(() => stylePreferences.id),
  weight: decimal("weight", { precision: 3, scale: 2 }).default("1.0"),
});

// Partners
export const partners = pgTable("partners", {
  id: serial("id").primaryKey(),
  partnerName: varchar("partner_name").notNull(),
  affiliateCommissionRate: decimal("affiliate_commission_rate", { precision: 5, scale: 4 }),
});

// Products
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  partnerId: integer("partner_id").notNull().references(() => partners.id),
  productName: varchar("product_name").notNull(),
  productDescription: text("product_description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  productImageUrl: varchar("product_image_url"),
  category: varchar("category"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Layouts
export const layouts = pgTable("layouts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  roomId: integer("room_id").references(() => rooms.id),
  styleId: integer("style_id").references(() => stylePreferences.id),
  layoutData: jsonb("layout_data"),
  moodboard: text("moodboard"),
  isPhotorealistic: boolean("is_photorealistic").default(false),
  budget: decimal("budget", { precision: 10, scale: 2 }),
  status: varchar("status").default("draft"), // draft, completed, in_progress
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Layout products (many-to-many)
export const layoutProducts = pgTable("layout_products", {
  id: serial("id").primaryKey(),
  layoutId: integer("layout_id").notNull().references(() => layouts.id),
  productId: integer("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").default(1),
  position: jsonb("position"), // x, y coordinates in the layout
});

// Carts
export const carts = pgTable("carts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  dateCreated: timestamp("date_created").defaultNow(),
});

// Cart items (many-to-many)
export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  cartId: integer("cart_id").notNull().references(() => carts.id),
  productId: integer("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").default(1),
  addedAt: timestamp("added_at").defaultNow(),
});

// Interior experts
export const interiorExperts = pgTable("interior_experts", {
  id: serial("id").primaryKey(),
  expertName: varchar("expert_name").notNull(),
  verifiedStatus: boolean("verified_status").default(false),
  bookingFee: decimal("booking_fee", { precision: 10, scale: 2 }),
  specialties: jsonb("specialties"),
  profileImageUrl: varchar("profile_image_url"),
});

// Expert bookings
export const expertBookings = pgTable("expert_bookings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  expertId: integer("expert_id").notNull().references(() => interiorExperts.id),
  bookingDate: timestamp("booking_date").notNull(),
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }),
  status: varchar("status").default("pending"), // pending, confirmed, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  rooms: many(rooms),
  layouts: many(layouts),
  carts: many(carts),
  userStylePreferences: many(userStylePreferences),
  expertBookings: many(expertBookings),
}));

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  user: one(users, {
    fields: [rooms.userId],
    references: [users.id],
  }),
  layouts: many(layouts),
}));

export const stylePreferencesRelations = relations(stylePreferences, ({ many }) => ({
  layouts: many(layouts),
  userStylePreferences: many(userStylePreferences),
}));

export const userStylePreferencesRelations = relations(userStylePreferences, ({ one }) => ({
  user: one(users, {
    fields: [userStylePreferences.userId],
    references: [users.id],
  }),
  stylePreference: one(stylePreferences, {
    fields: [userStylePreferences.styleId],
    references: [stylePreferences.id],
  }),
}));

export const partnersRelations = relations(partners, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  partner: one(partners, {
    fields: [products.partnerId],
    references: [partners.id],
  }),
  layoutProducts: many(layoutProducts),
  cartItems: many(cartItems),
}));

export const layoutsRelations = relations(layouts, ({ one, many }) => ({
  user: one(users, {
    fields: [layouts.userId],
    references: [users.id],
  }),
  room: one(rooms, {
    fields: [layouts.roomId],
    references: [rooms.id],
  }),
  stylePreference: one(stylePreferences, {
    fields: [layouts.styleId],
    references: [stylePreferences.id],
  }),
  layoutProducts: many(layoutProducts),
}));

export const layoutProductsRelations = relations(layoutProducts, ({ one }) => ({
  layout: one(layouts, {
    fields: [layoutProducts.layoutId],
    references: [layouts.id],
  }),
  product: one(products, {
    fields: [layoutProducts.productId],
    references: [products.id],
  }),
}));

export const cartsRelations = relations(carts, ({ one, many }) => ({
  user: one(users, {
    fields: [carts.userId],
    references: [users.id],
  }),
  cartItems: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, {
    fields: [cartItems.cartId],
    references: [carts.id],
  }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id],
  }),
}));

export const interiorExpertsRelations = relations(interiorExperts, ({ many }) => ({
  expertBookings: many(expertBookings),
}));

export const expertBookingsRelations = relations(expertBookings, ({ one }) => ({
  user: one(users, {
    fields: [expertBookings.userId],
    references: [users.id],
  }),
  expert: one(interiorExperts, {
    fields: [expertBookings.expertId],
    references: [interiorExperts.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertRoomSchema = createInsertSchema(rooms).omit({
  id: true,
  createdAt: true,
});

export const insertStylePreferenceSchema = createInsertSchema(stylePreferences).omit({
  id: true,
});

export const insertLayoutSchema = createInsertSchema(layouts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
});

export const insertCartItemSchema = createInsertSchema(cartItems).omit({
  id: true,
  addedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof rooms.$inferSelect;
export type InsertStylePreference = z.infer<typeof insertStylePreferenceSchema>;
export type StylePreference = typeof stylePreferences.$inferSelect;
export type InsertLayout = z.infer<typeof insertLayoutSchema>;
export type Layout = typeof layouts.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type CartItem = typeof cartItems.$inferSelect;
export type Partner = typeof partners.$inferSelect;
export type InteriorExpert = typeof interiorExperts.$inferSelect;
export type ExpertBooking = typeof expertBookings.$inferSelect;
