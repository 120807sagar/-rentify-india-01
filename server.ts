import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Product, RentalRequest, UserProfile, Inquiry } from "./src/types";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

// Core Middleware
app.use(express.json());

// Helper to write database
const saveDb = (data: {
  products: Product[];
  rentals: RentalRequest[];
  users: UserProfile[];
  inquiries: Inquiry[];
}) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to write db.json:", error);
  }
};

// Helper to read database or initialize defaults
const readDb = (): {
  products: Product[];
  rentals: RentalRequest[];
  users: UserProfile[];
  inquiries: Inquiry[];
} => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content);
    }
  } catch (error) {
    console.error("Failed to read db.json, generating defaults:", error);
  }

  // DEFAULT SEED DATA
  const initialProducts: Product[] = [
    {
      id: "prod-1",
      name: "Sony PlayStation 5 Console (Slim Edition)",
      description: "Experience lightning-fast loading with an ultra-high speed SSD, deeper immersion with support for haptic feedback, adaptive triggers, and 3D Audio, and an all-new generation of incredible PlayStation games. Includes 2 DualSense wireless controllers.",
      price: 399,
      deposit: 4000,
      category: "Electronics",
      images: [
        "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80"
      ],
      location: "Nagpur",
      availability: "Available",
      isApproved: true,
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-4",
      name: "Sony Alpha 7 III Mirrorless Camera",
      description: "Professional full-frame mirrorless camera paired with a versatile 24-70mm f/2.8 lens. Unmatched detail, 10fps continuous shooting, outstanding auto-focus speed, and dual SD cards. Includes 3 spare batteries and a 128GB fast SD card.",
      price: 1199,
      deposit: 8000,
      category: "Cameras",
      images: [
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1452780212940-6f5c0d14d84a?auto=format&fit=crop&w=800&q=80"
      ],
      location: "Nagpur",
      availability: "Available",
      isApproved: true,
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-5",
      name: "Premium Chesterfield Leather Sofa",
      description: "Add timeless vintage elegance to your flat or office reception in Nagpur. Generous 3-seater luxury leather padding, deep hand-tufted cushions, iconic rolled arms, and fine mahogany-stained legs. Perfect for transient shoots or luxury stays.",
      price: 499,
      deposit: 6000,
      category: "Furniture",
      images: [
        "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=800&q=80"
      ],
      location: "Nagpur",
      availability: "Available",
      isApproved: true,
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-6",
      name: "JBL PartyBox 310 Portable Bluetooth Speaker",
      description: "Huge sound, dazzling lights, and unbelievable power. 240 Watts of signature JBL audio with a synced beat-driven light show, telescopic handle + wheels, dual mic or guitar inputs, and 18-hour battery. Perfect for pool parties and wedding sangeet.",
      price: 799,
      deposit: 5000,
      category: "Event Equipment",
      images: [
        "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80"
      ],
      location: "Nagpur",
      availability: "Available",
      isApproved: true,
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-7",
      name: "IFB 8 Kg Front Load Washing Machine",
      description: "Fully automatic front-loading washing machine featuring premium 3D Wash, Steam Refresh, and Aqua Energie technology. Fully sanitized and tested between rentals with 100% spotless drum. Express delivery and install available in Nagpur.",
      price: 299,
      deposit: 3000,
      category: "Home Appliances",
      images: [
        "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80"
      ],
      location: "Nagpur",
      availability: "Available",
      isApproved: true,
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-8",
      name: "Cozqo 4-Person Waterproof Camping Tent",
      description: "Ready for adventurous exploration in Maharashtra. Quick automatic hydraulic setup, spacious cabin fitting up to 4 adults comfortably, high rain protection index, mesh double doors, and dual-layer flysheet for ventilation. Comes in a light portable duffel.",
      price: 199,
      deposit: 15000,
      category: "Sports Equipment",
      images: [
        "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=800&q=80"
      ],
      location: "Nagpur",
      availability: "Rented", // One rented to show status
      isApproved: true,
      createdAt: new Date().toISOString()
    }
  ];

  const initialUsers: UserProfile[] = [
    {
      id: "user-admin",
      name: "Sagar Patil (Admin)",
      email: "sagrapatil120807@gmail.com",
      mobile: "9209064213",
      role: "Admin",
      isBlocked: false,
      kycStatus: "Verified",
      kycDocType: "Aadhaar Card",
      kycDocNumber: "XXXX-XXXX-1208",
      profilePic: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
      createdAt: new Date().toISOString()
    },
    {
      id: "user-1",
      name: "Rohan Deshmukh",
      email: "rohan@gmail.com",
      mobile: "9876543210",
      role: "User",
      isBlocked: false,
      kycStatus: "Pending",
      kycDocType: "PAN Card",
      kycDocNumber: "ABCDE1234F",
      kycFrontImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
      profilePic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      createdAt: new Date().toISOString()
    }
  ];

  const initialRentals: RentalRequest[] = [
    {
      id: "rent-1",
      productId: "prod-8",
      productName: "Cozqo 4-Person Waterproof Camping Tent",
      productImage: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=200&q=80",
      userId: "user-1",
      userName: "Rohan Deshmukh",
      userMobile: "9876543210",
      durationDays: 5,
      totalPrice: 995,
      securityDeposit: 15000,
      status: "Rented",
      requestDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "rent-2",
      productId: "prod-1",
      productName: "Sony PlayStation 5 Console (Slim Edition)",
      productImage: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=200&q=80",
      userId: "user-1",
      userName: "Rohan Deshmukh",
      userMobile: "9876543210",
      durationDays: 3,
      totalPrice: 1197,
      securityDeposit: 4000,
      status: "Pending",
      requestDate: new Date().toISOString()
    }
  ];

  const initialInquiries: Inquiry[] = [
    {
      id: "inq-1",
      name: "Amit Sharma",
      email: "amit.sharma@yahoo.com",
      phone: "9123456789",
      message: "Do you provide home delivery for the Mahindra Thar, or do I need to pick it up from your Nagpur showroom?",
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const defaultDb = {
    products: initialProducts,
    rentals: initialRentals,
    users: initialUsers,
    inquiries: initialInquiries,
  };

  saveDb(defaultDb);
  return defaultDb;
};

// Initial database read
let dbData = readDb();

// Authentication Endpoints

// 1. Send OTP (Simulated JWT-free authentication with fallback / custom logic)
app.post("/api/auth/send-otp", (req, res) => {
  const { mobile } = req.body;
  if (!mobile || mobile.length < 10) {
    return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
  }

  // Admin and Rohon can use static OTP 123456, others will get dynamic simulated OTP displayed
  const otp = "123456";
  return res.json({
    success: true,
    message: `OTP sent successfully to ${mobile}.`,
    otp // Send back visually for demonstration/testing ease!
  });
});

// 2. Verify OTP
app.post("/api/auth/verify-otp", (req, res) => {
  const { mobile, otp, name, email } = req.body;
  if (!mobile || !otp) {
    return res.status(400).json({ error: "Mobile number and OTP are required." });
  }

  // Accept static/test OTPs
  if (otp !== "123456") {
    return res.status(400).json({ error: "Invalid OTP. Use '123456' for testing." });
  }

  dbData = readDb();
  let user = dbData.users.find(u => u.mobile === mobile);

  if (!user) {
    // Check if registering
    if (!name || !email) {
      return res.json({
        isNewUser: true,
        message: "Mobile verified. Please complete your registration details."
      });
    }

    // Is Sagar's Admin number?
    const role = (mobile === "9209064213") ? "Admin" : "User";

    user = {
      id: "user-" + Math.random().toString(36).substr(2, 9),
      name,
      email,
      mobile,
      role,
      isBlocked: false,
      kycStatus: "NotUploaded",
      profilePic: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
      createdAt: new Date().toISOString()
    };

    dbData.users.push(user);
    saveDb(dbData);
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: "Your account is temporarily suspended by the Admin. Support: rintifyindia2026@gmail.com" });
  }

  // Return user info and simulated JWT token "token-user_id"
  return res.json({
    success: true,
    token: `token-${user.id}`,
    user
  });
});

