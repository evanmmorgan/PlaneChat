import { useEffect, useState } from "react";

const flightTypeOptions = [
  "Airline flight",
  "Small plane",
  "Helicopter",
  "Other",
];

export function FlightTypeSelection({
  open,
  selected,
  onSelect,
  onClose,
}: {
  open: boolean;
  selected: string | null;
  onSelect: (flightType: string) => void;
  onClose: () => void;
}) {
  const [otherText, setOtherText] = useState(
    selected?.startsWith("Other: ") ? selected.slice(7) : "",
  );
  const [otherActive, setOtherActive] = useState(
    selected === "Other" || Boolean(selected?.startsWith("Other: ")),
  );

  useEffect(() => {
    if (selected?.startsWith("Other: ")) {
      setOtherText(selected.slice(7));
      setOtherActive(true);
    }
  }, [selected]);

  if (!open) return null;

  const canContinue =
    Boolean(selected) &&
    (!otherActive || Boolean(otherText.trim()));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="flight-type-selection-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6">
        <h2 id="flight-type-selection-title" className="text-xl font-bold text-navy">
          What kind of flight are you on?
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Give Captain Sam information about your flight so he can assist you better.
        </p>
        <div className="mt-4 grid gap-2" role="radiogroup" aria-label="Flight type">
          {flightTypeOptions.map((flightType) => {
            const isSelected = selected === flightType;
            const isActive = flightType === "Other" ? otherActive : isSelected;
            return (
              <div key={flightType}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => {
                    if (flightType === "Other") {
                      setOtherActive(true);
                      return;
                    }
                    setOtherActive(false);
                    onSelect(flightType);
                  }}
                  className={`w-full rounded-xl border px-4 py-3 text-left font-semibold transition ${
                    isActive
                      ? "border-blue-600 bg-sky text-navy ring-2 ring-blue-200"
                      : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-sky"
                  }`}
                >
                  {flightType}
                </button>
                {flightType === "Other" && otherActive && (
                  <input
                    type="text"
                    value={otherText}
                    onChange={(event) => {
                      const text = event.target.value;
                      setOtherText(text);
                      if (text.trim()) onSelect(`Other: ${text.trim()}`);
                    }}
                    maxLength={80}
                    autoFocus
                    aria-label="Describe your flight"
                    placeholder="Describe it (for example, seaplane)"
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                  />
                )}
              </div>
            );
          })}
        </div>
        {canContinue && (
          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full rounded-full bg-navy px-4 py-3 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Continue
          </button>
        )}
      </div>
    </div>
  );
}
