import { useEffect, useMemo, useState } from "react";

type Props = { open: boolean; onClose: () => void };

export function BreathingExercise({ open, onClose }: Props) {
  const [elapsed, setElapsed] = useState(0);
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  useEffect(() => {
    if (!open) return;
    setElapsed(0);
    const timer = window.setInterval(() => {
      setElapsed((current) => {
        if (current >= 84) {
          window.clearInterval(timer);
          return 84;
        }
        return current + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const cycleElapsed = elapsed % 14;
  const phase = cycleElapsed < 4 ? "Inhale" : cycleElapsed < 8 ? "Hold" : "Exhale";
  const remaining = phase === "Inhale" ? 4 - cycleElapsed : phase === "Hold" ? 8 - cycleElapsed : 14 - cycleElapsed;
  const cycle = Math.min(6, Math.floor(elapsed / 14) + 1);

  return (
    <section className="border-t border-blue-100 bg-sky px-4 py-4" aria-label="Breathing exercise">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          {reducedMotion ? (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-blue-300 bg-white text-center text-sm font-bold text-navy">
              {elapsed >= 84 ? "Complete" : `${remaining}s`}
            </div>
          ) : (
            <div
              className={`flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-blue-300/70 text-sm font-bold text-navy shadow-inner ${
                elapsed >= 84 ? "" : "breathing-circle"
              }`}
              style={{ animationDuration: "14s" }}
              aria-hidden="true"
            />
          )}
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-600">Cycle {cycle} of 6</p>
            <p className="text-xl font-bold text-navy">{elapsed >= 84 ? "Complete" : phase}</p>
            <p className="text-sm text-slate-600">
              {elapsed >= 84 ? "Well done." : `for ${remaining} second${remaining === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          aria-label="Close breathing exercise"
        >
          Close
        </button>
      </div>
    </section>
  );
}
