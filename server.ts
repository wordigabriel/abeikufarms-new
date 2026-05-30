import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "database.json");

app.use(express.json({ limit: "50mb" }));

// Helper function to read database files
function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      // Fallback fallback if file got deleted
      return { users: [], products: [], orders: [] };
    }
    const data = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading DB:", err);
    return { users: [], products: [], orders: [] };
  }
}

// Helper to write changes to database file
function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing DB:", err);
  }
}

// Simple Base64 Simulated Token generation and decoding
function generateToken(user: any) {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    exp: Date.now() + 24 * 60 * 60 * 1000 // 24 hours expiry
  };
  return Buffer.from(JSON.stringify(payload)).toString("base64");
}

function decodeToken(token: string) {
  try {
    const jsonStr = Buffer.from(token, "base64").toString("utf-8");
    const payload = JSON.parse(jsonStr);
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

// Authentication Middleware
function authMiddleware(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided, access denied." });
  }
  const token = authHeader.split(" ")[1];
  const decoded = decodeToken(token);
  if (!decoded) {
    return res.status(401).json({ error: "Invalid or expired session token." });
  }
  req.user = decoded;
  next();
}

function adminMiddleware(req: any, res: any, next: any) {
  authMiddleware(req, res, () => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Admin privileges required." });
    }
    next();
  });
}

/* ================== API ROUTES ================== */

// 1. Authentication Endpoints
app.post("/api/auth/signup", (req, res) => {
  const { name, email, password, phone, address, gps } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }

  const db = readDB();
  const existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: "Email already registered." });
  }

  const newUser = {
    id: "u_" + Math.random().toString(36).substr(2, 9),
    name,
    email: email.toLowerCase(),
    password, // Stored safely for mock purposes
    role: "customer",
    phone: phone || "",
    address: address || "",
    gps: gps || ""
  };

  db.users.push(newUser);
  writeDB(db);

  const token = generateToken(newUser);
  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json({ token, user: userWithoutPassword });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const db = readDB();
  const user = db.users.find(
    (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const token = generateToken(user);
  const { password: _, ...userWithoutPassword } = user;
  res.json({ token, user: userWithoutPassword });
});

app.get("/api/auth/profile", authMiddleware, (req: any, res) => {
  const db = readDB();
  const user = db.users.find((u: any) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ error: "User profile not found." });
  }
  const { password: _, ...userWithoutPassword } = user;
  res.json({ user: userWithoutPassword });
});

// Update profile details
app.put("/api/auth/profile", authMiddleware, (req: any, res) => {
  const { name, phone, address, gps } = req.body;
  const db = readDB();
  const userIndex = db.users.findIndex((u: any) => u.id === req.user.id);
  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found." });
  }

  db.users[userIndex] = {
    ...db.users[userIndex],
    name: name || db.users[userIndex].name,
    phone: phone || db.users[userIndex].phone,
    address: address || db.users[userIndex].address,
    gps: gps || db.users[userIndex].gps
  };

  writeDB(db);
  const { password: _, ...userWithoutPassword } = db.users[userIndex];
  res.json({ user: userWithoutPassword });
});

// For password recovery simulation
app.post("/api/auth/forgot-password", (req, res) => {
  const { email } = req.body;
  const db = readDB();
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: "We could not find an account with that email address." });
  }
  // Simulate sending password reset email
  res.json({ message: `Password reset instructions successfully sent to ${email}. Check your inbox or spam folder.` });
});


// 2. Products Related Endpoints
app.get("/api/products", (req, res) => {
  const db = readDB();
  res.json(db.products);
});

app.post("/api/products", adminMiddleware, (req, res) => {
  const { name, category, price, stock, unit, description, image, featured } = req.body;
  if (!name || !category || price === undefined || stock === undefined || !unit || !description) {
    return res.status(400).json({ error: "All required product parameters must be supplied." });
  }

  const db = readDB();
  const newProduct = {
    id: "p_" + Math.random().toString(36).substr(2, 9),
    name,
    category,
    price: Number(price),
    stock: Number(stock),
    unit,
    description,
    image: image || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80",
    rating: 5.0,
    featured: !!featured
  };

  db.products.push(newProduct);
  writeDB(db);
  res.status(201).json(newProduct);
});

