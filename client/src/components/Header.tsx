export function Header({
  flightType,
  onChangeFlightType,
  onNewConversation,
}: {
  flightType: string | null;
  onChangeFlightType: () => void;
  onNewConversation: () => void;
}) {
  return (
    <header className="border-b border-slate-200 bg-white/95 px-4 py-3">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <svg aria-hidden="true" viewBox="0 0 48 48" className="h-10 w-10 shrink-0">
            <circle cx="24" cy="24" r="22" fill="#e1edf7" />
            <path d="M24 9v30M10 24h28" stroke="#17324d" strokeWidth="2" strokeLinecap="round" />
            <path d="m24 8 4 15 12 5-12 3-4 9-4-9-12-3 12-5z" fill="#17324d" />
          </svg>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-navy sm:text-xl">Ask the Captain</h1>
            <p className="truncate text-xs text-slate-600 sm:text-sm">
              Captain Sam is an AI. For your flight's status, check your airline.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onChangeFlightType}
            className="max-w-36 rounded-full border border-slate-300 px-3 py-2 text-sm font-semibold text-navy hover:bg-sky focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            title="Change flight type"
          >
            <span className="block truncate">{flightType || "Choose flight type"}</span>
          </button>
          <button
            type="button"
            onClick={onNewConversation}
            className="shrink-0 rounded-full border border-slate-300 px-3 py-2 text-sm font-semibold text-navy hover:bg-sky focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            New conversation
          </button>
        </div>
      </div>
    </header>
  );
}