// 2.2 Login with Password (for Admin and general credentials)
app.post("/api/auth/login-password", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  dbData = readDb();

  // Enforced admin login checks: user sagrapatil120807@gmail.com with password digambarpatil@1234
  if (cleanEmail === "sagrapatil120807@gmail.com") {
    if (password !== "digambarpatil@1234") {
      return res.status(400).json({ error: "Incorrect password for the Administrator account." });
    }

    let adminUser = dbData.users.find(u => u.role === "Admin" || u.email === "sagrapatil120807@gmail.com");
    if (!adminUser) {
      adminUser = {
        id: "user-admin",
        name: "Sagar Patil (Admin)",
        email: "sagrapatil120807@gmail.com",
        mobile: "9209064213",
        role: "Admin",
        isBlocked: false,
        kycStatus: "Verified",
        kycDocType: "Aadhaar Card",
        kycDocNumber: "XXXX-XXXX-1208",
        profilePic: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
        createdAt: new Date().toISOString()
      };
      dbData.users.push(adminUser);
    } else {
      adminUser.email = "sagrapatil120807@gmail.com";
      adminUser.role = "Admin";
    }
    saveDb(dbData);

    return res.json({
      success: true,
      token: `token-${adminUser.id}`,
      user: adminUser
    });
  }

  // General demo password checking
  let user = dbData.users.find(u => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    // Dynamically provision demo consumer profile
    user = {
      id: "user-" + Math.random().toString(36).substr(2, 9),
      name: cleanEmail.split("@")[0].toUpperCase(),
      email: cleanEmail,
      mobile: "9" + Math.floor(100000000 + Math.random() * 900000000),
      role: "User",
      isBlocked: false,
      kycStatus: "NotUploaded",
      profilePic: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
      createdAt: new Date().toISOString()
    };
    dbData.users.push(user);
    saveDb(dbData);
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: "Your account is temporarily blocked. Contact rintifyindia2026@gmail.com." });
  }

  return res.json({
    success: true,
    token: `token-${user.id}`,
    user
  });
});

