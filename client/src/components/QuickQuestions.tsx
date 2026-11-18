const questions = [
  "Is turbulence dangerous?",
  "What's that noise after takeoff?",
  "What happens if an engine fails?",
  "Why does the plane feel like it's dropping?",
  "Where should I sit if I'm nervous?",
  "I'm panicking right now",
];

export function QuickQuestions({ onSelect }: { onSelect: (question: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 px-1 pb-3" aria-label="Suggested questions">
      {questions.map((question) => (
        <button
          key={question}
          type="button"
          onClick={() => onSelect(question)}
          className="rounded-full border border-blue-200 bg-white px-3 py-2 text-left text-sm font-medium text-navy hover:border-blue-400 hover:bg-sky focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          {question}
        </button>
      ))}
    </div>
  );
}
