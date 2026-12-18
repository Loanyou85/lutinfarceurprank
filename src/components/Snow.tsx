/** Neige qui tombe doucement en arrière-plan (CSS pur, masquée si « réduire les animations »). */
function prng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const rand = prng(42);
const FLAKES = Array.from({ length: 42 }, () => {
  const size = 2 + rand() * 4;
  return {
    left: `${rand() * 100}%`,
    size,
    opacity: 0.25 + rand() * 0.5,
    duration: 12 + rand() * 16,
    delay: -rand() * 28,
    drift: `${-30 + rand() * 60}px`,
  };
});

export function Snow({ density = 1 }: { density?: number }) {
  const flakes = FLAKES.slice(0, Math.round(FLAKES.length * density));
  return (
    <div aria-hidden="true" className="snow-layer pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              filter: f.size > 4.5 ? "blur(1px)" : undefined,
              "--drift": f.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
