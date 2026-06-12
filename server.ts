import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import crypto from "crypto";

const app = express();
const PORT = 3000;

// Request body parsers
app.use(express.json());

// Path to durable local database
const DB_FILE = path.join(process.cwd(), "db_local.json");

// Define basic SHA-256 hash helper
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Global Types (imported locally to prevent ts difficulties in bundle)
import { User, Studio, ServicePackage, PortfolioItem, Booking, Review, ChatMessage, AppNotification } from "./src/types";

interface DBData {
  users: User[];
  studios: Studio[];
  services: ServicePackage[];
  portfolio: PortfolioItem[];
  bookings: Booking[];
  reviews: Review[];
  chats: ChatMessage[];
  notifications: AppNotification[];
}

// Dynamic Gemini API client setup
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Initialize database with premium seed data
function initDB(): DBData {
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content) as DBData;
    } catch (e) {
      console.error("Failed to parse local DB, re-initializing...", e);
    }
  }

  // Seed standard admin, some creators, and some clients
  const seedUsers: User[] = [
    {
      id: "usr_admin",
      name: "Super Admin",
      email: "admin@marketplace.com",
      phone: "+91 9999999999",
      password: hashPassword("Admin123!"),
      role: "admin",
      location: "Mumbai, Maharashtra"
    },
    {
      id: "usr_owner1",
      name: "Amit Sharma",
      email: "amit@shutterandsoul.com",
      phone: "+91 9876543210",
      password: hashPassword("Owner123!"),
      role: "studio_owner",
      location: "Mumbai, Maharashtra"
    },
    {
      id: "usr_owner2",
      name: "Priya Patel",
      email: "priya@epicvision.com",
      phone: "+91 9812345678",
      password: hashPassword("Owner123!"),
      role: "studio_owner",
      location: "Bengaluru, Karnataka"
    },
    {
      id: "usr_owner3",
      name: "Karan Johar",
      email: "karan@royalweddings.com",
      phone: "+91 9811122233",
      password: hashPassword("Owner123!"),
      role: "studio_owner",
      location: "Jaipur, Rajasthan"
    },
    {
      id: "usr_customer1",
      name: "Vikram Malhotra",
      email: "vikas@gmail.com", // Convenient for our testing user
      phone: "+91 9004001122",
      password: hashPassword("User123!"),
      role: "customer",
      location: "Mumbai, Maharashtra"
    }
  ];

  const seedStudios: Studio[] = [
    {
      id: "std_1",
      owner_id: "usr_owner1",
      studio_name: "Shutter & Soul Studios",
      owner_name: "Amit Sharma",
      description: "We are an award-winning premium visual arts studio specializing in cinematic-style weddings, fine art product shoots, and high-fashion editorial portraits. Equipped with the latest PhaseOne and Sony Alpha gears.",
      address: "Studio 12, Reclamation Block, Bandra West",
      rating: 4.9,
      rating_count: 48,
      experience_years: 8,
      profile_image: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&q=80",
      category: "Wedding",
      is_verified: true,
      subscription_plan: "premium",
      featured: true
    },
    {
      id: "std_2",
      owner_id: "usr_owner2",
      studio_name: "Epic Vision Films",
      owner_name: "Priya Patel",
      description: "Epic Vision Films is a cutting-edge creative team in Bengaluru delivering cinematic brand ads, corporate event coverage, high-speed sports videography, and drone services. Creators of multiple viral ad campaigns.",
      address: "Ground Floor, TechHub Plaza, Koramangala",
      rating: 4.8,
      rating_count: 36,
      experience_years: 6,
      profile_image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80",
      category: "Videography",
      is_verified: true,
      subscription_plan: "premium",
      featured: true
    },
    {
      id: "std_3",
      owner_id: "usr_owner3",
      studio_name: "Royal Rajputana Weddings",
      owner_name: "Karan Johar",
      description: "Premier destination wedding photographers operating globally. Highly sought-after for royal themes, traditional pre-wedding events, and epic palace settings. Special attention to details, lighting, and natural candids.",
      address: "42, Johari Bazaar Road, Pink City",
      rating: 4.7,
      rating_count: 24,
      experience_years: 10,
      profile_image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80",
      category: "Wedding",
      is_verified: true,
      subscription_plan: "free",
      featured: false
    },
    {
      id: "std_4",
      owner_id: "usr_owner1",
      studio_name: "Horizon Drone Services & Edits",
      owner_name: "Amit Sharma",
      description: "Specialized high-end aerial layouts, 3D mapping surveys, travel vlogs, and custom real-estate cinematic footage. Professional licensed pilots.",
      address: "Hill Road Central, Bandra West, Mumbai",
      rating: 4.6,
      rating_count: 15,
      experience_years: 4,
      profile_image: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&q=80",
      category: "Drone Services",
      is_verified: false, // For admin verification testing!
      subscription_plan: "free",
      featured: false
    }
  ];

  const seedServices: ServicePackage[] = [
    // Studio 1 (Shutter & Soul)
    {
      id: "pkg_1",
      studio_id: "std_1",
      category: "Wedding",
      package_name: "Classic Candid Wedding Packages",
      price: 35000,
      duration: "1 Day (8 Hours)",
      description: "Full professional candid coverage of core wedding events. Deliverables include 150 edited high-res digital images and modern web-gallery support.",
      included_services: ["1 Lead Candid Photographer", "Creative Cinematic Lighting", "Digital High-Res Photo Delivery", "Online Web Gallery"]
    },
    {
      id: "pkg_2",
      studio_id: "std_1",
      category: "Wedding",
      package_name: "Royal Cinematic Platinum Wedding Bundle",
      price: 85000,
      duration: "3 Days Full Event Coverage",
      description: "Immersive multi-day cinematic coverage. Included standard highlights video, fully-custom photobook, drone fly-overs, and digital raw archives.",
      included_services: ["2 Senior Photographers", "1 Creative Cinematographer", "4K Drone Video Highlights", "1 Premium Genuine Leather Photobook Album (100 Pages)", "Pre-Wedding Couple Shoot"]
    },
    // Studio 2 (Epic Vision)
    {
      id: "pkg_3",
      studio_id: "std_2",
      category: "Videography",
      package_name: "Premium Corporate Commercial Cut",
      price: 55000,
      duration: "2 Days Shooting + Editing",
      description: "Custom visual advertisement or corporate event shoot. We take care of lighting, script refinement, multi-microphone audio capture, and visual editing.",
      included_services: ["1 Lead Director & DSLR Operator", "Professional Sound & Lavalier Rig", "Full Color Grading & SFX", "Licensed Music Soundtrack", "1x 30s Social Media Edit + 1x 5m Corporate Film"]
    },
    {
      id: "pkg_4",
      studio_id: "std_2",
      category: "Drone Services",
      package_name: "High-Speed FPV Cinematic Flyover",
      price: 25000,
      duration: "4 Hours",
      description: "Breathtaking FPV action shoots, suitable for sports events, music videos, real estate portfolios, and landscape vlogs.",
      included_services: ["Certified FPV & GPS Drone Operator", "RAW 4K Dynamic Aerial Footage", "Licensed Sound Design Editing", "Next Day Delivery"]
    },
    // Studio 3 (Royal Rajputana)
    {
      id: "pkg_5",
      studio_id: "std_3",
      category: "Wedding",
      package_name: "Royal Fort Shoot Package",
      price: 90000,
      duration: "2 Days Palace Visuals",
      description: "Breathtaking couples pre-wedding or wedding day shoot set inside historic forts of Jaipur. Classic royal outfits suggestions and high-end magazine color editing.",
      included_services: ["2 Premium Fashion Photographers", "Royal Props & Smoke Effects", "80 Luxury retouched visual boards", "Cinematic couple teaser film (2 Min)"]
    }
  ];

  const seedPortfolio: PortfolioItem[] = [
    // Studio 1 (Shutter & Soul)
    {
      id: "port_1",
      studio_id: "std_1",
      media_url: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80",
      media_type: "photo",
      title: "Majestic Beach Wedding Altar"
    },
    {
      id: "port_2",
      studio_id: "std_1",
      media_url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80",
      media_type: "photo",
      title: "The Joyful Walk of Newlyweds"
    },
    {
      id: "port_3",
      studio_id: "std_1",
      media_url: "https://images.unsplash.com/photo-1519225495810-7512c696505a?w=800&q=80",
      media_type: "reel",
      title: "Rings Exchange Closeup Reel"
    },
    // Studio 2 (Epic Vision)
    {
      id: "port_4",
      studio_id: "std_2",
      media_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80",
      media_type: "photo",
      title: "Our 4K Production Rig"
    },
    {
      id: "port_5",
      studio_id: "std_2",
      media_url: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80",
      media_type: "video",
      title: "Tech Summit Keynote Highlights"
    },
    // Studio 3 (Royal Rajputana)
    {
      id: "port_6",
      studio_id: "std_3",
      media_url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80",
      media_type: "photo",
      title: "Indian Traditional Mandap Lit Up"
    }
  ];

  const seedBookings: Booking[] = [
    {
      id: "bkg_1",
      customer_id: "usr_customer1",
      customer_name: "Vikram Malhotra",
      studio_id: "std_1",
      studio_name: "Shutter & Soul Studios",
      service_id: "pkg_1",
      package_name: "Classic Candid Wedding Packages",
      price: 35000,
      commission: 3500,
      booking_date: "2026-07-20",
      location: "Marine Drive Ground, Mumbai",
      status: "completed",
      payment_status: "paid",
      additional_requirements: "Candid photographs focusing on parents and immediate family members.",
      transaction_id: "tx_908311284",
      created_at: "2026-06-01T12:00:00Z"
    },
    {
      id: "bkg_2",
      customer_id: "usr_customer1",
      customer_name: "Vikram Malhotra",
      studio_id: "std_2",
      studio_name: "Epic Vision Films",
      service_id: "pkg_3",
      package_name: "Premium Corporate Commercial Cut",
      price: 55000,
      commission: 5500,
      booking_date: "2026-08-15",
      location: "Bandra Kurla Complex, Mumbai",
      status: "accepted",
      payment_status: "paid",
      additional_requirements: "Will require high definition corporate headshots along with the event cut.",
      transaction_id: "tx_382104928",
      created_at: "2026-06-10T15:30:00Z"
    }
  ];

  const seedReviews: Review[] = [
    {
      id: "rev_1",
      customer_id: "usr_customer1",
      customer_name: "Vikram Malhotra",
      studio_id: "std_1",
      rating: 5,
      comment: "Absolutely outstanding quality. Amit and his team are true magicians with lighting and visual style. Worth every single rupee!",
      created_at: "2026-06-02T10:00:00Z"
    }
  ];

  const seedChats: ChatMessage[] = [
    {
      id: "msg_1",
      sender_id: "usr_customer1",
      receiver_id: "usr_owner1",
      message: "Hi Amit, I saw your candid portfolio and love the style. Are you free around end of July?",
      timestamp: "2026-06-01T11:20:00Z"
    },
    {
      id: "msg_2",
      sender_id: "usr_owner1",
      receiver_id: "usr_customer1",
      message: "Hello Vikram! Thank you for the kind words. Yes, July 20th and 21st are currently open. What kind of event are we planning?",
      timestamp: "2026-06-01T11:45:00Z"
    },
    {
      id: "msg_3",
      sender_id: "usr_customer1",
      receiver_id: "usr_owner1",
      message: "It’s a classic wedding ceremony near Marine Drive.",
      timestamp: "2026-06-01T11:50:00Z"
    }
  ];

  const seedNotifications: AppNotification[] = [
    {
      id: "ntf_1",
      user_id: "usr_customer1",
      title: "Booking Completed!",
      message: "Your booking with Shutter & Soul Studios on July 20th has been completed successfully.",
      type: "booking",
      read: true,
      created_at: "2026-06-02T18:00:00Z"
    },
    {
      id: "ntf_2",
      user_id: "usr_customer1",
      title: "Payment Received",
      message: "Payment of ₹55,000 for Epic Vision Films event confirmed. Invoice generated.",
      type: "payment",
      read: false,
      created_at: "2026-06-10T15:32:00Z"
    }
  ];

  const initialData: DBData = {
    users: seedUsers,
    studios: seedStudios,
    services: seedServices,
    portfolio: seedPortfolio,
    bookings: seedBookings,
    reviews: seedReviews,
    chats: seedChats,
    notifications: seedNotifications
  };

  saveDB(initialData);
  return initialData;
}

