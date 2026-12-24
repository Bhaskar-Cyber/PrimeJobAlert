import React from 'react';
import { ArrowRight, BellRing } from 'lucide-react';

export default function JobAlertCard({
  currentUser = null,
  onCreateAccount,
  onLoginClick,
  onOpenDashboard,
}) {
  const handlePrimaryClick = () => {
    if (currentUser && onOpenDashboard) {
      onOpenDashboard();
      return;
    }
    onCreateAccount?.({ qualification: 'any', location: 'all', jobInterests: [] });
  };

  return (
    <section
      id="job-alerts"
      aria-labelledby="job-alerts-heading"
      className="rounded-xl bg-gradient-to-r from-[#0b2a66] via-[#10387c] to-[#0c4a6e] text-white shadow-[0_8px_22px_-12px_rgba(11,42,102,0.55)] border border-[#1e40af]/40 overflow-hidden"
    >
      <div className="h-[3px] w-full bg-gradient-to-r from-[#38bdf8] via-[#2dd4bf] to-[#fbbf24]" />

      <div className="px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-5">
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-lg bg-white/12 border border-white/20 flex items-center justify-center shrink-0"
          >
            <BellRing className="w-4.5 h-4.5 text-[#7dd3fc]" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2
              id="job-alerts-heading"
              className="font-headline text-[16px] sm:text-[17.5px] leading-tight font-extrabold tracking-tight text-white"
            >
              Get Job Alerts
            </h2>
            <p className="font-body text-[12.5px] sm:text-[13px] leading-snug text-blue-100/90 mt-0.5">
              Sign up free to get an instant alert whenever a new job is posted.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 sm:justify-end">
          {!currentUser && onLoginClick && (
            <button
              type="button"
              onClick={onLoginClick}
              className="font-label text-xs font-semibold text-blue-100 hover:text-white hover:underline whitespace-nowrap cursor-pointer"
            >
              Login
            </button>
          )}
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="btn-shine h-9.5 px-4 sm:px-5 rounded-lg bg-white text-[#0b2a66] hover:bg-blue-50 font-label text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_2px_8px_rgba(15,23,42,0.18)] active:scale-[0.985] transition-all whitespace-nowrap cursor-pointer flex-1 sm:flex-none"
          >
            <span>{currentUser ? 'Manage Alerts' : 'Enable Free Alerts'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