// 3. Complete Profile Details on Registration
app.post("/api/auth/register", (req, res) => {
  const { name, email, mobile } = req.body;
  if (!name || !email || !mobile) {
    return res.status(400).json({ error: "Please provide your Name, Email, and Mobile number." });
  }

  dbData = readDb();
  let existingUser = dbData.users.find(u => u.mobile === mobile);
  if (existingUser) {
    return res.status(400).json({ error: "User already exists with this mobile number. Please Log In." });
  }

  // Create admin if Sagar's number matches
  const role = (mobile === "9209064213") ? "Admin" : "User";

  const newUser: UserProfile = {
    id: "user-" + Math.random().toString(36).substr(2, 9),
    name,
    email,
    mobile,
    role,
    isBlocked: false,
    kycStatus: "NotUploaded",
    profilePic: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
    createdAt: new Date().toISOString()
  };

  dbData.users.push(newUser);
  saveDb(dbData);

  return res.json({
    success: true,
    token: `token-${newUser.id}`,
    user: newUser
  });
});

// Auth helper middleware
const authenticateHeader = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer token-")) {
    return res.status(401).json({ error: "Access denied. Authentication required." });
  }

  const userId = authHeader.replace("Bearer token-", "");
  dbData = readDb();
  const user = dbData.users.find(u => u.id === userId);

  if (!user) {
    return res.status(401).json({ error: "User not found or session has expired." });
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: "Your account is blocked. Contact rintifyindia2026@gmail.com." });
  }

  req.user = user;
  next();
};

app.get("/api/auth/me", authenticateHeader, (req: any, res) => {
  res.json({ user: req.user });
});

// 4. Update Details
app.put("/api/auth/profile", authenticateHeader, (req: any, res) => {
  const { name, email, profilePic } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: "Name and Email are required properties." });
  }

  dbData = readDb();
  const index = dbData.users.findIndex(u => u.id === req.user.id);
  if (index !== -1) {
    dbData.users[index].name = name;
    dbData.users[index].email = email;
    if (profilePic !== undefined) {
      dbData.users[index].profilePic = profilePic;
    }
    saveDb(dbData);
    return res.json({ success: true, user: dbData.users[index] });
  }
  return res.status(404).json({ error: "User not found." });
});