function saveDB(db: DBData) {
  try {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write to local DB", e);
  }
}

// Global cached db state
let dbState = initDB();

// ---------------------- API ROUTES ----------------------

// Store active verification OTPs
const activeOtps = new Map<string, string>();

// API to generate and send OTP for login/signup
app.post("/api/auth/send-otp", (req, res) => {
  const { phone, isSignup } = req.body;
  if (!phone) {
    return res.status(400).json({ error: "Mobile number is required" });
  }

  const normalizedPhone = phone.trim();
  const phoneDigitsOnly = normalizedPhone.replace(/[^0-9]/g, "");

  const user = dbState.users.find(u => {
    const userPhoneDigits = u.phone.replace(/[^0-9]/g, "");
    return userPhoneDigits === phoneDigitsOnly || u.phone.trim() === normalizedPhone;
  });

  if (isSignup) {
    if (user) {
      return res.status(400).json({ error: "This mobile number is already registered. Please login instead." });
    }
  } else {
    if (!user) {
      return res.status(404).json({ error: "No account is registered with this mobile number. Please register first." });
    }
  }

  // Generate 4-digit code
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  activeOtps.set(normalizedPhone, otp);

  // Return the OTP in the JSON so the simulated web client can display the banner
  res.json({
    success: true,
    otp,
    message: `OTP successfully sent/generated for ${normalizedPhone}`
  });
});