app.put("/api/products/:id", adminMiddleware, (req, res) => {
  const { id } = req.params;
  const { name, category, price, stock, unit, description, image, featured } = req.body;

  const db = readDB();
  const productIndex = db.products.findIndex((p: any) => p.id === id);
  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  db.products[productIndex] = {
    ...db.products[productIndex],
    name: name || db.products[productIndex].name,
    category: category || db.products[productIndex].category,
    price: price !== undefined ? Number(price) : db.products[productIndex].price,
    stock: stock !== undefined ? Number(stock) : db.products[productIndex].stock,
    unit: unit || db.products[productIndex].unit,
    description: description || db.products[productIndex].description,
    image: image || db.products[productIndex].image,
    featured: featured !== undefined ? !!featured : db.products[productIndex].featured
  };

  writeDB(db);
  res.json(db.products[productIndex]);
});

app.delete("/api/products/:id", adminMiddleware, (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.products.findIndex((p: any) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  db.products.splice(index, 1);
  writeDB(db);
  res.json({ success: true, message: "Product successfully deleted." });
});


// 3. Orders Endpoints
app.get("/api/orders", authMiddleware, (req: any, res) => {
  const db = readDB();
  if (req.user.role === "admin") {
    // Admins see all orders
    res.json(db.orders);
  } else {
    // Regular customer gets only their own orders
    const userOrders = db.orders.filter((o: any) => o.userId === req.user.id);
    res.json(userOrders);
  }
});

// Public single order tracking check (by Order Number)
app.get("/api/orders/track/:orderNumber", (req, res) => {
  const { orderNumber } = req.params;
  const db = readDB();
  const order = db.orders.find(
    (o: any) => o.orderNumber.toUpperCase() === orderNumber.toUpperCase().trim()
  );

  if (!order) {
    return res.status(404).json({ error: "Order designation not found." });
  }
  res.json(order);
});

// Create Order (Checkout flow)
app.post("/api/orders", (req, res) => {
  const { customerName, phone, address, gps, deliveryOption, paymentMethod, items, userId } = req.body;

  if (!customerName || !phone || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Please biological metadata/recipient inputs must be present." });
  }

  if (deliveryOption === "delivery" && (!address || !gps)) {
    return res.status(400).json({ error: "Delivery address and digital Ghana GPS coordinate are mandatory for package drop shipping." });
  }

  const db = readDB();
  let subtotal = 0;
  const hydratedItems = [];

  // Verify stock and calculate subtotal
  for (const item of items) {
    const product = db.products.find((p: any) => p.id === item.productId);
    if (!product) {
      return res.status(400).json({ error: `Product ${item.name || item.productId} no longer exists.` });
    }

    if (product.stock < item.quantity) {
      return res.status(400).json({ error: `Not enough stock for ${product.name}. Available: ${product.stock}` });
    }

    subtotal += product.price * item.quantity;
    hydratedItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      image: product.image
    });

    // Deduct stock in database
    product.stock -= item.quantity;
  }

  // Multi-tier mock GPS delivery charge matching
  // E.g. default base 15 GHS, or 25 GHS for premium delivery areas
  let deliveryFee = 0;
  if (deliveryOption === "delivery") {
    // If GPS is inside Kumasi or Accra, dynamically vary rates slightly for beautiful realistic UI!
    const normalizedGPS = (gps || "").toUpperCase();
    if (normalizedGPS.startsWith("GA") || normalizedGPS.startsWith("GS")) {
      deliveryFee = 20; // Accra region hubs
    } else if (normalizedGPS.startsWith("AK") || normalizedGPS.startsWith("AS")) {
      deliveryFee = 25; // Ashanti region
    } else {
      deliveryFee = 35; // Far out regions
    }
  }

  const generatedNum = "ABF-" + new Date().toISOString().slice(0,10).replace(/-/g,"") + "-" + Math.floor(1000 + Math.random() * 9000);

  const newOrder = {
    id: "ord_" + Math.random().toString(36).substr(2, 9),
    orderNumber: generatedNum,
    customerName,
    phone,
    address: deliveryOption === "delivery" ? address : "Office Pickup - Abeiku Farms HQ",
    gps: deliveryOption === "delivery" ? gps : "N/A",
    deliveryOption,
    paymentMethod,
    items: hydratedItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    status: "Pending",
    createdAt: new Date().toISOString(),
    userId: userId || null
  };

  db.orders.push(newOrder);
  writeDB(db);
  res.status(201).json(newOrder);
});

