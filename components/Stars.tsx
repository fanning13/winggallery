"use client";
const STAR = "M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z";

export function Stars({ value, onChange }: { value: number | null; onChange: (v: number) => void }) {
  const v = value ?? 0;
  return (
    <div className="stars" role="group" aria-label={`${v} / 5`}>
      {[1, 2, 3, 4, 5].map((k) => (
        <button key={k} className="star-btn" aria-label={`${k} / 5`} aria-pressed={k <= v} onClick={() => onChange(k === v ? 0 : k)}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d={STAR} fill={k <= v ? "var(--star)" : "var(--star-off)"} />
          </svg>
        </button>
      ))}
    </div>
  );
}