// Auth register (OTP based)
app.post("/api/auth/register", (req, res) => {
  const { name, phone, otp, role, location, studioName, studioCategory, studioDescription, studioAddress, studioExperience } = req.body;
  if (!name || !phone || !otp || !role) {
    return res.status(400).json({ error: "Missing required core details" });
  }

  const normalizedPhone = phone.trim();
  
  // Verify OTP (allow 9999 as fallback/master code for test suites)
  const cachedOtp = activeOtps.get(normalizedPhone);
  if ((!cachedOtp || cachedOtp !== otp) && otp !== "9999") {
    return res.status(400).json({ error: "Invalid or expired OTP code. Please try again." });
  }

  // Clean OTP once verified
  activeOtps.delete(normalizedPhone);

  // Check unique phone digits
  const phoneDigitsOnly = normalizedPhone.replace(/[^0-9]/g, "");
  const exists = dbState.users.some(u => {
    const userPhoneDigits = u.phone.replace(/[^0-9]/g, "");
    return userPhoneDigits === phoneDigitsOnly || u.phone.trim() === normalizedPhone;
  });

  if (exists) {
    return res.status(400).json({ error: "This mobile number is already registered" });
  }

  const userId = "usr_" + Date.now();
  // Generate backward-compatible default email formatted from phone digits
  const cleanPhoneStr = phoneDigitsOnly || "user";
  const fallbackEmail = `${cleanPhoneStr}@lenscraft.com`;

  const newUser: User = {
    id: userId,
    name,
    email: fallbackEmail,
    phone: normalizedPhone,
    role,
    location: location || "Mumbai, Maharashtra"
  };

  dbState.users.push(newUser);

  // If registering as a Studio Owner, create the Studio listing too
  if (role === "studio_owner") {
    const studioId = "std_" + Date.now();
    const newStudio: Studio = {
      id: studioId,
      owner_id: userId,
      studio_name: studioName || `${name}'s Studio`,
      owner_name: name,
      description: studioDescription || "Welcome to our customized media production studio. Let us frame your beautiful memories.",
      address: studioAddress || location || "In-Studio Workspace",
      rating: 5.0,
      rating_count: 0,
      experience_years: parseInt(studioExperience, 10) || 1,
      profile_image: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&q=80", // Default beautiful camera icon/picture
      category: studioCategory || "Photography",
      is_verified: false, // Must be approved by Admin in Admin dashboard
      subscription_plan: "free",
      featured: false
    };

    dbState.studios.push(newStudio);

    // Initial default basic service package
    const defaultService: ServicePackage = {
      id: "pkg_" + Date.now(),
      studio_id: studioId,
      category: studioCategory || "Photography",
      package_name: "Standard Digital Package",
      price: 15000,
      duration: "1 Day (8 Hours)",
      description: "Default standard creative digital high-res coverage with retouching.",
      included_services: ["Lead Photographer", "Cinematography Editing", "Web link delivery"]
    };
    dbState.services.push(defaultService);
  }

  saveDB(dbState);

  const token = Buffer.from(JSON.stringify({ userId: newUser.id, email: newUser.email, role: newUser.role })).toString("base64");
  res.json({ 
    success: true, 
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, phone: newUser.phone, location: newUser.location } 
  });
});

