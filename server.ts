import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("affiliate.db");
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'affiliate')),
    balance REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    commission_rate REAL NOT NULL,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS affiliate_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    affiliate_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    affiliate_code TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(affiliate_id) REFERENCES users(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    affiliate_id INTEGER,
    amount REAL NOT NULL,
    commission REAL NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'paid')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(product_id) REFERENCES products(id),
    FOREIGN KEY(affiliate_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS clicks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    affiliate_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(affiliate_id) REFERENCES users(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS withdrawals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    affiliate_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(affiliate_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed admin if not exists
const adminExists = db.prepare("SELECT * FROM users WHERE role = 'admin'").get();
if (!adminExists) {
  const hashedPassword = bcrypt.hashSync("admin123", 10);
  db.prepare("INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)").run(
    "admin@affiliate.com",
    hashedPassword,
    "Admin User",
    "admin"
  );
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  const isAdmin = (req: any, res: any, next: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    next();
  };

  // Auth Routes
  app.post("/api/auth/register", (req, res) => {
    const { email, password, name } = req.body;
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const result = db.prepare("INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)").run(
        email,
        hashedPassword,
        name,
        "affiliate"
      );
      res.json({ id: result.lastInsertRowid });
    } catch (err: any) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, {
      expiresIn: "24h",
    });
    res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
    res.json({ id: user.id, email: user.email, role: user.role, name: user.name });
  });

  app.get("/api/auth/me", authenticate, (req: any, res) => {
    const user: any = db.prepare("SELECT id, email, name, role, balance FROM users WHERE id = ?").get(req.user.id);
    res.json(user);
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ success: true });
  });

  // Admin Routes
  app.get("/api/admin/stats", authenticate, isAdmin, (req, res) => {
    const totalSales = db.prepare("SELECT SUM(amount) as total FROM sales").get() as any;
    const totalAffiliates = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'affiliate'").get() as any;
    const totalProducts = db.prepare("SELECT COUNT(*) as count FROM products").get() as any;
    const pendingWithdrawals = db.prepare("SELECT SUM(amount) as total FROM withdrawals WHERE status = 'pending'").get() as any;
    
    res.json({
      totalSales: totalSales.total || 0,
      totalAffiliates: totalAffiliates.count,
      totalProducts: totalProducts.count,
      pendingWithdrawals: pendingWithdrawals.total || 0
    });
  });

  app.get("/api/admin/products", authenticate, isAdmin, (req, res) => {
    const products = db.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
    res.json(products);
  });

  app.post("/api/admin/products", authenticate, isAdmin, (req, res) => {
    const { name, description, price, commission_rate, image_url } = req.body;
    const result = db.prepare("INSERT INTO products (name, description, price, commission_rate, image_url) VALUES (?, ?, ?, ?, ?)").run(
      name, description, price, commission_rate, image_url
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/admin/affiliates", authenticate, isAdmin, (req, res) => {
    const affiliates = db.prepare("SELECT id, name, email, balance, created_at FROM users WHERE role = 'affiliate'").all();
    res.json(affiliates);
  });

  app.get("/api/admin/withdrawals", authenticate, isAdmin, (req, res) => {
    const withdrawals = db.prepare(`
      SELECT w.*, u.name as affiliate_name 
      FROM withdrawals w 
      JOIN users u ON w.affiliate_id = u.id 
      ORDER BY w.created_at DESC
    `).all();
    res.json(withdrawals);
  });

  app.post("/api/admin/withdrawals/:id/approve", authenticate, isAdmin, (req, res) => {
    const { id } = req.params;
    const withdrawal: any = db.prepare("SELECT * FROM withdrawals WHERE id = ?").get(id);
    if (!withdrawal || withdrawal.status !== 'pending') return res.status(400).json({ error: "Invalid withdrawal" });

    const update = db.transaction(() => {
      db.prepare("UPDATE withdrawals SET status = 'approved' WHERE id = ?").run(id);
      db.prepare("UPDATE users SET balance = balance - ? WHERE id = ?").run(withdrawal.amount, withdrawal.affiliate_id);
    });
    update();
    res.json({ success: true });
  });

  // Affiliate Routes
  app.get("/api/affiliate/stats", authenticate, (req: any, res) => {
    const totalEarnings = db.prepare("SELECT SUM(commission) as total FROM sales WHERE affiliate_id = ?").get(req.user.id) as any;
    const totalClicks = db.prepare("SELECT COUNT(*) as count FROM clicks WHERE affiliate_id = ?").get(req.user.id) as any;
    const totalSales = db.prepare("SELECT COUNT(*) as count FROM sales WHERE affiliate_id = ?").get(req.user.id) as any;
    
    res.json({
      totalEarnings: totalEarnings.total || 0,
      totalClicks: totalClicks.count,
      totalSales: totalSales.count
    });
  });

  app.get("/api/affiliate/products", authenticate, (req: any, res) => {
    const products = db.prepare(`
      SELECT p.*, ap.affiliate_code 
      FROM products p 
      LEFT JOIN affiliate_products ap ON p.id = ap.product_id AND ap.affiliate_id = ?
    `).all(req.user.id);
    res.json(products);
  });

  app.post("/api/affiliate/products/:id/join", authenticate, (req: any, res) => {
    const productId = req.params.id;
    const affiliateCode = Math.random().toString(36).substring(2, 10);
    try {
      db.prepare("INSERT INTO affiliate_products (affiliate_id, product_id, affiliate_code) VALUES (?, ?, ?)").run(
        req.user.id, productId, affiliateCode
      );
      res.json({ affiliate_code: affiliateCode });
    } catch (err) {
      res.status(400).json({ error: "Already an affiliate for this product" });
    }
  });

  app.get("/api/affiliate/withdrawals", authenticate, (req: any, res) => {
    const withdrawals = db.prepare("SELECT * FROM withdrawals WHERE affiliate_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json(withdrawals);
  });

  app.post("/api/affiliate/withdrawals", authenticate, (req: any, res) => {
    const { amount } = req.body;
    const user: any = db.prepare("SELECT balance FROM users WHERE id = ?").get(req.user.id);
    if (amount > user.balance) return res.status(400).json({ error: "Insufficient balance" });

    db.prepare("INSERT INTO withdrawals (affiliate_id, amount) VALUES (?, ?)").run(req.user.id, amount);
    res.json({ success: true });
  });

  // Public Tracking Route
  app.get("/go/:code", (req, res) => {
    const { code } = req.params;
    const affiliateProduct: any = db.prepare("SELECT * FROM affiliate_products WHERE affiliate_code = ?").get(code);
    if (!affiliateProduct) return res.status(404).send("Invalid link");

    db.prepare("INSERT INTO clicks (affiliate_id, product_id, ip_address) VALUES (?, ?, ?)").run(
      affiliateProduct.affiliate_id, affiliateProduct.product_id, req.ip
    );

    // In a real app, this would redirect to the actual product page
    // For this demo, we'll redirect back to the app with a success message or just a landing page
    res.redirect(`/?ref=${code}`);
  });

  // Mock Sale Route (for testing)
  app.post("/api/test/sale", (req, res) => {
    const { code, amount } = req.body;
    const ap: any = db.prepare(`
      SELECT ap.*, p.commission_rate 
      FROM affiliate_products ap 
      JOIN products p ON ap.product_id = p.id 
      WHERE ap.affiliate_code = ?
    `).get(code);

    if (!ap) return res.status(404).json({ error: "Invalid code" });

    const commission = (amount * ap.commission_rate) / 100;
    
    const recordSale = db.transaction(() => {
      db.prepare("INSERT INTO sales (product_id, affiliate_id, amount, commission) VALUES (?, ?, ?, ?)").run(
        ap.product_id, ap.affiliate_id, amount, commission
      );
      db.prepare("UPDATE users SET balance = balance + ? WHERE id = ?").run(commission, ap.affiliate_id);
    });
    recordSale();

    res.json({ success: true, commission });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
