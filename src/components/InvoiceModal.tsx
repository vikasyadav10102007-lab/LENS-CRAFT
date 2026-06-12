import { Booking } from "../types";
import { DollarSign, Printer, Download, Sparkles, CheckCircle, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

interface InvoiceModalProps {
  booking: Booking;
  onClose: () => void;
}

export default function InvoiceModal({ booking, onClose }: InvoiceModalProps) {
  const tax = booking.price * 0.18; // Standard 18% GST/tax on services
  const grandTotal = booking.price + tax;

  const handlePrintSimulation = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-ink/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-xl bg-brand-surface text-brand-ink rounded-3xl overflow-hidden shadow-lg border border-brand-border"
      >
        {/* Invoice Header */}
        <div className="p-6 bg-brand-cream text-brand-ink flex justify-between items-center border-b border-brand-border">
          <div className="space-y-1">
            <h3 className="text-xs font-mono uppercase tracking-widest text-brand-accent font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> LENSCRAFT INVOICE
            </h3>
            <p className="text-brand-muted font-mono text-[9px]">ID: INV-2026-{booking.id.substring(4, 9).toUpperCase()}</p>
          </div>
          <div className="text-right">
            <span className="p-1 px-3 bg-brand-gold-soft text-brand-gold-text border border-brand-accent/20 rounded-full text-[10px] font-mono uppercase tracking-wide font-semibold">
              ✓ Paid
            </span>
          </div>
        </div>

        {/* Invoice Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Companies Involved */}
          <div className="grid grid-cols-2 gap-4 text-xs font-mono border-b border-brand-border pb-4">
            <div>
              <div className="text-brand-muted uppercase text-[9px] tracking-wider mb-1">PRODUCED BY STUDIO</div>
              <div className="font-bold text-brand-ink">{booking.studio_name}</div>
              <div className="text-brand-muted text-[10px] mt-0.5 font-sans">Verified Guild Creator</div>
            </div>
            <div>
              <div className="text-brand-muted uppercase text-[9px] tracking-wider mb-1">BILLED TO CLIENT</div>
              <div className="font-bold text-brand-ink">{booking.customer_name}</div>
              <div className="text-brand-muted text-[10px] mt-0.5 font-sans">Verified Platform Buyer</div>
            </div>
          </div>

          {/* Reference Particulars */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div>
              <div className="text-brand-muted text-[9px] mb-0.5 uppercase">Transaction Gateway</div>
              <div className="text-brand-ink font-sans">Secure Razorpay / Stripe</div>
            </div>
            <div>
              <div className="text-brand-muted text-[9px] mb-0.5 uppercase">Reference TXID</div>
              <div className="text-brand-ink font-sans font-semibold">{booking.transaction_id || "tx_908321049"}</div>
            </div>
            <div>
              <div className="text-brand-muted text-[9px] mb-0.5 uppercase">Settle Date</div>
              <div className="text-brand-ink font-sans">{new Date(booking.created_at).toLocaleDateString()}</div>
            </div>
          </div>

          {/* Core Table List */}
          <div className="border border-brand-border rounded-2xl overflow-hidden font-mono">
            <div className="bg-brand-cream p-3 text-[10px] text-brand-muted grid grid-cols-3 font-semibold uppercase tracking-wider border-b border-brand-border">
              <span className="col-span-2">Particular Service Name</span>
              <span className="text-right">Price</span>
            </div>
            <div className="p-3 text-xs grid grid-cols-3 border-b border-brand-border bg-brand-surface">
              <span className="col-span-2 text-brand-ink font-bold font-serif text-sm">{booking.package_name}</span>
              <span className="text-right font-semibold text-brand-accent">₹{booking.price.toLocaleString()}</span>
            </div>
            <div className="p-3 text-xs grid grid-cols-3 border-b border-brand-border bg-brand-cream/25">
              <span className="col-span-2 text-brand-muted font-sans">Service Location</span>
              <span className="text-right text-brand-ink text-[11px] font-sans truncate">{booking.location}</span>
            </div>
            <div className="p-3 text-xs grid grid-cols-3 bg-brand-cream/25">
              <span className="col-span-2 text-brand-muted font-sans">Scheduled Date</span>
              <span className="text-right text-brand-ink font-serif font-bold text-sm">{booking.booking_date}</span>
            </div>
          </div>

          {/* Financial calculations */}
          <div className="space-y-2 border-b border-brand-border pb-4 font-mono text-xs">
            <div className="flex justify-between items-center text-brand-muted">
              <span>Base Subtotal Amount:</span>
              <span className="text-brand-ink font-medium">₹{booking.price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-brand-muted">
              <span>GST Provision (18% Govt Fee):</span>
              <span className="text-brand-ink font-medium">₹{tax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-brand-muted">
              <span>Platform Service Levy (10%):</span>
              <span className="text-brand-accent font-semibold">Included (₹{booking.commission.toLocaleString()})</span>
            </div>
          </div>

          <div className="flex justify-between items-center font-mono py-2">
            <div>
              <span className="text-[10px] text-brand-muted uppercase block font-semibold leading-tight">Grand Total Paid</span>
              <span className="text-[11px] text-brand-muted font-sans italic">All transactions fully settled</span>
            </div>
            <div className="text-3xl font-normal text-brand-ink font-serif">
              ₹{grandTotal.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-brand-cream border-t border-brand-border flex gap-2">
          <button
            onClick={handlePrintSimulation}
            className="flex-1 bg-brand-surface border border-brand-border text-brand-ink py-3 rounded-xl text-xs font-mono font-bold hover:bg-brand-cream/50 transition-colors cursor-pointer uppercase tracking-wider"
          >
            <Printer className="w-4 h-4" /> Print Document
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-brand-ink text-brand-surface py-3 rounded-xl text-xs font-mono font-bold hover:opacity-95 transition-all cursor-pointer uppercase tracking-wider"
          >
            Close Invoice
          </button>
        </div>
      </motion.div>
    </div>
  );
}
