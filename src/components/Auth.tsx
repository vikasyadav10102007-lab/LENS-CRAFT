import { useState, FormEvent } from "react";
import { Phone, MapPin, User as UserIcon, ArrowRight, Sparkles, Building, Film, CheckCircle, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

interface AuthProps {
  onSuccess: (userData: any, token: string) => void;
  onClose?: () => void;
}

export default function Auth({ onSuccess, onClose }: AuthProps) {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [role, setRole] = useState<"customer" | "studio_owner">("customer");

  // Studio Registration sub-fields (Only when role === 'studio_owner')
  const [studioName, setStudioName] = useState("");
  const [studioCategory, setStudioCategory] = useState("Photography");
  const [studioDesc, setStudioDesc] = useState("");
  const [studioAddress, setStudioAddress] = useState("");
  const [studioExp, setStudioExp] = useState("3");

  // OTP flow states
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!phone) {
      setError("Please key in a valid mobile number");
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          phone, 
          isSignup: activeTab === "signup" 
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to transmit OTP code.");
      }
      setGeneratedOtp(data.otp);
      setOtpSent(true);
      setSuccessMsg(`SMS Code Dispatched! Enter [ ${data.otp} ] inside the code field below.`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpAndAuthenticate = async (e: FormEvent) => {
    e.preventDefault();
    if (!otpCode) {
      setError("Please enter the 4-digit SMS OTP code");
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (activeTab === "login") {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, otp: otpCode })
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Verification failed");
        }
        setSuccessMsg("Verification success! Redirecting dynamically...");
        setTimeout(() => onSuccess(data.user, data.token), 800);
      } else {
        if (!name || !location) {
          throw new Error("Full Name and Base Location are required");
        }
        if (role === "studio_owner" && (!studioName || !studioDesc || !studioAddress)) {
          throw new Error("Please complete the Professional Studio details below");
        }

        const payload = {
          name,
          phone,
          otp: otpCode,
          role,
          location,
          studioName: role === "studio_owner" ? studioName : undefined,
          studioCategory: role === "studio_owner" ? studioCategory : undefined,
          studioDescription: role === "studio_owner" ? studioDesc : undefined,
          studioAddress: role === "studio_owner" ? studioAddress : undefined,
          studioExperience: role === "studio_owner" ? studioExp : undefined
        };

        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Signup failed");
        }
        setSuccessMsg("Guild registration initialized! Redirecting...");
        setTimeout(() => onSuccess(data.user, data.token), 800);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetOrChangePhone = () => {
    setOtpSent(false);
    setOtpCode("");
    setGeneratedOtp("");
    setError(null);
    setSuccessMsg(null);
  };

  return (
    <div className="flex justify-center items-center py-6 px-4 w-full min-h-[500px] font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl bg-brand-surface border border-brand-border rounded-3xl shadow-lg overflow-hidden text-brand-ink"
      >
        {/* Banner Section */}
        <div className="relative p-8 bg-brand-cream border-b border-brand-border text-center">
          <div className="absolute right-4 top-4 bg-brand-gold-soft text-brand-gold-text border border-brand-accent/20 px-3 py-1 rounded-full text-[10px] font-mono tracking-wide uppercase font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            OTP Portal Active
          </div>
          <h2 className="text-3xl font-normal tracking-wide text-brand-ink flex items-center justify-center gap-2 font-serif">
            {activeTab === "login" && "Login via Mobile OTP"}
            {activeTab === "signup" && "Register via Mobile OTP"}
          </h2>
          <p className="mt-2 text-brand-muted text-xs leading-relaxed max-w-md mx-auto">
            LensCraft secures logins and creative registry using OTP verification. No complex passkeys needed.
          </p>
        </div>

        {/* Dynamic Alerts */}
        <div className="px-8 pt-6">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs text-center font-serif flex items-center justify-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}
          {successMsg && (
            <div className="p-3.5 bg-green-50 border border-green-200 text-emerald-700 rounded-xl text-xs text-center font-bold flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        <div className="p-8">
          {/* TAB CONTROLS (Only if OTP not sent yet) */}
          {!otpSent && (
            <div className="flex border-b border-brand-border mb-6">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("login");
                  setError(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 pb-3 text-xs font-mono uppercase tracking-wider font-bold transition-all border-b-2 ${
                  activeTab === "login"
                    ? "border-brand-terracotta text-brand-terracotta"
                    : "border-transparent text-brand-muted hover:text-brand-ink"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("signup");
                  setError(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 pb-3 text-xs font-mono uppercase tracking-wider font-bold transition-all border-b-2 ${
                  activeTab === "signup"
                    ? "border-brand-terracotta text-brand-terracotta"
                    : "border-transparent text-brand-muted hover:text-brand-ink"
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* STEP 1: REQUEST SMS OTP */}
          {!otpSent ? (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              {activeTab === "signup" && (
                <>
                  {/* Role Type Selection */}
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setRole("customer")}
                      className={`py-3 px-4 rounded-xl border text-xs font-mono uppercase tracking-wider flex flex-col items-center gap-2 transition-all cursor-pointer ${
                        role === "customer"
                          ? "bg-brand-gold-soft border-brand-accent text-brand-gold-text font-bold"
                          : "bg-brand-cream/30 border-brand-border text-brand-muted hover:text-brand-ink"
                      }`}
                    >
                      <UserIcon className="w-5 h-5 text-brand-accent" />
                      Client / Buyer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("studio_owner")}
                      className={`py-3 px-4 rounded-xl border text-xs font-mono uppercase tracking-wider flex flex-col items-center gap-2 transition-all cursor-pointer ${
                        role === "studio_owner"
                          ? "bg-brand-gold-soft border-brand-accent text-brand-gold-text font-bold"
                          : "bg-brand-cream/30 border-brand-border text-brand-muted hover:text-brand-ink"
                      }`}
                    >
                      <Building className="w-5 h-5 text-brand-accent" />
                      Studio / Creator
                    </button>
                  </div>

                  {/* Core identity fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-brand-muted text-[11px] font-mono uppercase font-semibold">Full Name</label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
                        <input
                          type="text"
                          placeholder="e.g. Anand Kumar"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="w-full pl-9 pr-3 py-2.5 bg-brand-cream/40 border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none focus:border-brand-accent"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-brand-muted text-[11px] font-mono uppercase font-semibold">Base City Location</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
                        <input
                          type="text"
                          placeholder="e.g. Mumbai, MH"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          required
                          className="w-full pl-9 pr-3 py-2.5 bg-brand-cream/40 border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none focus:border-brand-accent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Creator Specific Form Sub-fields */}
                  {role === "studio_owner" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-4 pt-4 border-t border-dashed border-brand-border"
                    >
                      <div className="bg-brand-cream rounded-2xl p-4 border border-brand-border">
                        <p className="text-brand-accent font-serif text-[15px] mb-3 flex items-center gap-1.5 font-semibold">
                          <Film className="w-4 h-4 text-brand-accent" /> Studio Profile Setup
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-brand-muted text-[10px] font-mono uppercase">Studio Commercial Name</label>
                            <input
                              type="text"
                              placeholder="e.g. Vedic Frames"
                              value={studioName}
                              onChange={(e) => setStudioName(e.target.value)}
                              required={role === "studio_owner"}
                              className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none focus:border-brand-accent"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-brand-muted text-[10px] font-mono uppercase">Primary Service Category</label>
                            <select
                              value={studioCategory}
                              onChange={(e) => setStudioCategory(e.target.value)}
                              className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none focus:border-brand-accent"
                            >
                              <option value="Photography">Photography</option>
                              <option value="Videography">Videography</option>
                              <option value="Wedding">Wedding Shoot (Full Setup)</option>
                              <option value="Birthday Events">Birthday Events</option>
                              <option value="Corporate Events">Corporate Events</option>
                              <option value="Drone Services">Drone Services & Mapping</option>
                              <option value="Invitation Designs">Invitation Cards & Designs</option>
                              <option value="Video Editing">Creative Video Editing</option>
                              <option value="All of the above">All of the above</option>
                            </select>
                          </div>

                          <div className="space-y-1 sm:col-span-2">
                            <label className="text-brand-muted text-[10px] font-mono uppercase">Business Office Address</label>
                            <input
                              type="text"
                              placeholder="e.g. Unit 12, Link Road, Juhu"
                              value={studioAddress}
                              onChange={(e) => setStudioAddress(e.target.value)}
                              required={role === "studio_owner"}
                              className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-brand-muted text-[10px] font-mono uppercase">Years of Professional Experience</label>
                            <input
                              type="number"
                              min="1"
                              max="40"
                              value={studioExp}
                              onChange={(e) => setStudioExp(e.target.value)}
                              required={role === "studio_owner"}
                              className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-brand-muted text-[10px] font-mono uppercase">Verification Status</label>
                            <div className="p-2 border border-brand-border rounded-xl text-center text-brand-muted text-[10px] bg-brand-surface">
                              ✔️ Self-Attested Digital License
                            </div>
                          </div>

                          <div className="space-y-1 sm:col-span-2">
                            <label className="text-brand-muted text-[10px] font-mono uppercase">Studio Bio Narratives</label>
                            <textarea
                              rows={2}
                              placeholder="Brief describe your equipment, portfolio vibe, and pricing tiers."
                              value={studioDesc}
                              onChange={(e) => setStudioDesc(e.target.value)}
                              required={role === "studio_owner"}
                              className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </>
              )}

              {/* Mobile phone number */}
              <div className="space-y-1">
                <label className="text-brand-muted text-xs font-mono uppercase tracking-wider font-semibold">Mobile Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
                  <input
                    type="tel"
                    placeholder="e.g. +91 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-brand-cream/40 border border-brand-border rounded-xl text-sm text-brand-ink focus:outline-none focus:border-brand-accent transition-colors font-mono"
                  />
                </div>
                {activeTab === "login" && (
                  <p className="text-[10px] text-brand-muted mt-1 italic">
                    💡 Tip: Seeded profiles like Amit Sharma use phone: <strong className="text-brand-accent font-semibold">+91 9876543210</strong> (or use any mobile to login with passcode 9999)
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-ink hover:opacity-95 text-brand-surface font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer font-mono text-xs uppercase tracking-wider"
              >
                {loading ? "Transmitting digital key..." : `Send OTP Passcode`}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* STEP 2: VERIFY OTP AND AUTHENTICATE */
            <form onSubmit={handleVerifyOtpAndAuthenticate} className="space-y-5">
              <div className="space-y-1 text-center">
                <label className="text-brand-muted text-xs font-mono uppercase tracking-wider block mb-2">Enter Verification Code</label>
                
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Insert 4-digit code"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  required
                  autoFocus
                  className="w-full max-w-[240px] mx-auto px-4 py-3 bg-brand-cream/40 border border-brand-border rounded-xl text-center text-3xl font-bold text-brand-terracotta tracking-widest focus:outline-none focus:border-brand-accent font-mono block"
                />

                <p className="text-[11px] text-brand-muted mt-2">
                  An OTP has been dispatched to <strong className="text-brand-ink">{phone}</strong>.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-terracotta hover:bg-brand-terracotta/90 text-brand-surface font-semibold py-3.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer font-mono text-xs uppercase tracking-wider"
              >
                {loading ? "Authenticating security key..." : "Verify Code & Authorize Hub"}
                <CheckCircle className="w-4 h-4" />
              </button>

              <div className="pt-2 text-center flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleRequestOtp}
                  className="text-brand-accent hover:underline text-xs"
                >
                  Resend SMS Code
                </button>
                <button
                  type="button"
                  onClick={handleResetOrChangePhone}
                  className="text-brand-muted hover:text-brand-ink text-xs hover:underline"
                >
                  Change Mobile Number
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