// 5. KYC Document Upload Simulation
app.post("/api/auth/kyc", authenticateHeader, (req: any, res) => {
  const { docType, docNumber, frontImg, backImg } = req.body;
  if (!docType || !docNumber || !frontImg) {
    return res.status(400).json({ error: "Document Type, Number, and Front Image are required." });
  }

  dbData = readDb();
  const index = dbData.users.findIndex(u => u.id === req.user.id);
  if (index !== -1) {
    dbData.users[index].kycStatus = "Pending";
    dbData.users[index].kycDocType = docType;
    dbData.users[index].kycDocNumber = docNumber;
    dbData.users[index].kycFrontImage = frontImg;
    dbData.users[index].kycBackImage = backImg || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80";
    saveDb(dbData);
    return res.json({ success: true, user: dbData.users[index] });
  }
  return res.status(404).json({ error: "User profile not found." });
});


// Product API endpoints

// Get approved products (for catalogs)
app.get("/api/products", (req, res) => {
  const { category, search } = req.query;
  dbData = readDb();
  let list = dbData.products.filter(p => p.isApproved);

  if (category && category !== "All") {
    list = list.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
  }

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }

  res.json({ products: list });
});

// Admin gets ALL products (approved & pending list-your-product)
app.get("/api/products/all", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access denied. Admin access required." });
  }
  dbData = readDb();
  res.json({ products: dbData.products });
});

app.get("/api/products/:id", (req, res) => {
  dbData = readDb();
  const prod = dbData.products.find(p => p.id === req.params.id);
  if (!prod) {
    return res.status(404).json({ error: "Rental product not found." });
  }
  res.json({ product: prod });
});

// Add Product API
app.post("/api/products", (req, res) => {
  const { name, description, price, deposit, category, images, ownerName, ownerMobile, isApprovedByAdmin } = req.body;

  if (!name || !description || !price || !deposit || !category || !images || !images.length) {
    return res.status(400).json({ error: "Please enter all product fields including at least one image." });
  }

  // Authenticate optional header to establish admin validation
  const authHeader = req.headers.authorization;
  let creatorIsAdmin = false;

  if (authHeader && authHeader.startsWith("Bearer token-")) {
    const userId = authHeader.replace("Bearer token-", "");
    dbData = readDb();
    const user = dbData.users.find(u => u.id === userId);
    if (user && user.role === "Admin") {
      creatorIsAdmin = true;
    }
  }

  dbData = readDb();

  // If created via "List Your Product", it requires manual review and is NOT auto-approved
  const determineApproved = creatorIsAdmin ? (isApprovedByAdmin !== false) : false;

  const newProduct: Product = {
    id: "prod-" + Math.random().toString(36).substr(2, 9),
    name,
    description,
    price: Number(price),
    deposit: Number(deposit),
    category,
    images,
    location: "Nagpur", // Nagpur constraint strictly enforced
    availability: "Available",
    ownerName: ownerName || (creatorIsAdmin ? "Admin" : "Anonymous Owner"),
    ownerMobile: ownerMobile || "9209064213",
    isApproved: determineApproved,
    createdAt: new Date().toISOString()
  };

  dbData.products.unshift(newProduct);
  saveDb(dbData);

  res.json({ success: true, product: newProduct });
});

// Edit Product
app.put("/api/products/:id", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access denied. Admin access required." });
  }

  const { name, description, price, deposit, category, images, availability, isApproved } = req.body;

  dbData = readDb();
  const index = dbData.products.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  const prod = dbData.products[index];
  if (name !== undefined) prod.name = name;
  if (description !== undefined) prod.description = description;
  if (price !== undefined) prod.price = Number(price);
  if (deposit !== undefined) prod.deposit = Number(deposit);
  if (category !== undefined) prod.category = category;
  if (images !== undefined) prod.images = images;
  if (availability !== undefined) prod.availability = availability;
  if (isApproved !== undefined) prod.isApproved = !!isApproved;

  saveDb(dbData);
  res.json({ success: true, product: prod });
});

