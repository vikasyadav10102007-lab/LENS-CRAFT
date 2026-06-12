import { useEffect } from "react";
import { Camera, Film, Sparkles } from "lucide-react";
import { motion } from "motion/react";

const logoUrl = "/src/assets/images/lenscraft_logo_1781265291911.jpg";

interface SplashProps {
  onComplete: () => void;
}

export default function Splash({ onComplete }: SplashProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2800);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-brand-cream text-brand-ink overflow-hidden font-sans">
      {/* Warm organic ambient light */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-accent/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-accent/8 rounded-full blur-[120px] pointer-events-none" />

      {/* Elegant circular organic framing */}
      <div className="absolute inset-0 opacity-20 pointer-events-none flex items-center justify-center">
        <div className="w-[600px] h-[600px] border border-brand-accent/20 rounded-full flex items-center justify-center animate-pulse">
          <div className="w-[450px] h-[450px] border border-brand-accent/15 rounded-full flex items-center justify-center">
            <div className="w-[300px] h-[300px] border border-brand-accent/10 rounded-full" />
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center text-center px-6"
      >
        <div className="relative flex items-center justify-center w-28 h-28 mb-6">
          <motion.div
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 15, ease: "linear", repeat: Infinity }}
            className="absolute -inset-1.5 border border-dashed border-brand-accent rounded-full opacity-60"
          />
          <div className="w-24 h-24 bg-brand-ink border-2 border-brand-border rounded-full overflow-hidden flex items-center justify-center shadow-lg">
            <img 
              src={logoUrl} 
              alt="LensCraft Camera Logo" 
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover" 
            />
          </div>
        </div>

        <motion.h1
          initial={{ letterSpacing: "2px", opacity: 0 }}
          animate={{ letterSpacing: "4px", opacity: 1 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="text-4xl font-semibold tracking-wider text-brand-ink font-serif"
        >
          LensCraft
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="mt-3 text-brand-accent text-xs font-mono tracking-widest flex items-center gap-2 uppercase font-medium"
        >
          <span>Est. 2026</span>
          <span className="w-1.5 h-1.5 rounded-full bg-brand-accent opacity-65" />
          <span>Premium Creator Marketplace</span>
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        className="absolute bottom-10 text-brand-muted font-serif text-[13px] tracking-wide italic"
      >
        Crafting Visual Stories • Handpicked Professional Guild
      </motion.div>
    </div>
  );
}
