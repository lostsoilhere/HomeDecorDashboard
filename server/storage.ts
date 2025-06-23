import {
  users,
  rooms,
  stylePreferences,
  userStylePreferences,
  layouts,
  products,
  partners,
  carts,
  cartItems,
  layoutProducts,
  type User,
  type UpsertUser,
  type InsertRoom,
  type Room,
  type StylePreference,
  type InsertLayout,
  type Layout,
  type Product,
  type Partner,
  type InsertCartItem,
  type CartItem,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Room operations
  createRoom(room: InsertRoom): Promise<Room>;
  getUserRooms(userId: string): Promise<Room[]>;
  
  // Style operations
  getStylePreferences(): Promise<StylePreference[]>;
  getUserStylePreferences(userId: string): Promise<StylePreference[]>;
  setUserStylePreferences(userId: string, styleIds: number[]): Promise<void>;
  
  // Layout operations
  createLayout(layout: InsertLayout): Promise<Layout>;
  getUserLayouts(userId: string): Promise<Layout[]>;
  getLayoutById(id: number): Promise<Layout | undefined>;
  updateLayout(id: number, data: Partial<InsertLayout>): Promise<Layout>;
  
  // Product operations
  getProducts(): Promise<Product[]>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getProductById(id: number): Promise<Product | undefined>;
  
  // Partner operations
  getPartners(): Promise<Partner[]>;
  
  // Cart operations
  getUserCart(userId: string): Promise<{ cart: any; items: any[] } | undefined>;
  addToCart(userId: string, productId: number, quantity: number): Promise<CartItem>;
  updateCartItem(cartId: number, productId: number, quantity: number): Promise<CartItem>;
  removeFromCart(cartId: number, productId: number): Promise<void>;
  
  // Layout products
  addProductToLayout(layoutId: number, productId: number, position?: any): Promise<void>;
  getLayoutProducts(layoutId: number): Promise<Product[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createRoom(room: InsertRoom): Promise<Room> {
    const [newRoom] = await db.insert(rooms).values(room).returning();
    return newRoom;
  }

  async getUserRooms(userId: string): Promise<Room[]> {
    return await db.select().from(rooms).where(eq(rooms.userId, userId));
  }

  async getStylePreferences(): Promise<StylePreference[]> {
    return await db.select().from(stylePreferences);
  }

  async getUserStylePreferences(userId: string): Promise<StylePreference[]> {
    const result = await db
      .select({
        id: stylePreferences.id,
        styleName: stylePreferences.styleName,
        styleDescription: stylePreferences.styleDescription,
      })
      .from(userStylePreferences)
      .innerJoin(stylePreferences, eq(userStylePreferences.styleId, stylePreferences.id))
      .where(eq(userStylePreferences.userId, userId));
    
    return result;
  }

  async setUserStylePreferences(userId: string, styleIds: number[]): Promise<void> {
    // Delete existing preferences
    await db.delete(userStylePreferences).where(eq(userStylePreferences.userId, userId));
    
    // Insert new preferences
    if (styleIds.length > 0) {
      await db.insert(userStylePreferences).values(
        styleIds.map(styleId => ({ userId, styleId }))
      );
    }
  }

  async createLayout(layout: InsertLayout): Promise<Layout> {
    const [newLayout] = await db.insert(layouts).values(layout).returning();
    return newLayout;
  }

  async getUserLayouts(userId: string): Promise<Layout[]> {
    return await db
      .select()
      .from(layouts)
      .where(eq(layouts.userId, userId))
      .orderBy(desc(layouts.createdAt));
  }

  async getLayoutById(id: number): Promise<Layout | undefined> {
    const [layout] = await db.select().from(layouts).where(eq(layouts.id, id));
    return layout;
  }

  async updateLayout(id: number, data: Partial<InsertLayout>): Promise<Layout> {
    const [layout] = await db
      .update(layouts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(layouts.id, id))
      .returning();
    return layout;
  }

  async getProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.category, category));
  }

  async getProductById(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getPartners(): Promise<Partner[]> {
    return await db.select().from(partners);
  }

  async getUserCart(userId: string): Promise<{ cart: any; items: any[] } | undefined> {
    // Get or create cart
    let [cart] = await db.select().from(carts).where(eq(carts.userId, userId));
    
    if (!cart) {
      [cart] = await db.insert(carts).values({ userId }).returning();
    }

    // Get cart items with product details
    const items = await db
      .select({
        id: cartItems.id,
        cartId: cartItems.cartId,
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        addedAt: cartItems.addedAt,
        product: {
          id: products.id,
          productName: products.productName,
          price: products.price,
          productImageUrl: products.productImageUrl,
          category: products.category,
        },
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.cartId, cart.id));

    return { cart, items };
  }

  async addToCart(userId: string, productId: number, quantity: number): Promise<CartItem> {
    // Get or create cart
    let [cart] = await db.select().from(carts).where(eq(carts.userId, userId));
    
    if (!cart) {
      [cart] = await db.insert(carts).values({ userId }).returning();
    }

    // Check if item already exists
    const [existingItem] = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.productId, productId)));

    if (existingItem) {
      // Update quantity
      const [updated] = await db
        .update(cartItems)
        .set({ quantity: (existingItem.quantity || 0) + quantity })
        .where(eq(cartItems.id, existingItem.id))
        .returning();
      return updated;
    } else {
      // Add new item
      const [newItem] = await db
        .insert(cartItems)
        .values({ cartId: cart.id, productId, quantity })
        .returning();
      return newItem;
    }
  }

  async updateCartItem(cartId: number, productId: number, quantity: number): Promise<CartItem> {
    const [updated] = await db
      .update(cartItems)
      .set({ quantity })
      .where(and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId)))
      .returning();
    return updated;
  }

  async removeFromCart(cartId: number, productId: number): Promise<void> {
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId)));
  }

  async addProductToLayout(layoutId: number, productId: number, position?: any): Promise<void> {
    await db.insert(layoutProducts).values({
      layoutId,
      productId,
      position,
    });
  }

  async getLayoutProducts(layoutId: number): Promise<Product[]> {
    const result = await db
      .select({
        id: products.id,
        partnerId: products.partnerId,
        productName: products.productName,
        productDescription: products.productDescription,
        price: products.price,
        productImageUrl: products.productImageUrl,
        category: products.category,
        createdAt: products.createdAt,
      })
      .from(layoutProducts)
      .innerJoin(products, eq(layoutProducts.productId, products.id))
      .where(eq(layoutProducts.layoutId, layoutId));
    
    return result;
  }
}

export const storage = new DatabaseStorage();
