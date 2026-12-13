// A short burst of colour when a lesson is completed (hidden for reduced motion).
const COLORS = ["var(--accent)", "var(--saffron)", "var(--jade)", "var(--lotus)", "var(--sky)"];

export function Confetti() {
  return (
    <div className="confetti" data-testid="confetti" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const dist = 120 + (i % 4) * 45;
        return (
          <i key={i} style={{ background: COLORS[i % COLORS.length], ["--dx" as string]: `${Math.round(Math.cos(angle) * dist)}px`, ["--dy" as string]: `${Math.round(Math.sin(angle) * dist)}px`, transform: `rotate(${i * 23}deg)` }} />
        );
      })}
    </div>
  );
}
