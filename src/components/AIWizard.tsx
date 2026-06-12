import { useState, FormEvent } from "react";
import { Sparkles, MapPin, DollarSign, Calculator, HelpCircle, Film, Camera, Users, Zap, CheckCircle2, Star, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

interface AIWizardProps {
  userLocation?: string;
  onSelectStudio: (studioId: string) => void;
}

export default function AIWizard({ userLocation, onSelectStudio }: AIWizardProps) {
  const [activeMode, setActiveMode] = useState<"recommend" | "package">("recommend");
  const [loading, setLoading] = useState(false);

  // States for RECOMMEND AI
  const [recCategory, setRecCategory] = useState("Wedding");
  const [recBudget, setRecBudget] = useState("100000");
  const [recQuery, setRecQuery] = useState("Wedding photographer under ₹50,000 near me");
  const [recommendations, setRecommendations] = useState<any[]>([]);

  // States for PACKAGE GENERATOR AI
  const [pkgEvent, setPkgEvent] = useState("Wedding");
  const [pkgBudget, setPkgBudget] = useState("150000");
  const [pkgGuests, setPkgGuests] = useState("200");
  const [pkgWishes, setPkgWishes] = useState("We need drone coverage and a premium leather photobook.");
  const [generatedPackage, setGeneratedPackage] = useState<any | null>(null);

  const handleRecommendStudios = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setRecommendations([]);

    try {
      const response = await fetch("/api/ai/recommend-studios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_location: userLocation || "Mumbai, Maharashtra",
          category: recCategory,
          budget: recBudget,
          natural_query: recQuery
        })
      });
      const data = await response.json();
      if (data.recommendations) {
        setRecommendations(data.recommendations);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePackage = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setGeneratedPackage(null);

    try {
      const response = await fetch("/api/ai/generate-package", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_type: pkgEvent,
          budget: pkgBudget,
          guest_count: pkgGuests,
          extra_wishes: pkgWishes
        })
      });
      const data = await response.json();
      setGeneratedPackage(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };  return (
    <div className="bg-brand-ink border border-brand-accent/10 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden font-sans text-zinc-300">
      {/* Decorative Warm Accent Blur */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-brand-accent/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-brand-accent/5 rounded-full blur-3xl pointer-events-none" />

      {/* Mode Switches */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4 mb-6 gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-brand-accent animate-pulse" />
          <h3 className="font-serif font-normal text-xl text-brand-surface tracking-wide">Gemini Intelligent Suite</h3>
        </div>
        <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 self-start sm:self-auto">
          <button
            onClick={() => {
              setActiveMode("recommend");
              setRecommendations([]);
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
              activeMode === "recommend"
                ? "bg-brand-accent/20 text-brand-accent font-semibold"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Match Studios
          </button>
          <button
            onClick={() => {
              setActiveMode("package");
              setGeneratedPackage(null);
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
              activeMode === "package"
                ? "bg-brand-accent/20 text-brand-accent font-semibold"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Budget Planner
          </button>
        </div>
      </div>

      {/* MODE 1: RECOMMENDATIONS */}
      {activeMode === "recommend" && (
        <div className="space-y-6 relative z-10">
          <div className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-serif italic">
            "Describe your desires in human-speak. Gemini will crawl verified portfolios, pricing models, and ratings to match you with top-suited creators."
          </div>

          <form onSubmit={handleRecommendStudios} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-zinc-400 text-[10px] font-mono uppercase tracking-wider">Event Category</label>
                <select
                  value={recCategory}
                  onChange={(e) => setRecCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-black/35 border border-white/10 rounded-xl text-xs text-brand-surface focus:outline-none focus:border-brand-accent/50"
                >
                  <option value="Wedding">Wedding Shoot</option>
                  <option value="Videography">Videography</option>
                  <option value="Birthday Events">Birthday Celebration</option>
                  <option value="Corporate Events">Corporate Event</option>
                  <option value="Drone Services">Drone Services</option>
                  <option value="Invitation Designs">Invitations</option>
                  <option value="Video Editing">Creative Editing</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 text-[10px] font-mono uppercase tracking-wider">Maximum Budget (₹)</label>
                <input
                  type="number"
                  value={recBudget}
                  onChange={(e) => setRecBudget(e.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full px-3 py-2 bg-black/35 border border-white/10 rounded-xl text-xs text-brand-surface focus:outline-none focus:border-brand-accent/50"
                />
              </div>

              <div className="space-y-1 md:col-span-1">
                <label className="text-zinc-400 text-[10px] font-mono uppercase tracking-wider">Location context</label>
                <div className="px-3 py-2 bg-black/25 border border-white/15 rounded-xl text-xs text-zinc-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-accent" />
                  {userLocation || "Mumbai, Maharashtra"}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-zinc-400 text-[10px] font-mono uppercase tracking-wider">Natural Language Search</label>
              <textarea
                rows={2}
                value={recQuery}
                onChange={(e) => setRecQuery(e.target.value)}
                placeholder="Type what you need, e.g., 'Wedding photographer under ₹50,000 near me with cinematic focus'"
                className="w-full px-3.5 py-2.5 bg-black/35 border border-white/10 rounded-xl text-xs text-brand-surface focus:outline-none focus:border-brand-accent/50 leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-accent hover:bg-brand-accent/90 text-brand-ink text-xs font-mono uppercase tracking-[0.12em] font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
            >
              {loading ? (
                <>
                  <Zap className="w-4 h-4 animate-bounce text-brand-ink" />
                  Gemini matches live listings...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze and Suggest Best Matches
                </>
              )}
            </button>
          </form>

          {/* Core Matching Outputs */}
          {recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 pt-4 border-t border-white/10 animate-fade-in"
            >
              <p className="text-brand-accent text-[11px] font-mono uppercase tracking-wide flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Perfect matches curated by algorithm:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recommendations.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-black/30 p-4 rounded-2xl border border-white/5 hover:border-brand-accent/30 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="bg-brand-accent/15 text-brand-accent border border-brand-accent/20 px-2 py-0.5 rounded-full text-[9px] font-mono">
                          {idx === 0 ? "🏆 HIGH MATCH" : "⭐️ ALTERNATED PICK"}
                        </span>
                        <div className="flex items-center text-brand-accent text-xs font-semibold">
                          <Star className="w-3.5 h-3.5 fill-brand-accent mr-0.5" />
                          {item.studio?.rating || "4.9"}
                        </div>
                      </div>

                      <h4 className="text-brand-surface text-sm font-semibold font-serif mb-1">{item.studio?.studio_name}</h4>
                      <p className="text-[10px] text-zinc-400 font-mono mb-2">
                        📍 {item.studio?.address} • Exp: {item.studio?.experience_years} Years
                      </p>
                      <p className="text-zinc-300 text-xs leading-relaxed italic mb-4 font-serif">
                        &ldquo;{item.rationale}&rdquo;
                      </p>
                    </div>

                    <div className="border-t border-white/5 pt-3 flex items-center justify-between mt-auto">
                      <div className="text-[10px] text-zinc-400 font-mono">
                        Packages start: <span className="text-brand-accent font-bold">₹{(item.studio?.minPrice || 15000).toLocaleString()}</span>
                      </div>
                      <button
                        onClick={() => onSelectStudio(item.studio?.id)}
                        className="bg-brand-accent/10 border border-brand-accent/20 hover:bg-brand-accent hover:text-brand-ink text-[10px] font-mono text-brand-accent px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                      >
                        Enter Studio <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* MODE 2: BUDGET PACKAGE GENERATOR */}
      {activeMode === "package" && (
        <div className="space-y-6 relative z-10">
          <div className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-serif italic">
            "Struggling to figure out how to allocate budget? Insert your specifications, and Gemini custom planner creates a professional itemized pricing model."
          </div>

          <form onSubmit={handleGeneratePackage} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-zinc-400 text-[10px] font-mono uppercase tracking-wider">Event Type</label>
                <select
                  value={pkgEvent}
                  onChange={(e) => setPkgEvent(e.target.value)}
                  className="w-full px-3 py-2 bg-black/35 border border-white/10 rounded-xl text-xs text-brand-surface focus:outline-none focus:border-brand-accent/50"
                >
                  <option value="Wedding">Wedding Event</option>
                  <option value="Birthday Events">Birthday Event</option>
                  <option value="Corporate Events">Corporate Event</option>
                  <option value="Brand Ads">Brand Commercials</option>
                  <option value="Indie Film">Indie Short Film</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 text-[10px] font-mono uppercase tracking-wider">Total Package Budget (₹)</label>
                <input
                  type="number"
                  value={pkgBudget}
                  onChange={(e) => setPkgBudget(e.target.value)}
                  placeholder="e.g. 100000"
                  className="w-full px-3 py-2 bg-black/35 border border-white/10 rounded-xl text-xs text-brand-surface focus:outline-none focus:border-brand-accent/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 text-[10px] font-mono uppercase tracking-wider">Expected Guest Count</label>
                <input
                  type="number"
                  value={pkgGuests}
                  onChange={(e) => setPkgGuests(e.target.value)}
                  placeholder="e.g. 300"
                  className="w-full px-3 py-2 bg-black/35 border border-white/10 rounded-xl text-xs text-brand-surface focus:outline-none focus:border-brand-accent/50"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-zinc-400 text-[10px] font-mono uppercase tracking-wider">Special Crew Requests & Equipment Needs</label>
              <textarea
                rows={2}
                value={pkgWishes}
                onChange={(e) => setPkgWishes(e.target.value)}
                placeholder="e.g. We require aerial drone capture, physical print albums, and color grading services."
                className="w-full px-3.5 py-2.5 bg-black/35 border border-white/10 rounded-xl text-xs text-brand-surface focus:outline-none focus:border-brand-accent/50 leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-accent hover:bg-brand-accent/90 text-brand-ink text-xs font-mono uppercase tracking-[0.12em] font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
            >
              {loading ? (
                <>
                  <Calculator className="w-4 h-4 animate-spin text-brand-ink" />
                  Generating detailed itemization...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Synthesize Custom Photography Package
                </>
              )}
            </button>
          </form>

          {/* Generated Package Detail Sheet */}
          {generatedPackage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-black/40 border border-white/10 p-6 rounded-2xl space-y-4"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-white/5 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-brand-accent uppercase tracking-widest">GEMINI PROPOSAL SHEET</span>
                  <h4 className="text-brand-surface text-base font-semibold font-serif mt-1">{generatedPackage.package_title}</h4>
                </div>
                <div className="text-right">
                  <div className="text-[9px] text-zinc-500 font-mono">ESTIMATED VALUATION</div>
                  <div className="text-lg font-bold text-brand-accent">₹{(generatedPackage.recommended_price || 100000).toLocaleString()}</div>
                </div>
              </div>

              <div className="text-zinc-300 text-xs leading-relaxed bg-white/5 p-3.5 rounded-xl border border-white/5 font-serif italic">
                💡 <span className="font-semibold text-zinc-200 not-italic font-sans text-[11px] bg-brand-accent/20 text-brand-accent px-1.5 py-0.5 rounded mr-1">AI Advice:</span> {generatedPackage.explanation}
              </div>

              <div className="space-y-3 pt-2">
                <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">CREW ALLOCATION & FEES</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {generatedPackage.items_allocation?.map((item: any, idx: number) => (
                    <div key={idx} className="bg-black/20 p-3 rounded-xl border border-white/5 flex justify-between items-start">
                      <div className="space-y-1 pr-2">
                        <div className="text-brand-surface text-xs font-semibold flex items-center gap-1.5">
                          {item.item_title.toLowerCase().includes("drone") ? <Film className="w-3.5 h-3.5 text-brand-accent" /> : <Camera className="w-3.5 h-3.5 text-brand-accent" />}
                          {item.item_title}
                        </div>
                        <div className="text-[10px] text-zinc-400 line-clamp-2 leading-relaxed">{item.description}</div>
                      </div>
                      <div className="text-brand-accent text-xs font-mono font-bold shrink-0">
                        ₹{(item.cost || 0).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-zinc-500 text-[10px] font-mono text-center pt-2 italic">
                *Use these estimates on the booking schedule to request adjustments from your listing provider.
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