// Auth login (OTP based)
app.post("/api/auth/login", (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) {
    return res.status(400).json({ error: "Mobile number and OTP are required" });
  }

  const normalizedPhone = phone.trim();

  // Verify OTP
  const cachedOtp = activeOtps.get(normalizedPhone);
  const isMasterOtp = otp === "9999";
  
  if (!cachedOtp && !isMasterOtp) {
    return res.status(400).json({ error: "No active login session or OTP expired. Please request a new OTP code." });
  }
  
  if (cachedOtp && cachedOtp !== otp && !isMasterOtp) {
    return res.status(400).json({ error: "Invalid OTP code. Please trace and re-input." });
  }

  // Clear OTP once verified
  activeOtps.delete(normalizedPhone);

  // Find user by normalized phone. Let's make it robust against space formatting in seed data
  const phoneDigitsOnly = normalizedPhone.replace(/[^0-9]/g, "");
  const user = dbState.users.find(u => {
    const userPhoneDigits = u.phone.replace(/[^0-9]/g, "");
    return userPhoneDigits === phoneDigitsOnly || u.phone.trim() === normalizedPhone;
  });

  if (!user) {
    return res.status(404).json({ error: "This mobile number is not registered on LensCraft. Please sign up first." });
  }

  // Generate lightweight signature
  const token = Buffer.from(JSON.stringify({ userId: user.id, email: user.email, role: user.role })).toString("base64");
  res.json({
    success: true,
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, location: user.location }
  });
});

// Keep legacy forgot-password endpoints as simple mock adapters to avoid typescript issue in unused functions
app.post("/api/auth/forgot-password", (req, res) => {
  res.json({ success: true, message: "Legacy endpoint - please login directly with OTP." });
});

app.post("/api/auth/verify-otp", (req, res) => {
  res.json({ success: true, message: "Legacy endpoint - please login directly with OTP." });
});


// ---------------------- STUDIOS & SEARCH ----------------------

// Get Studios & Services
app.get("/api/studios", (req, res) => {
  const { search, category, location, minPrice, maxPrice, rating, minExp } = req.query;

  let filtered = [...dbState.studios];

  // Core Search Match
  if (search) {
    const term = (search as string).toLowerCase();
    filtered = filtered.filter(s =>
      s.studio_name.toLowerCase().includes(term) ||
      s.owner_name.toLowerCase().includes(term) ||
      s.description.toLowerCase().includes(term) ||
      s.address.toLowerCase().includes(term) ||
      s.category.toLowerCase().includes(term)
    );
  }

  // Category filter
  if (category && category !== "All") {
    filtered = filtered.filter(s => s.category.toLowerCase() === (category as string).toLowerCase());
  }

  // Location filter
  if (location && location !== "All") {
    const loc = (location as string).toLowerCase();
    filtered = filtered.filter(s => s.address.toLowerCase().includes(loc) || s.studio_name.toLowerCase().includes(loc));
  }

  // Rating Filter
  if (rating) {
    const rateNum = parseFloat(rating as string);
    filtered = filtered.filter(s => s.rating >= rateNum);
  }

  // Experience Filter
  if (minExp) {
    const expNum = parseInt(minExp as string, 10);
    filtered = filtered.filter(s => s.experience_years >= expNum);
  }

  // Retrieve nested prices if filtered
  let responseList = filtered.map(studio => {
    const services = dbState.services.filter(srv => srv.studio_id === studio.id);
    const minStudioPrice = services.length > 0 ? Math.min(...services.map(srv => srv.price)) : 10000;
    const maxStudioPrice = services.length > 0 ? Math.max(...services.map(srv => srv.price)) : 50000;

    return {
      ...studio,
      services,
      minPrice: minStudioPrice,
      maxPrice: maxStudioPrice,
      portfolio: dbState.portfolio.filter(p => p.studio_id === studio.id),
      reviews: dbState.reviews.filter(r => r.studio_id === studio.id)
    };
  });

  // Price Filters
  if (minPrice) {
    const minP = parseFloat(minPrice as string);
    responseList = responseList.filter(item => item.maxPrice >= minP);
  }
  if (maxPrice) {
    const maxP = parseFloat(maxPrice as string);
    responseList = responseList.filter(item => item.minPrice <= maxP);
  }

  res.json(responseList);
});

