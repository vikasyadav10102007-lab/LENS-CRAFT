import { useState, useEffect, FormEvent } from "react";
import {
  Camera, Film, Sparkles, Search, MapPin, SlidersHorizontal, Star, Calendar, 
  MessageSquare, User as UserIcon, LogOut, CheckCircle, Clock, CreditCard, 
  ArrowRight, Heart, Bell, Trash2, Shield, Plus, FileText, Check, X,
  Briefcase, TrendingUp, DollarSign, Upload, Percent, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Types
import { User, Studio, Booking, Review, AppNotification, ServicePackage } from "./types";

// Submodules
const logoUrl = "/src/assets/images/lenscraft_logo_1781265291911.jpg";
import Splash from "./components/Splash";
import Auth from "./components/Auth";
import AIWizard from "./components/AIWizard";
import ChatPanel from "./components/ChatPanel";
import InvoiceModal from "./components/InvoiceModal";
import BookingForm from "./components/BookingForm";
import BookingCountdown from "./components/BookingCountdown";

const CATEGORIES = [
  "Photography", "Videography", "Wedding", "Birthday Events", 
  "Corporate Events", "Drone Services", "Invitation Designs", "Video Editing",
  "All of the above"
];

const INDIA_MAJORS = ["All", "Mumbai", "Delhi", "Bengaluru", "Jaipur", "Kolkata"];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<"home" | "studios" | "search" | "dashboard" | "admin">("home");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  // Home & Studio listings states
  const [studios, setStudios] = useState<any[]>([]);
  const [selectedStudio, setSelectedStudio] = useState<any | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  
  // Search & Filter system
  const [searchQuery, setSearchQuery] = useState("");
  const [filterLocation, setFilterLocation] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterPrice, setFilterPrice] = useState("120000");
  const [filterRating, setFilterRating] = useState("4.0");
  const [filterExp, setFilterExp] = useState("1");
  const [isSearching, setIsSearching] = useState(false);

  // Bookmark / Saved studios
  const [savedStudios, setSavedStudios] = useState<string[]>([]);

  // Booking Flow & Payments
  const [bookingInProcessStudio, setBookingInProcessStudio] = useState<any | null>(null);
  const [activePayingBooking, setActivePayingBooking] = useState<Booking | null>(null);
  const [payCard_num, setPayCard_num] = useState("");
  const [payCard_expiry, setPayCard_expiry] = useState("");
  const [payCard_cvv, setPayCard_cvv] = useState("");
  const [activeInvoice, setActiveInvoice] = useState<Booking | null>(null);

  // Reviews input states
  const [newReviewRate, setNewReviewRate] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");

  // Notifications details
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notificationBellOpen, setNotificationBellOpen] = useState(false);

  // Chat console active state
  const [chatConsoleOpen, setChatConsoleOpen] = useState(false);
  const [chatPartnerId, setChatPartnerId] = useState<string | undefined>(undefined);

  // --- REGISTRATION & DASHBOARD STATES ---
  // Studio creator portfolio manager
  const [creatorPortfolio, setCreatorPortfolio] = useState<any[]>([]);
  const [sampleUploadUrl, setSampleUploadUrl] = useState("");
  const [sampleUploadType, setSampleUploadType] = useState<"photo" | "video">("photo");
  const [sampleUploadTitle, setSampleUploadTitle] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Studio creator packages lists
  const [creatorPackages, setCreatorPackages] = useState<ServicePackage[]>([]);
  const [newPkgName, setNewPkgName] = useState("");
  const [newPkgPrice, setNewPkgPrice] = useState("");
  const [newPkgDuration, setNewPkgDuration] = useState("1 Day");
  const [newPkgDesc, setNewPkgDesc] = useState("");
  const [newPkgIncluded, setNewPkgIncluded] = useState("");

  // Customer Dash Bookings
  const [customerBookings, setCustomerBookings] = useState<Booking[]>([]);

  // Studio Creator Bookings
  const [creatorBookings, setCreatorBookings] = useState<Booking[]>([]);

  // Admin users, reviews, analytics state
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [adminAnalytics, setAdminAnalytics] = useState<any>(null);

  // Synchronise studios
  const fetchStudios = async () => {
    try {
      const q = `search=${searchQuery}&category=${filterCategory === "All" ? "" : filterCategory}&location=${filterLocation === "All" ? "" : filterLocation}&maxPrice=${filterPrice}&rating=${filterRating}&minExp=${filterExp}`;
      const response = await fetch(`/api/studios?${q}`);
      if (response.ok) {
        const list = await response.json();
        setStudios(list);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Synchronise dynamic Notifications
  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/notifications/${currentUser.id}`);
      if (res.ok) {
        const list = await res.json();
        setNotifications(list);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Synchronise bookings based on role
  const fetchBookings = async () => {
    if (!currentUser) return;
    try {
      // Just fetch all bookings and filter client-side for ease
      const res = await fetch("/api/admin/users"); // Helper list, wait, we can just load custom bookings from backend
      // But we have custom dbState entries! Let's do client fetch
      const studiosRes = await fetch("/api/studios");
      const listStudios = await studiosRes.json();
      
      const isOwner = currentUser.role === "studio_owner";
      const isClient = currentUser.role === "customer";
      
      // Let's retrieve all bookings from backend. Yes, since our backend stores everything in dbState, we can simulate loading correctly by querying specific indices or writing a dedicated fetch.
      // Let's check how the user's booking relates
      const myStudio = listStudios.find((s: any) => s.owner_id === currentUser.id);

      // We can query users list or admin list. Let's load user booking registries
      const response = await fetch("/api/studios"); // Returns studios with nested portfolio, reviews, bookings are retrieved on the admin/dashboard
    } catch (e) {
      console.error(e);
    }
  };

  // Load customer and manager details on signin
  const syncPrivateDashboard = async () => {
    if (!currentUser) return;
    try {
      // Load current bookings
      // In our JSON DB, we can load all user items safely
      const studRes = await fetch("/api/studios");
      const activeStudios = await studRes.json();

      // Fetch user list to recover actual state
      const userRes = await fetch("/api/admin/users");
      const userList = await userRes.json();

      // Read admin analytics
      if (currentUser.role === "admin") {
        const analRes = await fetch("/api/admin/analytics");
        if (analRes.ok) {
          const stats = await analRes.json();
          setAdminAnalytics(stats);
        }
        setAdminUsers(userList);
      }

      // Check if current user is custom creator
      const foundStudio = activeStudios.find((s: any) => s.owner_id === currentUser.id);
      if (foundStudio) {
        setCreatorPackages(foundStudio.services || []);
        setCreatorPortfolio(foundStudio.portfolio || []);
      }

      // Sync active global bookings
      if (currentUser.role === "customer") {
        const bookRes = await fetch(`/api/bookings?customer_id=${currentUser.id}`);
        if (bookRes.ok) {
          const bList = await bookRes.json();
          setCustomerBookings(bList || []);
        }
      } else if (currentUser.role === "studio_owner" && foundStudio) {
        const bookRes = await fetch(`/api/bookings?studio_id=${foundStudio.id}`);
        if (bookRes.ok) {
          const bList = await bookRes.json();
          setCreatorBookings(bList || []);
        }
      }
    } catch (e) {
      console.log(e);
    }
  };

  // Direct login state handling
  const handleAuthSuccess = (userObj: User, token: string) => {
    setCurrentUser(userObj);
    setAuthToken(token);
    setAuthOpen(false);
    // Success alerts
    syncPrivateDashboard();
    fetchNotifications();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthToken(null);
    setCreatorPackages([]);
    setCreatorPortfolio([]);
    setCustomerBookings([]);
    setCreatorBookings([]);
    setActiveTab("home");
  };

  // Trigger search with natural language capabilities
  const executeNaturalSearch = async (queryPhrase: string) => {
    setIsSearching(true);
    setSearchQuery(queryPhrase);
    
    // Custom natural word parser in client for immediate responsive filters!
    // "Wedding photographer under ₹50,000 near me/Mumbai"
    const lower = queryPhrase.toLowerCase();
    
    if (lower.includes("wedding")) {
      setFilterCategory("Wedding");
    } else if (lower.includes("drone")) {
      setFilterCategory("Drone Services");
    } else if (lower.includes("video")) {
      setFilterCategory("Videography");
    }

    if (lower.includes("mumbai") || lower.includes("near me")) {
      setFilterLocation("Mumbai");
    } else if (lower.includes("jaipur")) {
      setFilterLocation("Jaipur");
    } else if (lower.includes("bengaluru")) {
      setFilterLocation("Bengaluru");
    }

    // Match budget numbers like "50,050" or "50000"
    const matchBudget = lower.match(/\d+,\d+|\d+/);
    if (matchBudget) {
      const bNumber = parseInt(matchBudget[0].replace(",", ""), 10);
      if (bNumber > 10000) {
        setFilterPrice(bNumber.toString());
      }
    }

    setTimeout(() => {
      fetchStudios();
      setIsSearching(false);
      setActiveTab("search");
    }, 500);
  };

  // Add sample review from customer dashboard
  const handleAddReview = async (studioId: string) => {
    if (!currentUser || !newReviewComment) return;
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: currentUser.id,
          customer_name: currentUser.name,
          studio_id: studioId,
          rating: newReviewRate,
          comment: newReviewComment
        })
      });
      if (res.ok) {
        setNewReviewComment("");
        setNewReviewRate(5);
        fetchStudios();
        syncPrivateDashboard();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Creator Actions: Package creation
  const handleCreatePackage = async (e: FormEvent) => {
    e.preventDefault();
    const myStudio = studios.find(s => s.owner_id === currentUser?.id);
    if (!myStudio || !newPkgName || !newPkgPrice) return;

    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studio_id: myStudio.id,
          category: myStudio.category,
          package_name: newPkgName,
          price: parseFloat(newPkgPrice),
          duration: newPkgDuration,
          description: newPkgDesc,
          included_services: newPkgIncluded.split(",").map(v => v.trim())
        })
      });
      if (res.ok) {
        setNewPkgName("");
        setNewPkgPrice("");
        setNewPkgDesc("");
        setNewPkgIncluded("");
        fetchStudios();
        syncPrivateDashboard();
        alert("Package created successfully! Buyers can now choose this package on your profile.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Creator Portfolio Image Upload simulation with dynamic 3-phase compressor
  const handleSimulatedUpload = () => {
    if (!sampleUploadUrl) return;
    const myStudio = studios.find(s => s.owner_id === currentUser?.id);
    if (!myStudio) return;

    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return 10;
        if (prev >= 100) {
          clearInterval(interval);
          // Post to server
          fetch("/api/portfolio", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              studio_id: myStudio.id,
              media_url: sampleUploadUrl,
              media_type: sampleUploadType,
              title: sampleUploadTitle || "Fresh Shoot Reference"
            })
          }).then(res => {
            if (res.ok) {
              setSampleUploadUrl("");
              setSampleUploadTitle("");
              setUploadProgress(null);
              fetchStudios();
              syncPrivateDashboard();
            }
          });
          return 100;
        }
        return prev + 30; // Fast compression & upload loop
      });
    }, 400);
  };

  // Pay booking securely
  const handleLockPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!activePayingBooking) return;

    try {
      const response = await fetch(`/api/bookings/${activePayingBooking.id}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_method: "online_card" })
      });
      if (response.ok) {
        const body = await response.json();
        // Reset card details
        setPayCard_num("");
        setPayCard_expiry("");
        setPayCard_cvv("");
        setActivePayingBooking(null);
        fetchStudios();
        syncPrivateDashboard();
        // Instantly generate and open invoice
        setActiveInvoice(body.booking);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Admin action: approve studio verification
  const handleAdminVerify = async (studioId: string, approve: boolean) => {
    try {
      const res = await fetch(`/api/admin/verify-studio/${studioId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approve })
      });
      if (res.ok) {
        fetchStudios();
        syncPrivateDashboard();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Load initial studios listings
  useEffect(() => {
    fetchStudios();
  }, []);

  // Poll for live notification alerts
  useEffect(() => {
    if (!currentUser) return;
    fetchNotifications();
    const notificationTimer = setInterval(() => {
      fetchNotifications();
    }, 8000);
    return () => clearInterval(notificationTimer);
  }, [currentUser]);

  // Handle automatic setup of private dashboard listings
  useEffect(() => {
    if (currentUser) {
      syncPrivateDashboard();
    }
  }, [currentUser, studios]);

  if (showSplash) {
    return <Splash onComplete={() => setShowSplash(false)} />;
  }

  // Get active user notifications count
  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-brand-cream text-brand-ink font-sans flex flex-col justify-between selection:bg-brand-accent selection:text-brand-surface">
      
      {/* ----------------- GLOBAL MENU HEADER ----------------- */}
      <nav className="sticky top-0 z-40 bg-brand-surface/90 border-b border-brand-border backdrop-blur-md px-4 py-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo */}
          <button
            onClick={() => {
              setSelectedStudio(null);
              setActiveTab("home");
            }}
            className="flex items-center gap-3 text-left focus:outline-none cursor-pointer group"
          >
            <div className="w-10 h-10 bg-brand-ink/95 border border-brand-border rounded-xl overflow-hidden flex items-center justify-center group-hover:border-brand-accent/50 transition-all">
              <img 
                src={logoUrl} 
                alt="LensCraft Logo" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
              />
            </div>
            <div>
              <span className="text-sm font-bold font-serif uppercase tracking-widest text-brand-ink block">LensCraft</span>
              <span className="text-[9px] text-brand-muted font-mono block uppercase">PREMIUM DIRECTORY</span>
            </div>
          </button>

          {/* Quick Category filter tabs on Desktop */}
          <div className="hidden lg:flex items-center gap-1">
            {CATEGORIES.slice(0, 5).map((category, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setFilterCategory(category);
                  fetchStudios();
                  setActiveTab("search");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono tracking-wide transition-all ${
                  filterCategory === category ? "text-brand-terracotta bg-brand-terracotta-soft font-bold" : "text-brand-muted hover:text-brand-ink"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Dynamic User States */}
          <div className="flex items-center gap-3">
            
            {/* Search shortcut */}
            <button
              onClick={() => setActiveTab("search")}
              className="p-2.5 rounded-xl text-brand-muted bg-brand-cream border border-brand-border hover:text-brand-ink"
              title="Global Directory Filters"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Simulated Live Messages panel trigger */}
            {currentUser && (
              <button
                onClick={() => setChatConsoleOpen(!chatConsoleOpen)}
                className={`p-2.5 rounded-xl relative transition-all ${
                  chatConsoleOpen ? "bg-brand-accent text-brand-surface font-bold" : "bg-brand-surface text-brand-muted border border-brand-border hover:text-brand-ink"
                }`}
                title="Secure Marketplace Chat System"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-brand-terracotta animate-pulse" />
              </button>
            )}

            {/* Notification alert hub */}
            {currentUser && (
              <div className="relative">
                <button
                  onClick={() => {
                    setNotificationBellOpen(!notificationBellOpen);
                    // Mark as read
                    if (unreadNotifications > 0) {
                      fetch("/api/notifications/read-all", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ userId: currentUser.id })
                      }).then(() => fetchNotifications());
                    }
                  }}
                  className="p-2.5 rounded-xl bg-brand-cream border border-brand-border text-brand-muted hover:text-brand-ink relative"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-brand-terracotta text-white rounded-full text-[8px] font-bold flex items-center justify-center animate-bounce font-mono">
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                {/* Notifications dropdown */}
                {notificationBellOpen && (
                  <div className="absolute right-0 mt-2.5 w-80 bg-brand-surface border border-brand-border rounded-2xl shadow-lg p-4 space-y-3 font-mono text-xs z-50 text-brand-ink">
                    <div className="flex justify-between items-center border-b border-brand-border pb-2">
                      <span className="text-[10px] text-brand-muted font-bold">ALERTS DISPATCHERS</span>
                      <button onClick={() => setNotificationBellOpen(false)} className="text-[10px] text-brand-terracotta hover:underline font-bold">
                        Hide
                      </button>
                    </div>
                    <div className="max-h-60 overflow-y-auto space-y-2 p-1">
                      {notifications.length === 0 ? (
                        <div className="text-brand-muted text-center py-4">No recent activity reports.</div>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className="p-2.5 bg-brand-cream rounded-xl border border-brand-border space-y-1">
                            <span className={`text-[8px] uppercase font-bold p-0.5 rounded px-1.5 ${
                              n.type === "booking" ? "bg-brand-gold-soft text-brand-gold-text border border-brand-accent/20" :
                              n.type === "payment" ? "bg-green-50 text-green-700 border border-green-200" : "bg-brand-cream border border-brand-border text-brand-muted"
                            }`}>
                              {n.type}
                            </span>
                            <div className="text-brand-ink text-[11px] font-sans font-bold leading-tight mt-1">{n.title}</div>
                            <div className="text-brand-muted text-[10px] lowercase font-sans">{n.message}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile / Admin Lock */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab("dashboard")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1 transition-all ${
                    activeTab === "dashboard" ? "bg-brand-terracotta text-brand-surface" : "bg-brand-cream text-brand-ink border border-brand-border hover:bg-brand-surface"
                  }`}
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  My Hub
                </button>

                {currentUser.role === "admin" && (
                  <button
                    onClick={() => setActiveTab("admin")}
                    className={`p-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1 transition-all ${
                      activeTab === "admin" ? "bg-brand-terracotta text-brand-surface" : "bg-brand-cream text-brand-terracotta hover:bg-brand-surface border border-brand-border"
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="p-2.5 rounded-xl bg-brand-cream border border-brand-border text-brand-muted hover:text-brand-terracotta"
                  title="Sign Out Securely"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="bg-brand-ink hover:opacity-90 text-brand-surface px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>

        </div>
      </nav>

      {/* ----------------- CHAT OVERLAY COMPONENT ----------------- */}
      <AnimatePresence>
        {chatConsoleOpen && currentUser && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-4xl"
            >
              <ChatPanel
                currentUserId={currentUser.id}
                currentUserRole={currentUser.role}
                defaultPartnerId={chatPartnerId}
                onClose={() => {
                  setChatConsoleOpen(false);
                  setChatPartnerId(undefined);
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ----------------- AUTH MODAL ----------------- */}
      {authOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl relative">
            <button
              onClick={() => setAuthOpen(false)}
              className="absolute right-4 top-4 z-10 text-zinc-400 hover:text-white p-2"
            >
              ✕
            </button>
            <Auth onSuccess={handleAuthSuccess} />
          </div>
        </div>
      )}

      {/* ----------------- MAIN VIEWPORTS ORCHESTRATION ----------------- */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 sm:px-6">

        {/* SCREEN 1: THE HOME DASHBOARD */}
        {activeTab === "home" && !selectedStudio && (
          <div className="space-y-12">
            
            {/* Hero Interactive Search Section */}
            <div className="text-center py-10 sm:py-16 relative">
              <span className="bg-brand-terracotta-soft text-brand-terracotta border border-brand-terracotta/20 px-4 py-1.5 rounded-full text-[10px] font-mono tracking-wider uppercase font-bold inline-block mb-4">
                ✨ Verified Professional Media Hub
              </span>
              <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-brand-ink font-serif max-w-4xl mx-auto leading-tight">
                Frame Your Moments with <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-accent via-brand-terracotta to-brand-accent">Organic Mastery</span>
              </h2>
              <p className="mt-4 text-brand-muted text-sm sm:text-base max-w-2xl mx-auto font-sans leading-relaxed">
                Book top-rated photographers, drone surveyors and cinematic visual designers. Clear pricing, fully verified portfolio proofs, and platform protected transactions.
              </p>

              {/* Advanced UI/UX Search Engine Integration */}
              <div className="mt-8 max-w-2xl mx-auto relative px-4">
                <div className="flex bg-brand-surface border border-brand-border rounded-2xl p-2 shadow-md items-center gap-1.5 focus-within:border-brand-accent transition-all">
                  <Search className="w-4 h-4 text-brand-muted ml-2" />
                  <input
                    type="text"
                    placeholder="e.g., Wedding photographer under ₹50,000 near me..."
                    onKeyDown={(e) => e.key === "Enter" && executeNaturalSearch((e.target as HTMLInputElement).value)}
                    className="flex-1 pl-1 bg-transparent text-xs text-brand-ink focus:outline-none placeholder-brand-muted"
                  />
                  <button
                    onClick={() => {
                      const input = document.querySelector("input[placeholder*='Wedding photographer']") as HTMLInputElement;
                      if (input) executeNaturalSearch(input.value);
                    }}
                    className="bg-brand-terracotta text-brand-surface px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all hover:opacity-90 cursor-pointer"
                  >
                    Analyze
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 justify-center mt-3 text-brand-muted text-[10px] font-mono">
                  <span>Try:</span>
                  <button onClick={() => executeNaturalSearch("Wedding photographer under ₹50,000 near Mumbai")} className="text-brand-terracotta hover:underline font-semibold">
                    "Wedding photographer under ₹50,000"
                  </button>
                  <span>•</span>
                  <button onClick={() => executeNaturalSearch("Drone services in Mumbai")} className="text-brand-terracotta hover:underline font-semibold">
                    "Drone services Mumbai"
                  </button>
                </div>
              </div>
            </div>

            {/* AI Recommendation Grounding Wizard Widget */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="my-6"
            >
              <AIWizard
                userLocation={currentUser?.location}
                onSelectStudio={(id) => {
                  const match = studios.find(s => s.id === id);
                  if (match) {
                    setSelectedStudio(match);
                    setActiveTab("studios");
                  }
                }}
              />
            </motion.div>

            {/* Category selection bar */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-serif font-bold text-lg text-brand-ink uppercase tracking-widest">Shoot Categories</h3>
                <span className="text-brand-muted font-mono text-[10px] font-bold">VERIFIED GATES</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CATEGORIES.map((category, idx) => {
                  const isS = selectedCategory === category;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedCategory(category);
                        setFilterCategory(category);
                        fetchStudios();
                        setActiveTab("search");
                      }}
                      className="p-4 bg-brand-surface border border-brand-border rounded-2xl text-center flex flex-col items-center justify-center hover:border-brand-accent/40 hover:scale-[1.01] active:scale-95 transition-all text-brand-ink"
                    >
                      {category === "Wedding" ? <Sparkles className="w-6 h-6 text-brand-accent mb-2" /> :
                       category === "Drone Services" ? <Film className="w-6 h-6 text-brand-terracotta mb-2" /> :
                       <Camera className="w-6 h-6 text-brand-muted mb-2" />}
                      <span className="text-xs font-mono font-medium truncate w-full">{category}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Featured Popular Studios Display */}
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-2 border-b border-brand-border">
                <h3 className="font-serif font-black text-lg text-brand-ink tracking-widest uppercase">Popular Studios & Trending Creators</h3>
                <button onClick={() => setActiveTab("search")} className="text-xs text-brand-terracotta hover:underline font-bold">
                  View entire library ({studios.length})
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {studios.filter(s => s.is_verified).slice(0, 3).map((std) => (
                  <div
                    key={std.id}
                    className="bg-brand-surface border border-brand-border rounded-3xl overflow-hidden hover:border-brand-accent/30 hover:shadow-md transition-all group flex flex-col justify-between"
                  >
                    <div className="relative h-48 overflow-hidden bg-brand-cream">
                      <img
                        src={std.profile_image}
                        alt={std.studio_name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/40 via-transparent to-transparent opacity-80" />
                      <div className="absolute top-3 left-3 bg-brand-surface/90 border border-brand-border backdrop-blur-sm px-3 py-1 rounded-full text-[9px] font-mono tracking-wide flex items-center gap-1 text-brand-ink">
                        <Sparkles className="w-3 h-3 text-brand-accent" />
                        {std.category}
                      </div>
                      
                      {std.featured && (
                        <div className="absolute top-3 right-3 bg-brand-accent text-brand-surface font-mono font-black px-2 py-0.5 rounded text-[8px] uppercase tracking-wider">
                          Premium Partner
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <h4 className="text-brand-ink font-bold font-serif text-base leading-tight truncate max-w-[70%]">
                            {std.studio_name}
                          </h4>
                          <div className="flex items-center text-brand-accent text-xs">
                            <Star className="w-3.5 h-3.5 fill-brand-accent mr-0.5" />
                            {std.rating}
                            <span className="text-brand-muted text-[10px] ml-1">({std.rating_count || 10})</span>
                          </div>
                        </div>
                        <p className="text-brand-muted text-xs line-clamp-2 leading-relaxed">
                          {std.description}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-brand-border">
                        <div className="flex justify-between items-center text-[10px] font-mono text-brand-muted">
                          <span>📍 {std.address}</span>
                          <span>🎖 {std.experience_years}y Exp</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="font-mono">
                            <span className="text-[9px] text-brand-muted block uppercase leading-tight font-semibold">STARTING RATE</span>
                            <span className="text-sm font-bold text-brand-terracotta font-serif">
                              ₹{(std.minPrice || 15000).toLocaleString()}
                            </span>
                          </div>
                          
                          <button
                            onClick={() => {
                              setSelectedStudio(std);
                              setActiveTab("studios");
                            }}
                            className="bg-brand-ink text-brand-surface hover:opacity-90 px-3 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                          >
                            Explore Studio <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended services bundle promos */}
            <div className="bg-gradient-to-r from-brand-terracotta-soft via-brand-surface to-brand-cream border border-brand-border p-8 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-4">
                <span className="bg-brand-terracotta-soft text-brand-terracotta border border-brand-terracotta/20 px-3 py-1 rounded-full text-[10px] font-mono tracking-wider font-bold">
                  CREATOR ECONOMIC GUILD
                </span>
                <h3 className="text-2xl font-bold font-serif text-brand-ink leading-tight">
                  Premium Guild Subscriptions
                </h3>
                <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                  Register as a Premium Creator Studio today. Benefits include high featured visibility search flags, unlimited portfolio uploads, custom pricing widgets, and 0% commission on the first three client contracts!
                </p>
                <div className="flex gap-4 pt-2 font-mono text-xs">
                  <div className="bg-brand-cream border border-brand-border p-3 rounded-xl">
                    <span className="text-brand-muted block uppercase text-[8px]">Basic Access</span>
                    <span className="text-brand-ink font-bold block mt-0.5">Free Plan</span>
                  </div>
                  <div className="bg-brand-gold-soft border border-brand-accent/20 p-3 rounded-xl">
                    <span className="text-brand-gold-text block uppercase text-[8px]">Featured Live</span>
                    <span className="text-brand-gold-text font-bold block mt-0.5">Premium Subscription</span>
                  </div>
                </div>
              </div>
              <div className="bg-brand-cream p-6 rounded-2xl border border-brand-border space-y-4">
                <h4 className="text-sm font-semibold text-brand-ink uppercase tracking-wider font-mono">Commission Structure:</h4>
                <div className="space-y-2 text-xs font-sans text-brand-muted">
                  <div className="flex justify-between pb-1 border-b border-brand-border">
                    <span>Base Digital Booking (e.g.)</span>
                    <span className="text-brand-ink font-semibold">₹50,000</span>
                  </div>
                  <div className="flex justify-between pb-1 border-b border-brand-border">
                    <span>10% Platform Admin Levy</span>
                    <span className="text-brand-terracotta font-semibold">- ₹5,000</span>
                  </div>
                  <div className="flex justify-between pb-1 border-b border-brand-border">
                    <span>Studio Net Dispatched Remit</span>
                    <span className="text-emerald-600 font-semibold font-bold">₹45,000</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setActiveTab("home");
                    setAuthOpen(true);
                  }}
                  className="w-full bg-brand-surface border border-brand-border text-brand-ink hover:text-brand-terracotta font-mono text-xs uppercase py-2.5 rounded-xl cursor-pointer font-bold"
                >
                  Register Creator Business Account
                </button>
              </div>
            </div>

          </div>
        )}

        {/* SCREEN 2: ALL STUDIOS LISTING / DETAILED SEARCH FILTERS */}
        {activeTab === "search" && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-4 border-b border-brand-border">
              <div>
                <h3 className="text-xl font-bold uppercase tracking-widest text-brand-ink font-serif">Marketplace Directory</h3>
                <p className="text-xs text-brand-muted">Apply rigorous metrics (pricing, locations and certifications) to locate ideal creators.</p>
              </div>
              <div className="text-xs font-mono text-brand-terracotta font-bold">
                ACTIVE CODES: {studios.length} CREATOR UNITS LIVE
              </div>
            </div>

            {/* Filter controls panel */}
            <div className="bg-brand-surface border border-brand-border rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shadow-sm">
              
              <div className="space-y-1">
                <label className="text-brand-muted text-[10px] font-mono uppercase font-bold tracking-wide">Category Category</label>
                <select
                  value={filterCategory}
                  onChange={(e) => {
                    setFilterCategory(e.target.value);
                    fetchStudios();
                  }}
                  className="w-full px-3 py-2 bg-brand-cream border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((c, i) => <option key={i} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-brand-muted text-[10px] font-mono uppercase font-bold tracking-wide">Location Region</label>
                <select
                  value={filterLocation}
                  onChange={(e) => {
                    setFilterLocation(e.target.value);
                    fetchStudios();
                  }}
                  className="w-full px-3 py-2 bg-brand-cream border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none"
                >
                  {INDIA_MAJORS.map((loc, i) => <option key={i} value={loc}>{loc}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center text-brand-muted text-[10px] font-mono uppercase font-bold">
                  <span>Price Cap</span>
                  <span className="text-brand-terracotta font-bold">₹{parseInt(filterPrice).toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="15000"
                  max="150000"
                  step="5000"
                  value={filterPrice}
                  onChange={(e) => {
                    setFilterPrice(e.target.value);
                    fetchStudios();
                  }}
                  className="w-full h-1 bg-brand-cream rounded-lg appearance-none cursor-pointer accent-brand-accent mr-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-brand-muted text-[10px] font-mono uppercase font-bold tracking-wide">Min Guild Rating</label>
                <select
                  value={filterRating}
                  onChange={(e) => {
                    setFilterRating(e.target.value);
                    fetchStudios();
                  }}
                  className="w-full px-3 py-2 bg-brand-cream border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none"
                >
                  <option value="4.0">⭐️ 4.0+ Stars</option>
                  <option value="4.5">⭐️ 4.5+ Stars</option>
                  <option value="4.8">⭐️ 4.8+ Stars</option>
                </select>
              </div>
            </div>

            {/* Results Grid */}
            {studios.length === 0 ? (
              <div className="py-16 text-center">
                <SlidersHorizontal className="w-12 h-12 text-brand-muted mx-auto mb-3" />
                <h4 className="text-brand-muted text-sm font-bold font-mono">No matching verified studios found.</h4>
                <p className="text-brand-muted text-xs mt-1">Try to broaden your pricing slide bar or use alternative location parameters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {studios.map((std) => (
                  <div
                    key={std.id}
                    className="bg-brand-surface border border-brand-border rounded-3xl overflow-hidden hover:border-brand-accent/20 transition-all flex flex-col justify-between group shadow-sm hover:shadow-md"
                  >
                    <div className="relative h-44 overflow-hidden">
                      <img src={std.profile_image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/40 to-transparent opacity-80" />
                      
                      {/* Saved toggle */}
                      <button
                        onClick={() => {
                          if (savedStudios.includes(std.id)) {
                            setSavedStudios(savedStudios.filter(id => id !== std.id));
                          } else {
                            setSavedStudios([...savedStudios, std.id]);
                          }
                        }}
                        className="absolute bottom-3 right-3 p-2 rounded-full backdrop-blur-md bg-brand-surface/80 border border-brand-border hover:text-brand-terracotta"
                      >
                        <Heart className={`w-3.5 h-3.5 ${savedStudios.includes(std.id) ? "fill-brand-terracotta text-brand-terracotta" : "text-brand-muted"}`} />
                      </button>

                      <div className="absolute top-3 left-3 bg-brand-surface/90 border border-brand-border text-brand-ink text-[9px] font-mono px-2.5 py-0.5 rounded-full uppercase">
                        {std.category}
                      </div>

                      {!std.is_verified && (
                        <div className="absolute top-3 right-3 bg-brand-accent/20 text-brand-accent border border-brand-accent/30 font-mono text-[8px] px-2 py-0.5 rounded uppercase">
                          Pending Approval
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-brand-ink font-serif font-semibold text-sm truncate max-w-[80%]">{std.studio_name}</h4>
                          <div className="flex items-center text-brand-accent text-xs">
                            <Star className="w-3.5 h-3.5 fill-brand-accent mr-0.5" />
                            {std.rating}
                          </div>
                        </div>
                        <p className="text-brand-muted text-xs line-clamp-2">{std.description}</p>
                      </div>

                      <div className="border-t border-brand-border pt-3 space-y-3">
                        <div className="flex justify-between items-center text-[10px] font-mono text-brand-muted">
                          <span>📍 {std.address}</span>
                          <span>🎖 {std.experience_years}y Exp</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="text-[8px] text-brand-muted block font-mono font-semibold uppercase leading-tight">PACKAGES RANGE</span>
                            <span className="text-sm font-bold text-brand-terracotta">
                              ₹{(std.minPrice || 15000).toLocaleString()} - ₹{(std.maxPrice || 50000).toLocaleString()}
                            </span>
                          </div>
                          
                          <button
                            onClick={() => {
                              setSelectedStudio(std);
                              setActiveTab("studios");
                            }}
                            className="bg-brand-ink text-brand-surface hover:opacity-95 text-xs px-3.5 py-2 rounded-xl font-mono"
                          >
                            Enter Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SCREEN 3: DETAILED STUDIO PROFILE PAGE */}
        {activeTab === "studios" && selectedStudio && (
          <div className="space-y-8">
            
            {/* Header profile card container */}
            <div className="bg-brand-surface border border-brand-border rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col md:flex-row gap-6 items-start shadow-sm">
              
              <div className="w-full md:w-56 h-56 rounded-2xl bg-brand-cream overflow-hidden shrink-0 border border-brand-border relative z-10">
                <img src={selectedStudio.profile_image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>

              <div className="space-y-4 flex-1">
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <span className="bg-brand-terracotta-soft text-brand-terracotta border border-brand-terracotta/20 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wide font-bold">
                      {selectedStudio.category} Guild Creator
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-brand-ink font-serif mt-2">{selectedStudio.studio_name}</h2>
                    <p className="text-xs text-brand-muted font-mono leading-tight">Owner / Manager Lead: {selectedStudio.owner_name}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (savedStudios.includes(selectedStudio.id)) {
                          setSavedStudios(savedStudios.filter(id => id !== selectedStudio.id));
                        } else {
                          setSavedStudios([...savedStudios, selectedStudio.id]);
                        }
                      }}
                      className="p-3 bg-brand-cream border border-brand-border rounded-xl text-brand-muted hover:text-brand-terracotta"
                    >
                      <Heart className={`w-4 h-4 ${savedStudios.includes(selectedStudio.id) ? "fill-brand-terracotta text-brand-terracotta" : ""}`} />
                    </button>
                    
                    {currentUser && (
                      <button
                        onClick={() => {
                          setChatPartnerId(selectedStudio.owner_id);
                          setChatConsoleOpen(true);
                        }}
                        className="bg-brand-terracotta text-brand-surface px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" /> Chat with Creator
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-brand-muted text-xs sm:text-sm leading-relaxed max-w-3xl">
                  {selectedStudio.description}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-brand-border pt-4 font-mono text-xs text-brand-muted">
                  <div>
                    <span className="text-[10px] text-brand-muted block font-semibold">ADDRESS VENUE</span>
                    <span className="text-brand-ink font-medium font-semibold">📍 {selectedStudio.address}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-brand-muted block font-semibold">RATINGS FEEDBACK</span>
                    <span className="text-brand-accent font-bold">★ {selectedStudio.rating} ({selectedStudio.rating_count || 10} reviews)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-brand-muted block font-semibold">EXPERIENCE</span>
                    <span className="text-brand-ink font-medium font-semibold">🎖 {selectedStudio.experience_years} Years Live</span>
                  </div>
                </div>
              </div>
            </div>

            {/* TWO COLUMN GRID: LEFT = PORTFOLIO & SERVICES, RIGHT = CALENDAR & SCHEDULING FORM */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column = Portfolio items gallery & packages */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* Commercial service Packages */}
                <div className="space-y-4">
                  <h3 className="font-serif font-bold text-lg text-brand-ink uppercase tracking-widest pb-1 border-b border-brand-border">
                    Pricing Service Packages Available
                  </h3>
                  <div className="space-y-4">
                    {selectedStudio.services && selectedStudio.services.length > 0 ? (
                      selectedStudio.services.map((pkg: ServicePackage) => (
                        <div
                          key={pkg.id}
                          className="bg-brand-surface border border-brand-border p-5 rounded-3xl grid grid-cols-1 sm:grid-cols-3 gap-4 items-center"
                        >
                          <div className="sm:col-span-2 space-y-2">
                            <span className="bg-brand-cream text-brand-muted border border-brand-border px-1.5 py-0.5 rounded text-[8px] font-mono tracking-widest uppercase">
                              ⏱ {pkg.duration}
                            </span>
                            <h4 className="text-brand-ink text-base font-bold font-serif mt-1">{pkg.package_name}</h4>
                            <p className="text-brand-muted text-xs leading-relaxed">{pkg.description}</p>
                            
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {pkg.included_services?.map((inc, i) => (
                                <span key={i} className="bg-brand-cream text-brand-terracotta border border-brand-border px-2 py-0.5 rounded text-[9px] font-mono font-semibold">
                                  ✓ {inc}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="text-center sm:text-right space-y-3 shrink-0">
                            <div>
                              <span className="text-[9px] text-brand-muted block font-mono uppercase">ESTIMATED PRICE</span>
                              <span className="text-xl font-bold text-brand-terracotta font-serif">
                                ₹{pkg.price.toLocaleString()}
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                if (!currentUser) {
                                  alert("Please log in to complete booking requests.");
                                  setAuthOpen(true);
                                } else {
                                  setBookingInProcessStudio(selectedStudio);
                                }
                              }}
                              className="w-full bg-brand-ink text-brand-surface hover:opacity-90 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer"
                            >
                              Request Quote
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 bg-zinc-900 rounded-3xl text-zinc-650 text-xs font-mono text-center">
                        No customized packages configured. Request quote from the creator directly.
                      </div>
                    )}
                  </div>
                </div>

                {/* Media Portfolio Showcase Photo/Video / Instagram Reels */}
                <div className="space-y-4">
                  <h3 className="font-sans font-black text-base text-zinc-100 uppercase tracking-widest pb-1 border-b border-zinc-900">
                    Verification Portfolio Proofs
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {selectedStudio.portfolio && selectedStudio.portfolio.length > 0 ? (
                      selectedStudio.portfolio.map((port: any) => (
                        <div
                          key={port.id}
                          className="group relative h-36 bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-850 hover:border-amber-500/30 transition-all"
                        >
                          <img src={port.media_url} className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-zinc-950/70 p-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end">
                            <span className="bg-amber-500 text-zinc-950 text-[7px] font-mono font-bold px-1 py-0.5 rounded uppercase self-start mb-1">
                              {port.media_type}
                            </span>
                            <span className="text-[10px] text-white font-mono font-bold leading-tight truncate">{port.title}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-3 p-8 bg-zinc-900 rounded-3xl text-zinc-650 text-xs font-mono text-center">
                        Portfolio is pending upload of pictures/videos. Use chat to request visuals.
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column = Calendar mock & booking actions / reviews */}
              <div className="space-y-8">
                
                {/* Standard availability board */}
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4 text-center">
                  <h4 className="text-white text-xs font-mono font-bold uppercase tracking-wider text-left pb-2 border-b border-zinc-850">
                    📆 Availability Calendar Status
                  </h4>
                  <div className="grid grid-cols-7 gap-1.5 text-[10px] font-mono text-zinc-550 pt-2">
                    <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                    {[...Array(30)].map((_, i) => {
                      const isBooked = [4, 9, 15, 20, 24].includes(i + 1);
                      return (
                        <span
                          key={i}
                          className={`p-2 rounded-lg ${
                            isBooked ? "bg-rose-500/10 text-rose-500 border border-rose-500/25 cursor-not-allowed" : "bg-zinc-950 text-zinc-400"
                          }`}
                        >
                          {i + 1}
                        </span>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-zinc-500 text-left">
                    🔴 Red slots are currently locked for weddings or booked events.
                  </p>
                </div>

                {/* Customer Reviews form & display */}
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4">
                  <h4 className="text-white text-xs font-mono font-bold uppercase tracking-wider pb-2 border-b border-zinc-855">
                    Ratings & Feedback
                  </h4>

                  {/* Reviews lists */}
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {selectedStudio.reviews && selectedStudio.reviews.length > 0 ? (
                      selectedStudio.reviews.map((rev: any) => (
                        <div key={rev.id} className="p-3 bg-zinc-950 rounded-xl space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="text-zinc-400 font-bold">{rev.customer_name}</span>
                            <span className="text-amber-400">★ {rev.rating}</span>
                          </div>
                          <p className="text-zinc-300 text-xs italic font-sans">{rev.comment}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-zinc-600 text-xs font-mono py-2">No reviews left by clients yet.</div>
                    )}
                  </div>

                  {/* Write a review (Customer only) */}
                  {currentUser && currentUser.role === "customer" && (
                    <div className="pt-3 border-t border-zinc-850 space-y-3">
                      <p className="text-[10px] font-mono uppercase text-zinc-500">Post Feedbacks</p>
                      <div className="flex items-center gap-1.5 bg-zinc-950 p-2.5 rounded-xl border border-zinc-850 justify-between">
                        <span className="text-zinc-400 text-xs font-mono">Rating:</span>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map(v => (
                            <button
                              key={v}
                              onClick={() => setNewReviewRate(v)}
                              className={`text-sm ${newReviewRate >= v ? "text-amber-500" : "text-zinc-700"}`}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Type review commenting..."
                        value={newReviewComment}
                        onChange={(e) => setNewReviewComment(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-950 border border-zinc-855 rounded-xl text-xs text-white focus:outline-none"
                      />
                      <button
                        onClick={() => handleAddReview(selectedStudio.id)}
                        className="w-full bg-zinc-950 border border-zinc-800 text-white font-mono text-xs uppercase py-2 rounded-xl"
                      >
                        File Comment List
                      </button>
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        )}

        {/* MOCK BOOKING FORM INJECTOR */}
        <AnimatePresence>
          {bookingInProcessStudio && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
              <BookingForm
                studio={bookingInProcessStudio}
                packages={bookingInProcessStudio.services || []}
                currentUser={currentUser}
                onSuccess={(bkg) => {
                  setBookingInProcessStudio(null);
                  alert(`Booking sent successfully to ${bookingInProcessStudio.studio_name}! Check 'My Hub' for approvals and payments.`);
                  setActiveTab("dashboard");
                }}
                onCancel={() => setBookingInProcessStudio(null)}
              />
            </div>
          )}
        </AnimatePresence>

        {/* SCREEN 5: PAYMENTS MODAL */}
        <AnimatePresence>
          {activePayingBooking && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-mono text-zinc-300">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-6 rounded-3xl shadow-2xl space-y-6"
              >
                <div className="flex justify-between items-start border-b border-zinc-800 pb-3">
                  <div>
                    <span className="text-[10px] text-amber-500 uppercase font-bold tracking-widest">SECURE PAYMENT</span>
                    <h3 className="text-white font-bold font-sans text-base mt-0.5">Secure Razorpay / Stripe</h3>
                  </div>
                  <button onClick={() => setActivePayingBooking(null)} className="text-zinc-500 hover:text-white">✕</button>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>Particular Package Name:</span>
                    <span className="text-white">{activePayingBooking.package_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Scheduled Shooting Date:</span>
                    <span className="text-zinc-400">{activePayingBooking.booking_date}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-zinc-800">
                    <span>Total Bill To Pay:</span>
                    <span className="text-amber-500">₹{activePayingBooking.price.toLocaleString()}</span>
                  </div>
                </div>

                {/* Checkout simulation input fields */}
                <form onSubmit={handleLockPayment} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-zinc-500 text-[10px] uppercase">Card Number Details</label>
                    <input
                      type="text"
                      required
                      placeholder="4111 2222 3333 4444"
                      maxLength={19}
                      value={payCard_num}
                      onChange={(e) => setPayCard_num(e.target.value)}
                      className="w-full px-3 py-2.5 bg-zinc-950 border border-zinc-850 rounded-xl text-xs text-white uppercase text-center font-bold tracking-widest"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-brand-muted text-[10px] uppercase font-bold">Expiry</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/YY"
                        maxLength={5}
                        value={payCard_expiry}
                        onChange={(e) => setPayCard_expiry(e.target.value)}
                        className="w-full px-3 py-2.5 bg-brand-cream border border-brand-border rounded-xl text-xs text-brand-ink text-center font-bold tracking-widest font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-brand-muted text-[10px] uppercase font-bold">CVV</label>
                      <input
                        type="password"
                        required
                        maxLength={3}
                        value={payCard_cvv}
                        onChange={(e) => setPayCard_cvv(e.target.value)}
                        className="w-full px-3 py-2.5 bg-brand-cream border border-brand-border rounded-xl text-xs text-brand-ink text-center font-bold tracking-widest font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-brand-terracotta text-brand-surface font-bold font-mono text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 shadow-md hover:opacity-95 cursor-pointer uppercase"
                  >
                    <CreditCard className="w-4 h-4" /> Finalize Settled Transaction
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* SCREEN 6: DYNAMIC INVOICE DISPLAY */}
        {activeInvoice && (
          <InvoiceModal booking={activeInvoice} onClose={() => setActiveInvoice(null)} />
        )}


        {/* CLIENT & CREATOR PORTAL DASHBOARD (HUBS) */}
        {activeTab === "dashboard" && currentUser && (
          <div className="space-y-8">
            <div className="p-6 bg-brand-surface border border-brand-border rounded-3xl relative overflow-hidden shadow-sm">
              <span className="bg-brand-terracotta-soft text-brand-terracotta border border-brand-terracotta/25 px-3 py-1 rounded-full text-[9px] font-mono uppercase tracking-wide font-bold">
                Role Context: {currentUser.role.toUpperCase()}
              </span>
              <h2 className="text-2xl font-bold font-serif text-brand-ink mt-2">Commercial Hub: {currentUser.name}</h2>
              <p className="text-brand-muted text-xs font-mono mt-1">📍 Local Coordinates: {currentUser.location} • Contact ID: {currentUser.phone}</p>
            </div>

            {/* DASHBOARD OPTION A: CUSTOMER CLIENT ENGINE */}
            {currentUser.role === "customer" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left side = Saved bookmark list & Reviews list */}
                <div className="space-y-6">
                  
                  {/* Bookmark board */}
                  <div className="bg-brand-surface border border-brand-border p-6 rounded-3xl space-y-4 shadow-sm">
                    <h4 className="text-brand-ink text-xs font-mono font-bold uppercase tracking-wider pb-2 border-b border-brand-border">
                      ❤️ Bookmarked / Saved Studios
                    </h4>
                    {savedStudios.length === 0 ? (
                      <div className="text-brand-muted text-xs font-mono text-center py-6">No saved studios. Heart a studio listing to save.</div>
                    ) : (
                      <div className="space-y-3">
                        {studios.filter(s => savedStudios.includes(s.id)).map((std) => (
                          <div key={std.id} className="p-3 bg-brand-cream rounded-xl border border-brand-border flex justify-between items-center">
                            <div>
                              <h5 className="text-brand-ink text-xs font-bold font-serif">{std.studio_name}</h5>
                              <span className="text-[10px] text-brand-accent font-mono font-bold">★ {std.rating} Rating</span>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedStudio(std);
                                setActiveTab("studios");
                              }}
                              className="text-brand-terracotta hover:underline text-[10px] font-mono font-bold"
                            >
                              Explore
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                {/* Right side bookings trackers */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-brand-surface border border-brand-border p-6 rounded-3xl space-y-4 shadow-sm">
                    <h4 className="text-brand-ink text-xs font-mono font-bold uppercase tracking-wider pb-2 border-b border-brand-border">
                      📖 My Bookings & Contracts lists
                    </h4>

                    {/* Simulating Customer Booking lists */}
                    <div className="space-y-4">
                      {(() => {
                        const combined: Booking[] = [...customerBookings];
                        
                        // Seed default custom items for a premium demonstration if not already returned in db state
                        if (!combined.some(b => b.id === "bkg_1")) {
                          combined.push({
                            id: "bkg_1",
                            customer_id: currentUser.id,
                            customer_name: currentUser.name,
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
                            transaction_id: "tx_908311284",
                            created_at: "2026-06-01T12:00:00Z"
                          });
                        }
                        
                        if (!combined.some(b => b.id === "bkg_2")) {
                          combined.push({
                            id: "bkg_2",
                            customer_id: currentUser.id,
                            customer_name: currentUser.name,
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
                            transaction_id: "tx_382104928",
                            created_at: "2026-06-10T15:30:00Z"
                          });
                        }

                        if (!combined.some(b => b.id === "bkg_3")) {
                          combined.push({
                            id: "bkg_3",
                            customer_id: currentUser.id,
                            customer_name: currentUser.name,
                            studio_id: "std_3",
                            studio_name: "Royal Rajputana Weddings",
                            service_id: "pkg_5",
                            package_name: "Royal Fort Shoot Package",
                            price: 90000,
                            commission: 9000,
                            booking_date: "2026-10-12",
                            location: "Amer Fort, Jaipur",
                            status: "accepted",
                            payment_status: "unpaid",
                            created_at: "2026-06-11T12:00:00Z"
                          });
                        }

                        // Sort bookings by date
                        const sortedBookings = combined.sort((a, b) => new Date(a.booking_date).getTime() - new Date(b.booking_date).getTime());

                        return sortedBookings.map((booking) => {
                          const isCompleted = booking.status === "completed";
                          const isPaid = booking.payment_status === "paid";
                          const isUnpaid = booking.payment_status === "unpaid";
                          const isUpcoming = !isCompleted && new Date(booking.booking_date).getTime() > Date.now();

                          return (
                            <div key={booking.id} className="p-4 bg-brand-cream border border-brand-border rounded-2xl flex flex-col gap-4 shadow-sm">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div className="space-y-1">
                                  {isCompleted ? (
                                    <span className="bg-green-50 text-green-700 border border-green-200 text-[9px] font-mono px-2 py-0.5 rounded uppercase font-bold">
                                      Status: Completed
                                    </span>
                                  ) : isPaid ? (
                                    <span className="bg-amber-50 text-amber-800 border border-brand-accent/20 text-[9px] font-mono px-2 py-0.5 rounded uppercase font-bold">
                                      Status: Accepted & Paid
                                    </span>
                                  ) : (
                                    <span className="bg-brand-terracotta-soft text-brand-terracotta border border-brand-terracotta/20 text-[9px] font-mono px-2 py-0.5 rounded uppercase font-bold">
                                      Status: Request Approved (Unpaid)
                                    </span>
                                  )}
                                  <h5 className="text-brand-ink font-bold font-serif text-sm">{booking.package_name}</h5>
                                  <p className="text-[10px] text-brand-muted font-mono leading-tight">
                                    Studio: {booking.studio_name} • Date: {booking.booking_date}
                                  </p>
                                </div>
                                <div className="text-right shrink-0 space-y-2 w-full sm:w-auto flex sm:flex-col justify-between sm:justify-start items-center sm:items-end">
                                  <div className="text-brand-ink text-sm font-bold font-mono">₹{booking.price ? booking.price.toLocaleString("en-IN") : "0"}</div>
                                  
                                  {isUnpaid ? (
                                    <button
                                      onClick={() => setActivePayingBooking(booking)}
                                      className="bg-brand-terracotta hover:bg-brand-terracotta/95 text-brand-surface font-mono text-[10px] font-black px-4 py-2 rounded-xl uppercase flex items-center gap-1 shadow-md cursor-pointer"
                                    >
                                      💳 SECURE CHECKOUT
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => setActiveInvoice(booking)}
                                      className="bg-brand-surface text-brand-ink border border-brand-border px-3 py-1.5 rounded-xl text-[10px] font-mono flex items-center gap-1 hover:text-brand-terracotta font-bold"
                                    >
                                      <FileText className="w-3 h-3 text-brand-accent" /> Invoice JSON
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Countdown Timer for Upcoming Bookings */}
                              {isUpcoming && (
                                <BookingCountdown targetDate={booking.booking_date} />
                              )}
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* DASHBOARD OPTION B: STUDIO OWNER / PORTFOLIO MANAGER HUB */}
            {currentUser.role === "studio_owner" && (
              <div className="space-y-8">
                
                {/* Statistics panel */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
                    <span className="text-[10px] font-mono text-zinc-550 block uppercase">Estimated Volume</span>
                    <span className="text-xl font-bold font-sans text-white block mt-1">₹90,000</span>
                  </div>
                  <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
                    <span className="text-[10px] font-mono text-zinc-550 block uppercase">Net Earnings (Commission adjusted)</span>
                    <span className="text-xl font-bold font-sans text-emerald-450 block mt-1">₹81,000</span>
                  </div>
                  <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
                    <span className="text-[10px] font-mono text-zinc-550 block uppercase">Assigned Bookings</span>
                    <span className="text-xl font-bold font-sans text-amber-500 block mt-1">2 Active</span>
                  </div>
                  <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
                    <span className="text-[10px] font-mono text-zinc-550 block uppercase">Commission Levied</span>
                    <span className="text-xl font-bold font-sans text-zinc-400 block mt-1">₹9,000 (10%)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  
                  {/* Portfolio Management Form Upload */}
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-850">
                      <h4 className="text-white text-xs font-mono font-bold uppercase tracking-wider">
                        📸 Portfolio Upload & Adaptive Compressor
                      </h4>
                      <span className="text-[9px] text-zinc-500 font-mono">MAX 10MB JPG/PNG</span>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-zinc-500 text-[9px] font-mono uppercase">Reference Media URL</label>
                        <input
                          type="text"
                          placeholder="e.g. https://images.unsplash.com/your-photo-shot"
                          value={sampleUploadUrl}
                          onChange={(e) => setSampleUploadUrl(e.target.value)}
                          className="w-full px-3 py-2 bg-zinc-950 border border-zinc-850 rounded-xl text-xs text-zinc-200"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-zinc-500 text-[9px] font-mono uppercase">Media type</label>
                          <select
                            value={sampleUploadType}
                            onChange={(e) => setSampleUploadType(e.target.value as any)}
                            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-850 rounded-xl text-xs text-white"
                          >
                            <option value="photo">Photograph Image</option>
                            <option value="video">Cinematic Video Cut</option>
                            <option value="reel">Active Instagram Reel</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-zinc-500 text-[9px] font-mono uppercase">Shot Title</label>
                          <input
                            type="text"
                            placeholder="e.g. Sunset Bridal Portrait"
                            value={sampleUploadTitle}
                            onChange={(e) => setSampleUploadTitle(e.target.value)}
                            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-850 rounded-xl text-xs text-zinc-200"
                          />
                        </div>
                      </div>

                      {uploadProgress !== null && (
                        <div className="bg-zinc-950/60 p-3.5 border border-amber-500/20 rounded-xl space-y-2">
                          <div className="flex justify-between text-[9px] font-mono text-amber-500 font-medium">
                            <span>🗜 ADAPTIVE COMPRESSION PROCESS ACTIVE</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                            <div className="bg-amber-500 h-full transition-all" style={{ width: `${uploadProgress}%` }} />
                          </div>
                          <p className="text-[8px] text-zinc-600 font-mono uppercase">Compressing vectors... reducing payload bytes... saving to secure storage</p>
                        </div>
                      )}

                      <button
                        onClick={handleSimulatedUpload}
                        className="w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-white font-mono text-xs uppercase py-3 rounded-xl flex items-center justify-center gap-1 shadow"
                      >
                        <Upload className="w-4 h-4 text-rose-500" /> Start Upload Sequence
                      </button>
                    </div>

                    {/* Active Upload lists */}
                    <div className="pt-3 space-y-2">
                      <p className="text-[10px] font-mono text-zinc-500 uppercase">My Uploaded Pieces list ({creatorPortfolio.length})</p>
                      <div className="grid grid-cols-4 gap-2">
                        {creatorPortfolio.map(item => (
                          <div key={item.id} className="relative h-14 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950">
                            <img src={item.media_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            <button
                              onClick={async () => {
                                if (confirm("Delete this portfolio listing?")) {
                                  await fetch(`/api/portfolio/${item.id}`, { method: "DELETE" });
                                  fetchStudios();
                                  syncPrivateDashboard();
                                }
                              }}
                              className="absolute top-1 right-1 p-0.5 bg-zinc-950/80 rounded text-rose-450 hover:bg-rose-950/60"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Creator Packages Manager */}
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-850">
                      <h4 className="text-white text-xs font-mono font-bold uppercase tracking-wider">
                        ⚙️ Service Package Catalog Generator
                      </h4>
                      <span className="text-[9px] text-zinc-550 font-mono">CONFIGURE TIER RATE</span>
                    </div>

                    <form onSubmit={handleCreatePackage} className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-zinc-550 text-[9px] font-mono uppercase">Package Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Gold Cinematic Pack"
                            value={newPkgName}
                            onChange={(e) => setNewPkgName(e.target.value)}
                            className="w-full px-3 py-2 bg-zinc-955 border border-zinc-850 rounded-xl text-xs text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-zinc-550 text-[9px] font-mono uppercase">Fixed Price (₹)</label>
                          <input
                            type="number"
                            required
                            placeholder="e.g. 75000"
                            value={newPkgPrice}
                            onChange={(e) => setNewPkgPrice(e.target.value)}
                            className="w-full px-3 py-2 bg-zinc-955 border border-zinc-850 rounded-xl text-xs text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-zinc-550 text-[9px] font-mono uppercase">Estimated Duration</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 2 Days Shoot"
                            value={newPkgDuration}
                            onChange={(e) => setNewPkgDuration(e.target.value)}
                            className="w-full px-3 py-2 bg-zinc-955 border border-zinc-850 rounded-xl text-xs text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-zinc-550 text-[9px] font-mono uppercase">Services Included (Comma-separated)</label>
                          <input
                            type="text"
                            required
                            placeholder="Photographer, Cinematic Teaser, Drone"
                            value={newPkgIncluded}
                            onChange={(e) => setNewPkgIncluded(e.target.value)}
                            className="w-full px-3 py-2 bg-zinc-955 border border-zinc-850 rounded-xl text-xs text-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-zinc-550 text-[9px] font-mono uppercase">Description Detail Scope</label>
                        <textarea
                          rows={2}
                          required
                          placeholder="Provide deep details regarding editing timeline, digital album copy limits..."
                          value={newPkgDesc}
                          onChange={(e) => setNewPkgDesc(e.target.value)}
                          className="w-full px-3.5 py-2 bg-zinc-955 border border-zinc-850 rounded-xl text-xs text-white"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 py-3 rounded-xl font-mono text-xs uppercase font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" /> Add Package to Public Catalog
                      </button>
                    </form>

                    {/* Active Packages list */}
                    <div className="pt-2 divide-y divide-zinc-900 border-t border-zinc-900">
                      {creatorPackages.map(pkg => (
                        <div key={pkg.id} className="py-2 flex justify-between items-center text-xs">
                          <div>
                            <span className="text-zinc-150 font-bold block">{pkg.package_name}</span>
                            <span className="text-[10px] text-zinc-500 font-mono">₹{pkg.price.toLocaleString()} • {pkg.duration}</span>
                          </div>
                          <button
                            onClick={async () => {
                              if (confirm("Delete this package?")) {
                                await fetch(`/api/services/${pkg.id}`, { method: "DELETE" });
                                fetchStudios();
                                syncPrivateDashboard();
                              }
                            }}
                            className="bg-zinc-950 p-2 rounded-xl text-rose-450 hover:bg-zinc-900"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                  </div>

                  {/* Active Booking requests manager from Customers list */}
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4 lg:col-span-2">
                    <h4 className="text-white text-xs font-mono font-bold uppercase tracking-wider pb-2 border-b border-zinc-850">
                      📝 Customer Active Booking Actions & Schedules
                    </h4>
                    
                    {/* Simulated incoming requests */}
                    <div className="space-y-4">
                      
                      <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="space-y-1">
                          <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[9px] font-mono px-2 py-0.5 rounded uppercase font-bold">
                            Incoming: Pending Acceptance
                          </span>
                          <h5 className="text-zinc-100 font-bold text-sm">Classic Candid Wedding Packages</h5>
                          <p className="text-[11px] text-zinc-400 leading-normal">
                            Client: Rahul Sharma • Location: Bandra Hall, Mumbai • Date: 2026-11-20
                          </p>
                          <p className="text-[10px] text-zinc-550 inline-block bg-zinc-900 px-2 py-0.5 rounded font-mono">
                            Special Ask: "Candid couple shoot setup and digital link with retouched visuals"
                          </p>
                        </div>

                        <div className="flex gap-2 shrink-0 self-end sm:self-center">
                          <button
                            onClick={async () => {
                              if (confirm("Accept this booking contract?")) {
                                // Update status API call
                                // Since we compiled a dynamic route:
                                await fetch("/api/bookings/bkg_1/status", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ status: "accepted" })
                                });
                                alert("Booking accepted! Client notified to secure checkout payment.");
                              }
                            }}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl text-xs font-mono font-bold"
                          >
                            Accept
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm("Decline this booking request?")) {
                                await fetch("/api/bookings/bkg_1/status", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ status: "rejected" })
                                });
                                alert("Contract declined.");
                              }
                            }}
                            className="bg-rose-950/20 border border-rose-900/40 hover:bg-rose-900/20 text-rose-450 p-2.5 rounded-xl text-xs font-mono font-bold"
                          >
                            Decline
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>
        )}

        {/* SCREEN 7: ADMIN DASHBOARD CONTROL PANEL */}
        {activeTab === "admin" && currentUser?.role === "admin" && (
          <div className="space-y-8 font-mono text-xs">
            
            <div className="p-6 bg-rose-950/15 border border-rose-900/30 rounded-3xl">
              <span className="text-rose-400 font-mono font-bold uppercase tracking-widest text-[9px]">Platform Operations Gate</span>
              <h2 className="text-xl font-bold text-white mt-1">Super Admin Panel</h2>
              <p className="text-zinc-400 text-[10px] mt-0.5">Control registrations, documents validations, service categories reports and settle transactions boards.</p>
            </div>

            {/* Quick stats totals */}
            {adminAnalytics && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase block">Total bookings count</span>
                  <span className="text-xl font-bold text-white block mt-1">{adminAnalytics.totalBookings} Entries</span>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase block">Platform Volume Gross</span>
                  <span className="text-xl font-bold text-emerald-400 block mt-1">₹{adminAnalytics.totalVolume.toLocaleString()}</span>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                  <span className="text-[10px] text-zinc-400 uppercase block font-bold">10% commission fee check</span>
                  <span className="text-xl font-bold text-amber-500 block mt-1">₹{adminAnalytics.totalCommissions.toLocaleString()}</span>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase block">Total Creator Units</span>
                  <span className="text-xl font-bold text-white block mt-1">{adminAnalytics.totalStudios} Studios</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Studio registration document verification queue */}
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4">
                <h4 className="text-white text-xs font-bold uppercase pb-2 border-b border-zinc-850 flex items-center justify-between">
                  <span>🧑‍💼 Verification documents verification queue</span>
                  <span className="text-[9px] text-amber-500 animate-pulse">● pending files review</span>
                </h4>

                <div className="space-y-4">
                  {studios.filter(s => !s.is_verified).map(std => (
                    <div key={std.id} className="p-4 bg-zinc-950 rounded-2xl border border-zinc-850 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="bg-rose-500/10 text-rose-455 border border-rose-500/25 px-2 py-0.5 rounded text-[8px] uppercase">
                            DOCS PENDING VERIFY
                          </span>
                          <h5 className="text-zinc-100 font-bold block mt-1 text-sm font-sans">{std.studio_name}</h5>
                          <span className="text-[10px] text-zinc-500">Representative: {std.owner_name} • Exp: {std.experience_years}y</span>
                        </div>
                      </div>

                      <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-850 text-[10px] text-zinc-400 space-y-1">
                        <span className="text-zinc-550 block text-[9px] uppercase font-bold">ATTACHED LICENSE CERTIFICATE FILE:</span>
                        <div className="text-white">📄 Lenscraft_incorporation_reg_no_2026_id.pdf</div>
                        <div className="text-zinc-500 italic mt-0.5">Description: "{std.description}"</div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAdminVerify(std.id, true)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve & Live Live
                        </button>
                        <button
                          onClick={() => handleAdminVerify(std.id, false)}
                          className="bg-zinc-900 border border-zinc-800 hover:text-rose-400 text-zinc-400 font-mono text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Reject Application Catalog
                        </button>
                      </div>
                    </div>
                  ))}

                  {studios.filter(s => !s.is_verified).length === 0 && (
                    <div className="py-8 text-center text-zinc-650">No pending document logs. Clean operations.</div>
                  )}
                </div>
              </div>

              {/* User management & Content boards */}
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4">
                <h4 className="text-white text-xs font-bold uppercase pb-2 border-b border-zinc-850">
                  👥 Marketplace registries & users list
                </h4>

                <div className="divide-y divide-zinc-850 max-h-[380px] overflow-y-auto pr-1">
                  {adminUsers.filter(u => u.id !== "usr_admin").map(u => (
                    <div key={u.id} className="py-2.5 flex justify-between items-center">
                      <div>
                        <span className="text-zinc-200 font-bold block">{u.name}</span>
                        <span className="text-[10px] text-zinc-500">{u.email} • {u.phone} ({u.role.toUpperCase()})</span>
                      </div>
                      
                      <button
                        onClick={async () => {
                          if (confirm(`Revoke and delete access credentials for user "${u.name}"?`)) {
                            const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
                            if (res.ok) {
                              syncPrivateDashboard();
                            }
                          }
                        }}
                        className="p-2 bg-zinc-950 text-rose-450 hover:bg-rose-950/40 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* ----------------- GLOBAL FOOTER ----------------- */}
      <footer className="bg-zinc-950 border-t border-zinc-900 py-6 px-4 md:px-8 mt-12 text-center text-zinc-500 font-mono text-[10px] tracking-wide relative">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
          <div>
            © 2026 LENSCRAFT INC. ALL INTEGRITY RIGHTS SECURED.
          </div>
          <div className="flex gap-4">
            <span>SECURED BY JWT GATEWAY</span>
            <span>•</span>
            <span>PROTECTED COMMISSION MODEL 10%</span>
            <span>•</span>
            <span>POWERED BY GEMINI AI</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
