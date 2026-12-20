export default function Orbit({ variant = 0 }: { variant?: number }) {
  return (
    <svg className="orbit" viewBox="0 0 260 188" aria-hidden="true" fill="none">
      {Array.from({ length: 32 }, (_, k) => (
        <ellipse
          key={k}
          cx={126 + 19 * Math.sin(k * 0.2)}
          cy="92"
          rx={102 - variant * 6}
          ry={29 + variant * 4}
          stroke={k % 6 ? 'var(--beam)' : 'currentColor'}
          strokeWidth=".95"
          transform={`rotate(${k * 5.5} 130 92)`}
        />
      ))}
    </svg>
  );
}