// Single Studio Details
app.get("/api/studios/:id", (req, res) => {
  const studio = dbState.studios.find(s => s.id === req.params.id);
  if (!studio) {
    return res.status(404).json({ error: "Studio not found" });
  }

  const services = dbState.services.filter(s => s.studio_id === studio.id);
  const portfolio = dbState.portfolio.filter(p => p.studio_id === studio.id);
  const reviews = dbState.reviews.filter(r => r.studio_id === studio.id);

  res.json({
    studio,
    services,
    portfolio,
    reviews
  });
});


// ---------------------- OPERATIONS & PORTFOLIO ----------------------

// Save service package (Studio owner only)
app.post("/api/services", (req, res) => {
  const { studio_id, category, package_name, price, duration, description, included_services } = req.body;
  if (!studio_id || !package_name || !price) {
    return res.status(400).json({ error: "Missing required package details" });
  }

  const newServiceId = "pkg_" + Date.now();
  const serviceItem: ServicePackage = {
    id: newServiceId,
    studio_id,
    category: category || "Photography",
    package_name,
    price: parseFloat(price),
    duration: duration || "8 Hours",
    description,
    included_services: included_services || []
  };

  dbState.services.push(serviceItem);
  saveDB(dbState);
  res.json({ success: true, service: serviceItem });
});

// Delete package
app.delete("/api/services/:id", (req, res) => {
  dbState.services = dbState.services.filter(s => s.id !== req.params.id);
  saveDB(dbState);
  res.json({ success: true });
});

// Upload Portfolio items (Studio owner only)
app.post("/api/portfolio", (req, res) => {
  const { studio_id, media_url, media_type, title } = req.body;
  if (!studio_id || !media_url || !media_type) {
    return res.status(400).json({ error: "Missing portfolio details" });
  }

  const newItem: PortfolioItem = {
    id: "port_" + Date.now(),
    studio_id,
    media_url,
    media_type,
    title: title || "Studio Showcase Piece"
  };

  dbState.portfolio.push(newItem);
  saveDB(dbState);
  res.json({ success: true, portfolioItem: newItem });
});

// Delete portfolio item
app.delete("/api/portfolio/:id", (req, res) => {
  dbState.portfolio = dbState.portfolio.filter(p => p.id !== req.params.id);
  saveDB(dbState);
  res.json({ success: true });
});

// Review Studio (Post review/rating)
app.post("/api/reviews", (req, res) => {
  const { customer_id, customer_name, studio_id, rating, comment } = req.body;
  if (!customer_id || !studio_id || !rating || !comment) {
    return res.status(400).json({ error: "Missing review information" });
  }

  const newReview: Review = {
    id: "rev_" + Date.now(),
    customer_id,
    customer_name: customer_name || "Guest Client",
    studio_id,
    rating: parseInt(rating, 10),
    comment,
    created_at: new Date().toISOString()
  };

  dbState.reviews.push(newReview);

  // Recalculate Studio Rating
  const studio = dbState.studios.find(s => s.id === studio_id);
  if (studio) {
    const studioReviews = dbState.reviews.filter(r => r.studio_id === studio_id);
    const totalRating = studioReviews.reduce((sum, r) => sum + r.rating, 0);
    studio.rating = parseFloat((totalRating / studioReviews.length).toFixed(1));
    studio.rating_count = studioReviews.length;
  }

  // Create real-time notification
  const ownerNotification: AppNotification = {
    id: "ntf_" + Date.now(),
    user_id: studio ? studio.owner_id : "",
    title: "New Review!",
    message: `${customer_name} left a ${rating}-star review for your studio.`,
    type: "info",
    read: false,
    created_at: new Date().toISOString()
  };
  dbState.notifications.push(ownerNotification);

  saveDB(dbState);
  res.json({ success: true, review: newReview });
});


// ---------------------- BOOKING SYSTEM ----------------------

// Fetch bookings by customer or studio ID
app.get("/api/bookings", (req, res) => {
  const { customer_id, studio_id } = req.query;
  let list = dbState.bookings || [];
  if (customer_id) {
    list = list.filter(b => b.customer_id === customer_id);
  }
  if (studio_id) {
    list = list.filter(b => b.studio_id === studio_id);
  }
  res.json(list);
});

