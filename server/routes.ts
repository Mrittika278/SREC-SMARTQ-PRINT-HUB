import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertOrderSchema, insertPaymentSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

export function registerRoutes(app: Express): Server {
  // Setup authentication routes
  setupAuth(app);

  // File upload endpoint
  app.post("/api/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({ 
        fileUrl, 
        fileName: req.file.originalname,
        size: req.file.size 
      });
    } catch (error) {
      res.status(500).json({ message: "File upload failed" });
    }
  });

  // Create order endpoint
  app.post("/api/orders", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const orderData = insertOrderSchema.parse({
        ...req.body,
        userId: req.user!.id,
      });

      const order = await storage.createOrder(orderData);
      res.status(201).json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid order data" });
    }
  });

  // Get user orders
  app.get("/api/orders", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const orders = await storage.getOrdersByUser(req.user!.id);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Get orders by location (for operators)
  app.get("/api/orders/location/:location", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { role } = req.user!;
      const { location } = req.params;

      // Check if user is authorized for this location
      if (role === 'library_operator' && location !== 'library') {
        return res.status(403).json({ message: "Unauthorized for this location" });
      }
      if (role === 'foodcourt_operator' && location !== 'foodcourt') {
        return res.status(403).json({ message: "Unauthorized for this location" });
      }

      const orders = await storage.getOrdersByLocation(location);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Update order status
  app.patch("/api/orders/:id/status", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const { status } = req.body;

      if (!['pending', 'in_progress', 'completed'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      await storage.updateOrderStatus(id, status);
      res.json({ message: "Order status updated" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // Create payment
  app.post("/api/payments", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const paymentData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(paymentData);
      res.status(201).json(payment);
    } catch (error) {
      res.status(400).json({ message: "Invalid payment data" });
    }
  });

  // Update payment status (webhook endpoint)
  app.post("/api/payments/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status, txnId } = req.body;

      await storage.updatePaymentStatus(id, status, txnId);
      res.json({ message: "Payment status updated" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update payment status" });
    }
  });

  // Get rates by location
  app.get("/api/rates/:location", async (req, res) => {
    try {
      const { location } = req.params;
      const rates = await storage.getRatesByLocation(location);
      
      if (!rates) {
        // Return default rates if none found
        const defaultRates = {
          location,
          bwRate: "3.00",
          colorRate: "8.00",
          bindingRate: "15.00",
          posterRate: "25.00"
        };
        res.json(defaultRates);
      } else {
        res.json(rates);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch rates" });
    }
  });

  // Update rates (for operators)
  app.patch("/api/rates/:location", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { role } = req.user!;
      const { location } = req.params;

      // Check if user is authorized for this location
      if (role === 'library_operator' && location !== 'library') {
        return res.status(403).json({ message: "Unauthorized for this location" });
      }
      if (role === 'foodcourt_operator' && location !== 'foodcourt') {
        return res.status(403).json({ message: "Unauthorized for this location" });
      }

      const updatedRates = await storage.updateRates(location, req.body);
      res.json(updatedRates);
    } catch (error) {
      res.status(500).json({ message: "Failed to update rates" });
    }
  });

  // Update wallet balance
  app.patch("/api/wallet", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { amount } = req.body;
      await storage.updateWalletBalance(req.user!.id, amount);
      res.json({ message: "Wallet balance updated" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update wallet balance" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', (req, res, next) => {
    // Add authentication check for file access
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  });

  const httpServer = createServer(app);
  return httpServer;
}
