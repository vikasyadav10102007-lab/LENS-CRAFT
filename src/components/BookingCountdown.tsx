import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface BookingCountdownProps {
  targetDate: string; // Format: YYYY-MM-DD or full ISO
}

export default function BookingCountdown({ targetDate }: BookingCountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    // Append time if only date is passed to ensure local midnight or standard start of day
    const parsedDateStr = targetDate.includes("T") ? targetDate : `${targetDate}T00:00:00`;
    const targetTime = new Date(parsedDateStr).getTime();

    const calculateTimeLeft = () => {
      const now = Date.now();
      const difference = targetTime - now;

      if (isNaN(targetTime) || difference <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true,
        });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
        isExpired: false,
      });
    };

    // Calculate immediately and then setup interval
    calculateTimeLeft();
    const intervalId = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(intervalId);
  }, [targetDate]);

  if (timeLeft.isExpired) {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-gold-soft text-brand-gold-text border border-brand-accent/20 rounded-full text-[10px] font-mono font-bold tracking-wide uppercase">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
        Event Date Arrived / Happening Now!
      </div>
    );
  }

  // Format with leading zeros for visual symmetry
  const formatNum = (num: number) => num.toString().padStart(2, "0");

  return (
    <div className="mt-2.5 p-3 bg-brand-cream border border-brand-border rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-inner">
      <div className="flex items-center gap-2 text-brand-muted">
        <Clock className="w-4 h-4 text-brand-accent animate-pulse shrink-0" />
        <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-brand-ink/80">Countdown to Event:</span>
      </div>

      <div className="flex items-center gap-1.5 text-center select-none">
        {/* Days */}
        <div className="flex items-baseline gap-0.5">
          <span className="px-1.5 py-1 bg-brand-terracotta text-brand-surface font-mono text-[13px] font-bold rounded-md block min-w-[24px]">
            {formatNum(timeLeft.days)}
          </span>
          <span className="text-[10px] font-serif italic text-brand-muted ml-0.5 mr-1">d</span>
        </div>

        {/* Separator */}
        <span className="text-brand-accent text-xs font-bold font-mono">:</span>

        {/* Hours */}
        <div className="flex items-baseline gap-0.5">
          <span className="px-1.5 py-1 bg-brand-ink text-brand-surface font-mono text-[13px] font-bold rounded-md block min-w-[24px]">
            {formatNum(timeLeft.hours)}
          </span>
          <span className="text-[10px] font-serif italic text-brand-muted ml-0.5 mr-1">h</span>
        </div>

        {/* Separator */}
        <span className="text-brand-accent text-xs font-bold font-mono">:</span>

        {/* Minutes */}
        <div className="flex items-baseline gap-0.5">
          <span className="px-1.5 py-1 bg-brand-ink text-brand-surface font-mono text-[13px] font-bold rounded-md block min-w-[24px]">
            {formatNum(timeLeft.minutes)}
          </span>
          <span className="text-[10px] font-serif italic text-brand-muted ml-0.5 mr-1">m</span>
        </div>

        {/* Separator */}
        <span className="text-brand-accent text-xs font-bold font-mono">:</span>

        {/* Seconds */}
        <div className="flex items-baseline gap-0.5">
          <span className="px-1.5 py-1 bg-brand-terracotta-soft text-brand-terracotta border border-brand-terracotta/20 font-mono text-[13px] font-bold rounded-md block min-w-[24px]">
            {formatNum(timeLeft.seconds)}
          </span>
          <span className="text-[10px] font-serif italic text-brand-muted ml-0.5">s</span>
        </div>
      </div>
    </div>
  );
}