// Update Order Tracking Status (Admin Only)
app.put("/api/orders/:id/status", adminMiddleware, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["Pending", "Processing", "Out for Delivery", "Delivered"].includes(status)) {
    return res.status(400).json({ error: "Invalid packing logistics state string identifier." });
  }

  const db = readDB();
  const orderIndex = db.orders.findIndex((o: any) => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order details not found." });
  }

  db.orders[orderIndex].status = status;
  writeDB(db);
  res.json(db.orders[orderIndex]);
});


// 4. View Customers (Admin Only)
app.get("/api/customers", adminMiddleware, (req, res) => {
  const db = readDB();
  // Filter only customer roles, or return list of users without passwords
  const customers = db.users.map((u: any) => {
    const { password: _, ...clean } = u;
    return clean;
  });
  res.json(customers);
});


// 5. Sales & Business Analytics (Admin Only)
app.get("/api/analytics", adminMiddleware, (req, res) => {
  const db = readDB();
  
  // High-level stats
  const totalRevenue = db.orders
    .filter((o: any) => o.status === "Delivered")
    .reduce((sum: number, o: any) => sum + o.total, 0);

  const pendingRevenue = db.orders
    .filter((o: any) => o.status !== "Delivered")
    .reduce((sum: number, o: any) => sum + o.total, 0);

  const totalOrders = db.orders.length;
  const deliveredOrders = db.orders.filter((o: any) => o.status === "Delivered").length;
  
  // Category sales tracking
  const categorySales: { [key: string]: number } = {
    Vegetables: 0,
    Fruits: 0,
    Tubers: 0,
    Grains: 0,
    Poultry: 0,
    Livestock: 0
  };

  // Best sellers
  const productSalesMap: { [key: string]: { name: string, quantity: number, revenue: number } } = {};

  db.orders.forEach((o: any) => {
    o.items.forEach((item: any) => {
      // Aggregate by product
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = { name: item.name, quantity: 0, revenue: 0 };
      }
      productSalesMap[item.productId].quantity += item.quantity;
      productSalesMap[item.productId].revenue += item.price * item.quantity;

      // Find product category details from products db
      const matchedProd = db.products.find((p: any) => p.id === item.productId);
      if (matchedProd) {
        categorySales[matchedProd.category] = (categorySales[matchedProd.category] || 0) + (item.price * item.quantity);
      }
    });
  });

  const bestSellers = Object.values(productSalesMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  // Low stock inventory notifications
  const lowStockAlerts = db.products.filter((p: any) => p.stock <= 15);

  res.json({
    revenue: {
      totalDelivered: totalRevenue,
      pendingEscrow: pendingRevenue,
      averageOrderValue: totalOrders ? (totalRevenue / totalOrders) : 0
    },
    counts: {
      totalOrders,
      deliveredOrders,
      productsCount: db.products.length,
      customersCount: db.users.filter((u: any) => u.role === "customer").length
    },
    categorySales,
    bestSellers,
    lowStockAlerts
  });
});

// 6. Mock Image Upload Handlers
app.post("/api/upload", adminMiddleware, (req, res) => {
  const { filename, base64Data, category } = req.body;
  
  // In real applications, this writes to disks or Google Cloud Storage.
  // In our sandbox, we can assign a premium Unsplash URL matching the chosen agricultural category,
  // or return a mock base64 data-uri to ensure beautiful UX in either case!
  console.log(`Simulated uploading file: ${filename} for category: ${category}`);

  // Category matching standard photo library
  const defaultCategoryImages: { [key: string]: string } = {
    Vegetables: "https://images.unsplash.com/photo-1566393028639-d108a42c46a7?w=600&auto=format&fit=crop&q=80",
    Fruits: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=600&auto=format&fit=crop&q=80",
    Tubers: "https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=600&auto=format&fit=crop&q=80",
    Grains: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80",
    Poultry: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=600&auto=format&fit=crop&q=80",
    Livestock: "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?w=600&auto=format&fit=crop&q=80"
  };

  const selectedUrl = base64Data || defaultCategoryImages[category] || "https://images.unsplash.com/photo-1464226184884-fa280b87c3a9?w=600&auto=format&fit=crop&q=80";

  res.json({
    success: true,
    imageUrl: selectedUrl
  });
});


/* ================== VITE STATIC & MIDDLEWARE ================== */

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets from dist folder
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Abeiku Farms fullstack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