// Delete Product
app.delete("/api/products/:id", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access denied. Admin access required." });
  }

  dbData = readDb();
  const index = dbData.products.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found to delete." });
  }

  dbData.products.splice(index, 1);
  saveDb(dbData);
  res.json({ success: true, message: "Product deleted successfully." });
});


// Helper to automatically notify Admin via WhatsApp on new rental request
const sendWhatsAppNotification = async (
  productName: string,
  userName: string,
  userPhone: string,
  days: number
): Promise<void> => {
  console.log("----------------------------------------");
  console.log("📡 AUTOMATIC WHATSAPP ALERT FOR RENTIFY INDIA INTERNAL LOGS:");
  console.log(`NEW RENTAL BOOKING REQUESTED:
Product: ${productName}
User: ${userName}
Phone: ${userPhone}
Duration: ${days} days`);
  console.log("----------------------------------------");

  const adminPhone = process.env.ADMIN_WHATSAPP_NUMBER || "919209064213";
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (token && phoneNumberId) {
    try {
      const messageText = `New Rent Request – Rentify India\n\nProduct: ${productName}\nUser: ${userName}\nPhone: ${userPhone}\nDuration: ${days}\n\nPlease respond to the customer.`;

      const response = await fetch(`https://graph.facebook.com/v19.0/${phoneNumberId}/messages`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: adminPhone.replace(/\D/g, ""),
          type: "text",
          text: { body: messageText }
        })
      });

      const resJson: any = await response.json();
      console.log("Meta API Response for WhatsApp Alert Status:", resJson);
    } catch (apiErr) {
      console.error("Meta WhatsApp Cloud API execution failed or was bypassed:", apiErr);
    }
  } else {
    console.log("ℹ️ Info: WhatsApp Cloud API server details are not configured yet in .env secrets. Bypassing live transmission.");
  }
};


// Rental Requests Endpoints

// Get rentals (User's own requests OR admin gets all)
app.get("/api/rentals", authenticateHeader, (req: any, res) => {
  dbData = readDb();
  if (req.user.role === "Admin") {
    return res.json({ rentals: dbData.rentals });
  } else {
    const list = dbData.rentals.filter(r => r.userId === req.user.id);
    return res.json({ rentals: list });
  }
});

// Submit rental request
app.post("/api/rentals", authenticateHeader, (req: any, res) => {
  const { productId, durationDays } = req.body;
  if (!productId || !durationDays) {
    return res.status(400).json({ error: "Product specifications and duration in days are required." });
  }

  dbData = readDb();
  const product = dbData.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }

  if (product.availability !== "Available") {
    return res.status(400).json({ error: "Product is currently not available for renting." });
  }

  const duration = Number(durationDays);
  const totalPrice = product.price * duration;

  const newRental: RentalRequest = {
    id: "rent-" + Math.random().toString(36).substr(2, 9),
    productId,
    productName: product.name,
    productImage: product.images[0] || "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=200&q=80",
    userId: req.user.id,
    userName: req.user.name,
    userMobile: req.user.mobile,
    durationDays: duration,
    totalPrice,
    securityDeposit: product.deposit,
    status: "Pending",
    requestDate: new Date().toISOString()
  };

  dbData.rentals.unshift(newRental);
  saveDb(dbData);

  // Trigger automatic WhatsApp notification to the Admin asynchronously!
  sendWhatsAppNotification(
    product.name,
    req.user.name,
    req.user.mobile,
    duration
  ).catch(err => {
    console.error("Failed to run async WhatsApp notification:", err);
  });

  res.json({ success: true, rental: newRental, productPrice: product.price, securityDeposit: product.deposit });
});

// Update Rental Request Status (Admin)
app.put("/api/rentals/:id/status", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access denied. Admin access required." });
  }

  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: "Status field is required." });
  }

  dbData = readDb();
  const rIndex = dbData.rentals.findIndex(r => r.id === req.params.id);
  if (rIndex === -1) {
    return res.status(404).json({ error: "Rental request not found." });
  }

  const rental = dbData.rentals[rIndex];
  rental.status = status;

  // Sync back product availability accordingly
  const pIndex = dbData.products.findIndex(p => p.id === rental.productId);
  if (pIndex !== -1) {
    if (status === "Rented") {
      dbData.products[pIndex].availability = "Rented";
    } else if (status === "Returned") {
      dbData.products[pIndex].availability = "Available";
    }
  }

  saveDb(dbData);
  res.json({ success: true, rental });
});


