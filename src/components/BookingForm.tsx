import { useState, FormEvent } from "react";
import { ServicePackage, Studio } from "../types";
import { Calendar, MapPin, DollarSign, HelpCircle, User, Sparkles, CheckCircle, ShieldAlert, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

interface BookingFormProps {
  studio: Studio;
  packages: ServicePackage[];
  currentUser: any;
  onSuccess: (booking: any) => void;
  onCancel: () => void;
}

export default function BookingForm({ studio, packages, currentUser, onSuccess, onCancel }: BookingFormProps) {
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(packages[0] || null);
  const [bookingDate, setBookingDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [requirements, setRequirements] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPackage || !bookingDate || !eventLocation) {
      setError("Please complete all required scheduling fields.");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: currentUser.id,
          customer_name: currentUser.name,
          studio_id: studio.id,
          studio_name: studio.studio_name,
          service_id: selectedPackage.id,
          package_name: selectedPackage.package_name,
          price: selectedPackage.price,
          booking_date: bookingDate,
          location: eventLocation,
          additional_requirements: requirements
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to register request");
      }

      onSuccess(data.booking);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-brand-surface border border-brand-border rounded-3xl overflow-hidden shadow-lg p-6 sm:p-8 space-y-6 max-w-xl mx-auto text-brand-ink font-sans"
    >
      <div className="border-b border-brand-border pb-4 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-mono text-brand-accent uppercase tracking-widest font-semibold">SECURE SCHEDULING PORTAL</span>
          <h3 className="font-serif font-normal text-2xl text-brand-ink mt-1">Book {studio.studio_name}</h3>
        </div>
        <div className="text-right">
          <span className="bg-brand-gold-soft text-brand-gold-text border border-brand-accent/20 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide">
            10% commission Settle
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-serif italic text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Package Select */}
        <div className="space-y-1.5">
          <label className="text-brand-muted text-xs font-mono uppercase tracking-wider font-semibold">Select Desired Package</label>
          <div className="grid grid-cols-1 gap-2.5">
            {packages.map((pkg) => {
              const isSelected = selectedPackage?.id === pkg.id;
              return (
                <button
                  type="button"
                  key={pkg.id}
                  onClick={() => setSelectedPackage(pkg)}
                  className={`p-4 rounded-2xl border text-left block transition-all focus:outline-none ${
                    isSelected
                      ? "bg-brand-gold-soft/40 border-brand-accent shadow-sm"
                      : "bg-brand-cream/20 border-brand-border hover:border-brand-accent"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-serif font-bold text-base text-brand-ink">{pkg.package_name}</span>
                    <span className="text-sm font-bold text-brand-accent font-mono">₹{pkg.price.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-brand-muted leading-relaxed line-clamp-2">{pkg.description}</p>
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    <span className="bg-brand-cream text-brand-gold-text border border-brand-accent/10 px-1.5 py-0.5 rounded text-[9px] font-mono uppercase">
                      ⏱ {pkg.duration}
                    </span>
                    {pkg.included_services?.slice(0, 2).map((inc, i) => (
                      <span key={i} className="bg-brand-cream text-brand-muted border border-brand-border px-1.5 py-0.5 rounded text-[9px] font-mono">
                        ✓ {inc}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-brand-muted text-[10px] font-mono uppercase tracking-wider font-semibold">Shoot Event Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
              <input
                type="date"
                required
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-brand-cream/40 border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none focus:border-brand-accent font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-brand-muted text-[10px] font-mono uppercase tracking-wider font-semibold">Event Venue Address</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
              <input
                type="text"
                required
                placeholder="e.g. Bandra Hall, Mumbai"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-brand-cream/40 border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none focus:border-brand-accent"
              />
            </div>
          </div>
        </div>

        {/* Specific Wishes */}
        <div className="space-y-1">
          <label className="text-brand-muted text-[10px] font-mono uppercase tracking-wider font-semibold">Additional Event Requirements</label>
          <textarea
            rows={3}
            placeholder="e.g., We require FPV cameras on stage, deliverables to include fully-graded RAW reels, etc."
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            className="w-full px-3 py-2 bg-brand-cream/40 border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none focus:border-brand-accent leading-relaxed"
          />
        </div>

        {/* Details and commission breakdowns */}
        {selectedPackage && (
          <div className="bg-brand-cream p-4 border border-brand-border rounded-xl space-y-1.5 font-mono text-[10px]">
            <div className="flex justify-between text-brand-muted">
              <span>Platform Standard Pricing:</span>
              <span className="text-brand-ink">₹{selectedPackage.price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-brand-muted">
              <span>Marketplace Commission Tier (10%):</span>
              <span className="text-brand-accent font-semibold">₹{(selectedPackage.price * 0.1).toLocaleString()} (Included)</span>
            </div>
            <div className="border-t border-brand-border pt-1.5 flex justify-between text-brand-ink font-bold">
              <span>Payable to Studio upon Approval:</span>
              <span className="text-brand-accent text-xs">₹{(selectedPackage.price).toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Submissions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-brand-cream border border-brand-border text-brand-muted py-3 rounded-xl text-xs font-mono font-bold hover:text-brand-ink hover:border-brand-accent transition-all cursor-pointer uppercase tracking-wider"
          >
            Cancel Request
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-brand-ink hover:opacity-95 text-brand-surface py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            {loading ? "Transmitting..." : "Send Request Package"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </motion.div>
  );
}