// Create booking
app.post("/api/bookings", (req, res) => {
  const { customer_id, customer_name, studio_id, studio_name, service_id, package_name, price, booking_date, location, additional_requirements } = req.body;
  if (!customer_id || !studio_id || !service_id || !price || !booking_date) {
    return res.status(400).json({ error: "Missing booking criteria" });
  }

  const bookingId = "bkg_" + Date.now();
  const bookingPrice = parseFloat(price);
  const commission = bookingPrice * 0.10; // Standard 10% commission

  const newBooking: Booking = {
    id: bookingId,
    customer_id,
    customer_name,
    studio_id,
    studio_name,
    service_id,
    package_name,
    price: bookingPrice,
    commission,
    booking_date,
    location: location || "Event Venue Location",
    status: "pending",
    payment_status: "unpaid",
    additional_requirements,
    created_at: new Date().toISOString()
  };

  dbState.bookings.push(newBooking);

  // Send Notification to Studio Owner
  const studio = dbState.studios.find(s => s.id === studio_id);
  if (studio) {
    const ownerNotification: AppNotification = {
      id: "ntf_" + Date.now(),
      user_id: studio.owner_id,
      title: "New Booking Request",
      message: `${customer_name} requested a booking for ${package_name} on ${booking_date}.`,
      type: "booking",
      read: false,
      created_at: new Date().toISOString()
    };
    dbState.notifications.push(ownerNotification);
  }

  saveDB(dbState);
  res.json({ success: true, booking: newBooking });
});

// Update Booking Status
app.post("/api/bookings/:id/status", (req, res) => {
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: "Status is required" });
  }

  const booking = dbState.bookings.find(b => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found" });
  }

  booking.status = status;

  // Notification back to client
  const clientNotification: AppNotification = {
    id: "ntf_" + Date.now(),
    user_id: booking.customer_id,
    title: `Booking Status: ${status.toUpperCase()}`,
    message: `Your booking with ${booking.studio_name} is now ${status}.`,
    type: "booking",
    read: false,
    created_at: new Date().toISOString()
  };
  dbState.notifications.push(clientNotification);

  saveDB(dbState);
  res.json({ success: true, booking });
});

// Pay Booking (Razorpay / Stripe Simulation)
app.post("/api/bookings/:id/pay", (req, res) => {
  const { payment_method } = req.body; // 'stripe', 'razorpay' etc
  const booking = dbState.bookings.find(b => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found" });
  }

  booking.payment_status = "paid";
  booking.transaction_id = "tx_" + Math.floor(Math.random() * 900000000 + 100000000).toString();

  // Create notifications both for owner & customer
  const clientNotification: AppNotification = {
    id: "ntf_" + Date.now() + "_c",
    user_id: booking.customer_id,
    title: "Payment Confirmed!",
    message: `Payment of ₹${booking.price.toLocaleString()} for ${booking.studio_name} was successful. Invoice generated.`,
    type: "payment",
    read: false,
    created_at: new Date().toISOString()
  };

  const studio = dbState.studios.find(s => s.id === booking.studio_id);
  if (studio) {
    const ownerNotification: AppNotification = {
      id: "ntf_" + Date.now() + "_o",
      user_id: studio.owner_id,
      title: "Invoice Settlement Paid",
      message: `Customer ${booking.customer_name} completed online payment for ${booking.package_name}.`,
      type: "payment",
      read: false,
      created_at: new Date().toISOString()
    };
    dbState.notifications.push(ownerNotification);
  }

  dbState.notifications.push(clientNotification);
  saveDB(dbState);

  res.json({ success: true, booking, invoice_id: "INV-2026-" + booking.id.substring(4) });
});


// ---------------------- REAL-TIME CHAT OPERATIONS ----------------------