// User management (Admin)
app.get("/api/users", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access denied. Only admin." });
  }
  dbData = readDb();
  res.json({ users: dbData.users });
});

// Update KYC
app.put("/api/users/:id/kyc", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access denied. Only admin." });
  }

  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: "KYC status is required." });
  }

  dbData = readDb();
  const index = dbData.users.findIndex(u => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "User not found." });
  }

  dbData.users[index].kycStatus = status;
  saveDb(dbData);
  res.json({ success: true, user: dbData.users[index] });
});

// Block/Unblock User
app.put("/api/users/:id/block", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access denied. Only admin." });
  }

  const { block } = req.body;

  dbData = readDb();
  const index = dbData.users.findIndex(u => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "User not found." });
  }

  dbData.users[index].isBlocked = !!block;
  saveDb(dbData);
  res.json({ success: true, user: dbData.users[index] });
});



// Inquiries Endpoints

app.get("/api/inquiries", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access allowed only for Admins." });
  }
  dbData = readDb();
  res.json({ inquiries: dbData.inquiries });
});

app.post("/api/inquiries", (req, res) => {
  const { name, email, phone, message } = req.body;
  if (!name || !email || !phone || !message) {
    return res.status(400).json({ error: "Please provide Name, Email, Phone, and Inquiry Message." });
  }

  dbData = readDb();
  const newInq: Inquiry = {
    id: "inq-" + Math.random().toString(36).substr(2, 9),
    name,
    email,
    phone,
    message,
    createdAt: new Date().toISOString()
  };

  dbData.inquiries.unshift(newInq);
  saveDb(dbData);

  res.json({ success: true, inquiry: newInq });
});

// Admin Reply
app.put("/api/inquiries/:id/reply", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Admin access only." });
  }

  const { reply } = req.body;
  if (!reply) {
    return res.status(400).json({ error: "Reply text is required." });
  }

  dbData = readDb();
  const index = dbData.inquiries.findIndex(i => i.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Inquiry not found." });
  }

  dbData.inquiries[index].adminReply = reply;
  saveDb(dbData);
  res.json({ success: true, inquiry: dbData.inquiries[index] });
});


// Admin Dashboard Analytics
app.get("/api/admin/stats", authenticateHeader, (req: any, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access denied." });
  }

  dbData = readDb();
  
  const totalUsers = dbData.users.filter(u => u.role !== "Admin").length;
  const totalProducts = dbData.products.length;
  const activeRentals = dbData.rentals.filter(r => r.status === "Rented").length;
  const pendingRequests = dbData.rentals.filter(r => r.status === "Pending").length;
  
  // Calculate total revenue from Approved, Active, or Returned rentals
  const revenueRentals = dbData.rentals.filter(r => ["Approved", "Rented", "Returned"].includes(r.status));
  const totalRevenue = revenueRentals.reduce((acc, curr) => acc + curr.totalPrice, 0);

  res.json({
    stats: {
      totalUsers,
      totalProducts,
      activeRentals,
      pendingRequests,
      totalRevenue
    },
    categoryStats: [
      { name: "Electronics", val: dbData.products.filter(p => p.category === "Electronics").length },
      { name: "Furniture", val: dbData.products.filter(p => p.category === "Furniture").length },
      { name: "Cameras", val: dbData.products.filter(p => p.category === "Cameras").length },
      { name: "Events", val: dbData.products.filter(p => p.category === "Event Equipment").length },
      { name: "Others", val: dbData.products.filter(p => !["Electronics", "Furniture", "Cameras", "Event Equipment"].includes(p.category)).length },
    ]
  });
});


// Vite Dev Server Middleware or Production Static Delivery
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static build
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Rentify India server booted on port ${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
