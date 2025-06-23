import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertRoomSchema, insertLayoutSchema, insertCartItemSchema } from "@shared/schema";
import { analyzeRoomFromImage, generateLayout, generateMoodboard } from "./aiService";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Room routes
  app.post('/api/rooms', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roomData = insertRoomSchema.parse({ ...req.body, userId });
      const room = await storage.createRoom(roomData);
      res.json(room);
    } catch (error) {
      console.error("Error creating room:", error);
      res.status(400).json({ message: "Failed to create room" });
    }
  });

  app.get('/api/rooms', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rooms = await storage.getUserRooms(userId);
      res.json(rooms);
    } catch (error) {
      console.error("Error fetching rooms:", error);
      res.status(500).json({ message: "Failed to fetch rooms" });
    }
  });

  // Style preference routes
  app.get('/api/styles', async (req, res) => {
    try {
      const styles = await storage.getStylePreferences();
      res.json(styles);
    } catch (error) {
      console.error("Error fetching styles:", error);
      res.status(500).json({ message: "Failed to fetch styles" });
    }
  });

  app.get('/api/user/styles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const styles = await storage.getUserStylePreferences(userId);
      res.json(styles);
    } catch (error) {
      console.error("Error fetching user styles:", error);
      res.status(500).json({ message: "Failed to fetch user styles" });
    }
  });

  app.post('/api/user/styles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { styleIds } = z.object({ styleIds: z.array(z.number()) }).parse(req.body);
      await storage.setUserStylePreferences(userId, styleIds);
      res.json({ success: true });
    } catch (error) {
      console.error("Error setting user styles:", error);
      res.status(400).json({ message: "Failed to set user styles" });
    }
  });

  // Layout routes
  app.post('/api/layouts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const layoutData = insertLayoutSchema.parse({ ...req.body, userId });
      const layout = await storage.createLayout(layoutData);
      res.json(layout);
    } catch (error) {
      console.error("Error creating layout:", error);
      res.status(400).json({ message: "Failed to create layout" });
    }
  });

  app.get('/api/layouts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const layouts = await storage.getUserLayouts(userId);
      res.json(layouts);
    } catch (error) {
      console.error("Error fetching layouts:", error);
      res.status(500).json({ message: "Failed to fetch layouts" });
    }
  });

  app.get('/api/layouts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const layout = await storage.getLayoutById(id);
      if (!layout || layout.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Layout not found" });
      }
      res.json(layout);
    } catch (error) {
      console.error("Error fetching layout:", error);
      res.status(500).json({ message: "Failed to fetch layout" });
    }
  });

  app.patch('/api/layouts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const layout = await storage.getLayoutById(id);
      if (!layout || layout.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Layout not found" });
      }
      
      const updatedLayout = await storage.updateLayout(id, req.body);
      res.json(updatedLayout);
    } catch (error) {
      console.error("Error updating layout:", error);
      res.status(400).json({ message: "Failed to update layout" });
    }
  });

  // Product routes
  app.get('/api/products', async (req, res) => {
    try {
      const { category } = req.query;
      const products = category 
        ? await storage.getProductsByCategory(category as string)
        : await storage.getProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await storage.getProductById(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Cart routes
  app.get('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartData = await storage.getUserCart(userId);
      res.json(cartData || { cart: null, items: [] });
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post('/api/cart/items', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { productId, quantity } = z.object({
        productId: z.number(),
        quantity: z.number().min(1),
      }).parse(req.body);
      
      const cartItem = await storage.addToCart(userId, productId, quantity);
      res.json(cartItem);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(400).json({ message: "Failed to add to cart" });
    }
  });

  app.patch('/api/cart/items', isAuthenticated, async (req: any, res) => {
    try {
      const { cartId, productId, quantity } = z.object({
        cartId: z.number(),
        productId: z.number(),
        quantity: z.number().min(1),
      }).parse(req.body);
      
      const cartItem = await storage.updateCartItem(cartId, productId, quantity);
      res.json(cartItem);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(400).json({ message: "Failed to update cart item" });
    }
  });

  app.delete('/api/cart/items', isAuthenticated, async (req: any, res) => {
    try {
      const { cartId, productId } = z.object({
        cartId: z.number(),
        productId: z.number(),
      }).parse(req.body);
      
      await storage.removeFromCart(cartId, productId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(400).json({ message: "Failed to remove from cart" });
    }
  });

  // Layout products routes
  app.get('/api/layouts/:id/products', isAuthenticated, async (req: any, res) => {
    try {
      const layoutId = parseInt(req.params.id);
      const layout = await storage.getLayoutById(layoutId);
      if (!layout || layout.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Layout not found" });
      }
      
      const products = await storage.getLayoutProducts(layoutId);
      res.json(products);
    } catch (error) {
      console.error("Error fetching layout products:", error);
      res.status(500).json({ message: "Failed to fetch layout products" });
    }
  });

  app.post('/api/layouts/:id/products', isAuthenticated, async (req: any, res) => {
    try {
      const layoutId = parseInt(req.params.id);
      const layout = await storage.getLayoutById(layoutId);
      if (!layout || layout.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Layout not found" });
      }
      
      const { productId, position } = z.object({
        productId: z.number(),
        position: z.any().optional(),
      }).parse(req.body);
      
      await storage.addProductToLayout(layoutId, productId, position);
      res.json({ success: true });
    } catch (error) {
      console.error("Error adding product to layout:", error);
      res.status(400).json({ message: "Failed to add product to layout" });
    }
  });

  // AI-powered layout generation routes
  app.post('/api/analyze-room', isAuthenticated, async (req: any, res) => {
    try {
      const { imageData } = z.object({
        imageData: z.string(),
      }).parse(req.body);

      const roomAnalysis = await analyzeRoomFromImage(imageData);
      res.json(roomAnalysis);
    } catch (error) {
      console.error("Error analyzing room:", error);
      res.status(400).json({ message: "Failed to analyze room" });
    }
  });

  app.post('/api/generate-layout', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { roomAnalysis, stylePreferences, budget, userPreferences } = z.object({
        roomAnalysis: z.object({
          dimensions: z.string(),
          lighting: z.string(),
          existingFurniture: z.array(z.string()),
          roomType: z.string(),
          features: z.array(z.string()),
        }),
        stylePreferences: z.array(z.string()),
        budget: z.number().optional(),
        userPreferences: z.string().optional(),
      }).parse(req.body);

      // Generate AI layout
      const layoutSuggestion = await generateLayout({
        roomAnalysis,
        stylePreferences,
        budget,
        userPreferences,
      });

      // Generate moodboard
      const moodboardUrl = await generateMoodboard(layoutSuggestion);

      // Save layout to database
      const layout = await storage.createLayout({
        userId,
        layoutData: layoutSuggestion.layoutData,
        moodboard: moodboardUrl,
        budget: budget?.toString(),
        status: "completed",
      });

      res.json({
        layout,
        suggestion: layoutSuggestion,
        moodboardUrl,
      });
    } catch (error) {
      console.error("Error generating layout:", error);
      res.status(400).json({ message: "Failed to generate layout" });
    }
  });

  app.post('/api/layouts/:id/regenerate-moodboard', isAuthenticated, async (req: any, res) => {
    try {
      const layoutId = parseInt(req.params.id);
      const layout = await storage.getLayoutById(layoutId);
      if (!layout || layout.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Layout not found" });
      }

      // Generate new moodboard
      const layoutSuggestion = {
        layoutData: layout.layoutData,
        moodboardDescription: `Interior design layout for ${layout.layoutData?.roomType || 'room'} with modern styling`,
        productRecommendations: [],
        estimatedCost: 0
      };

      const moodboardUrl = await generateMoodboard(layoutSuggestion as any);
      
      // Update layout with new moodboard
      const updatedLayout = await storage.updateLayout(layoutId, {
        moodboard: moodboardUrl,
        isPhotorealistic: true,
      });

      res.json({
        layout: updatedLayout,
        moodboardUrl,
      });
    } catch (error) {
      console.error("Error regenerating moodboard:", error);
      res.status(400).json({ message: "Failed to regenerate moodboard" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