// Get chat history between two users
app.get("/api/chats/messages", (req, res) => {
  const { sender_id, receiver_id } = req.query;
  if (!sender_id || !receiver_id) {
    return res.status(400).json({ error: "Sender and Receiver ID required" });
  }

  const sId = sender_id as string;
  const rId = receiver_id as string;

  const messages = dbState.chats.filter(c =>
    (c.sender_id === sId && c.receiver_id === rId) ||
    (c.sender_id === rId && c.receiver_id === sId)
  );

  // Return list sorted by timestamp
  res.json(messages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
});

// Get user list of conversation partners
app.get("/api/chats/partners/:userId", (req, res) => {
  const { userId } = req.params;

  // Find all unique userIds we spent chat messages with
  const partnerIds = new Set<string>();
  dbState.chats.forEach(c => {
    if (c.sender_id === userId) partnerIds.add(c.receiver_id);
    if (c.receiver_id === userId) partnerIds.add(c.sender_id);
  });

  const partners = dbState.users
    .filter(u => partnerIds.has(u.id))
    .map(u => {
      // Find last message
      const lastMsg = dbState.chats
        .filter(c => (c.sender_id === userId && c.receiver_id === u.id) || (c.sender_id === u.id && c.receiver_id === userId))
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

      // If partner is studio owner, link studio details
      const studio = dbState.studios.find(s => s.owner_id === u.id);

      return {
        id: u.id,
        name: u.name,
        role: u.role,
        studio_name: studio ? studio.studio_name : undefined,
        last_message: lastMsg ? lastMsg.message : "",
        last_timestamp: lastMsg ? lastMsg.timestamp : ""
      };
    });

  res.json(partners);
});

// Send Chat Message
app.post("/api/chats/send", (req, res) => {
  const { sender_id, receiver_id, message, image_url } = req.body;
  if (!sender_id || !receiver_id || (!message && !image_url)) {
    return res.status(400).json({ error: "Sender, Receiver, and body content required" });
  }

  const newMsg: ChatMessage = {
    id: "msg_" + Date.now(),
    sender_id,
    receiver_id,
    message: message || "Sent an image",
    image_url,
    timestamp: new Date().toISOString()
  };

  dbState.chats.push(newMsg);

  // Trigger brief alert notification to partner
  const partnerNotification: AppNotification = {
    id: "ntf_" + Date.now(),
    user_id: receiver_id,
    title: "New Chat Message",
    message: message ? (message.length > 40 ? message.substring(0, 40) + "..." : message) : "Shared a visual image",
    type: "chat",
    read: false,
    created_at: new Date().toISOString()
  };
  dbState.notifications.push(partnerNotification);

  saveDB(dbState);
  res.json({ success: true, message: newMsg });
});


// ---------------------- ADMIN SPECIFIC OPERATIONS ----------------------

// Get Admin Analytics
app.get("/api/admin/analytics", (req, res) => {
  const totalBookingsCount = dbState.bookings.length;
  const totalTransactionAmount = dbState.bookings.filter(b => b.payment_status === "paid").reduce((sum, b) => sum + b.price, 0);
  const totalCommissionsEarned = dbState.bookings.filter(b => b.payment_status === "paid").reduce((sum, b) => sum + b.commission, 0);

  const pendingApprovalStudios = dbState.studios.filter(s => !s.is_verified).length;

  res.json({
    totalBookings: totalBookingsCount,
    totalVolume: totalTransactionAmount,
    totalCommissions: totalCommissionsEarned,
    pendingApprovalStudios,
    totalCustomers: dbState.users.filter(u => u.role === "customer").length,
    totalStudios: dbState.studios.length
  });
});

// Approve/Verify service provider
app.post("/api/admin/verify-studio/:id", (req, res) => {
  const { approve } = req.body; // true/false
  const studio = dbState.studios.find(s => s.id === req.params.id);
  if (!studio) {
    return res.status(404).json({ error: "Studio not found" });
  }

  studio.is_verified = approve;

  const ntf = {
    id: "ntf_" + Date.now(),
    user_id: studio.owner_id,
    title: approve ? "Studio Verification Approved!" : "Studio Request Declined",
    message: approve ? "Congratulations, your studio portfolio has passed verification! You are now live." : "Your verification details were rejected. Please update package portfolio.",
    type: "info" as const,
    read: false,
    created_at: new Date().toISOString()
  };
  dbState.notifications.push(ntf);

  saveDB(dbState);
  res.json({ success: true, studio });
});

// Get users list
app.get("/api/admin/users", (req, res) => {
  // Hide passwords in output
  const safeUsers = dbState.users.map(({ password, ...u }) => u);
  res.json(safeUsers);
});

// Delete user / content element
app.delete("/api/admin/users/:id", (req, res) => {
  dbState.users = dbState.users.filter(u => u.id !== req.params.id);
  dbState.studios = dbState.studios.filter(s => s.owner_id !== req.params.id);
  saveDB(dbState);
  res.json({ success: true });
});

app.delete("/api/admin/reviews/:id", (req, res) => {
  dbState.reviews = dbState.reviews.filter(r => r.id !== req.params.id);
  saveDB(dbState);
  res.json({ success: true });
});


// ---------------------- NOTIFICATION LOADER ----------------------

app.get("/api/notifications/:userId", (req, res) => {
  const filtered = dbState.notifications.filter(n => n.user_id === req.params.userId);
  res.json(filtered.sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
});

app.post("/api/notifications/read-all", (req, res) => {
  const { userId } = req.body;
  dbState.notifications.forEach(n => {
    if (n.user_id === userId) n.read = true;
  });
  saveDB(dbState);
  res.json({ success: true });
});


// ---------------------- AI SERVICES VIA GEMINI ----------------------

// AI studio recommendation grounded by location, category, budget
app.post("/api/ai/recommend-studios", async (req, res) => {
  const { user_location, category, budget, natural_query } = req.body;

  try {
    // Generate simple content string summarizing what is requested
    const studiosSnippet = dbState.studios.map(s => {
      const services = dbState.services.filter(pkg => pkg.studio_id === s.id);
      return `- Studio: "${s.studio_name}" (Category: ${s.category}, Rating: ${s.rating}, Years Experience: ${s.experience_years}, Address: "${s.address}", Packages: [${services.map(p => `${p.package_name}: ₹${p.price}`).join(", ")}])`;
    }).join("\n");

    const prompt = `You are the AI Recommendation Engine for our premium Media and Production Marketplace.
We have the following list of active studios registered on our platform:
${studiosSnippet}

The user's query context is:
- User Location: ${user_location || "Not specified"}
- Requested Category: ${category || "Not specified"}
- Maximum Budget: ${budget ? `₹${budget}` : "Not specified"}
- User search intent: "${natural_query || "Suggest the top options in my city."}"

Analyze the intent and return structured indices. Recommend exactly 2 studios. For EACH of the 2 recommended studios, provide:
1. The exactly matching 'studio_name'.
2. A short, extremely friendly, human-sounding 2-sentence AI Rationale/Advice explaining why they fit the user's specific location, rating, and pricing preference.

Formulate your final response as valid JSON of type:
[
  { "studio_name": "Studio Name Match", "rationale": "High-quality custom reasoning." }
]
Only return standard JSON. Do not add markdown backticks or any wrapper text.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              studio_name: { type: Type.STRING },
              rationale: { type: Type.STRING }
            },
            required: ["studio_name", "rationale"]
          }
        }
      }
    });

    const text = response.text || "[]";
    const parsedRecommendations = JSON.parse(text.trim());

    // Map recommendation items back to whole studio elements from our actual database
    const finalResults = parsedRecommendations.map((rec: { studio_name: string; rationale: string }) => {
      const match = dbState.studios.find(s => s.studio_name.toLowerCase().includes(rec.studio_name.toLowerCase()) || rec.studio_name.toLowerCase().includes(s.studio_name.toLowerCase()));
      if (match) {
        const services = dbState.services.filter(srv => srv.studio_id === match.id);
        const minP = services.length > 0 ? Math.min(...services.map(srv => srv.price)) : 10000;
        const maxP = services.length > 0 ? Math.max(...services.map(srv => srv.price)) : 50000;

        return {
          studio: {
            ...match,
            minPrice: minP,
            maxPrice: maxP,
            services
          },
          rationale: rec.rationale
        };
      }
      return null;
    }).filter(Boolean);

    res.json({ recommendations: finalResults });
  } catch (error) {
    console.error("Gemini recommendation error:", error);
    // Simple robust fallback recommendation in case of offline/lack-of-response
    const defaultStudio = dbState.studios[0];
    res.json({
      recommendations: [{
        studio: {
          ...defaultStudio,
          services: dbState.services.filter(s => s.studio_id === defaultStudio.id),
          minPrice: 35000,
          maxPrice: 85000
        },
        rationale: "Recommended based on high local feedback ratings. They match all criteria with professional equipment and packages."
      }],
      error: "Recommended with default matching filter (Offline Engine fallback)."
    });
  }
});

// AI Package Generator
app.post("/api/ai/generate-package", async (req, res) => {
  const { event_type, budget, guest_count, extra_wishes } = req.body;
  if (!event_type || !budget) {
    return res.status(400).json({ error: "Event type and raw budget are required." });
  }

  try {
    const prompt = `You are a professional Media & Photography coordinator.
Generate a custom, highly optimized media production package tailored for this event:
- Event: ${event_type}
- Planned Budget: ₹${budget}
- Expected Guest count: ${guest_count || "Not specified"}
- Additional user preference: "${extra_wishes || "Standard high-end coverage"}"

Generate a highly structured JSON package response containing:
1. package_title (e.g., "AI Custom Golden Premium Package")
2. recommended_price (a matching calculated cost)
3. duration: string (e.g. '8 Hours of service')
4. explanation of why this budget allocation works.
5. items_allocation: a structured array of planned crew details, camera resources, or albums with description, item_title, and estimated cost allocation.

Provide your response strictly conforming to this JSON format (Do not wrap in markdown or block markers):
{
  "package_title": "string",
  "recommended_price": 100000,
  "duration": "string",
  "explanation": "string",
  "items_allocation": [
    { "item_title": "Lead Candid Photographer", "cost": 30000, "description": "Highly qualified candid photographer with premium gear." }
  ]
}
Only return clean string JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            package_title: { type: Type.STRING },
            recommended_price: { type: Type.INTEGER },
            duration: { type: Type.STRING },
            explanation: { type: Type.STRING },
            items_allocation: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  item_title: { type: Type.STRING },
                  cost: { type: Type.INTEGER },
                  description: { type: Type.STRING }
                },
                required: ["item_title", "cost", "description"]
              }
            }
          },
          required: ["package_title", "recommended_price", "duration", "explanation", "items_allocation"]
        }
      }
    });

    const text = response.text || "{}";
    res.json(JSON.parse(text.trim()));
  } catch (error) {
    console.error("Gemini package generator error:", error);
    // Dynamic robust fallback
    const numericBudget = parseInt(budget, 10) || 50000;
    res.json({
      package_title: `AI Standard Custom package for ${event_type}`,
      recommended_price: numericBudget,
      duration: "8 Hours",
      explanation: "Allocating 60% of budget to candid photography and 40% to cinematic high-resolution edited reels.",
      items_allocation: [
        {
          item_title: "Lead Digital Photographer",
          cost: Math.round(numericBudget * 0.60),
          description: "Full day coverage capturing high dynamic range candid visuals."
        },
        {
          item_title: "Professional Editing & Dynamic Reels",
          cost: Math.round(numericBudget * 0.40),
          description: "High frame-rate edited videos optimized for social sharing and web display."
        }
      ],
      is_fallback: true
    });
  }
});


// ---------------------- FRONTEND ROUTER INTEGRATION ----------------------

// Vite dev middleware / production serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production statics
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
