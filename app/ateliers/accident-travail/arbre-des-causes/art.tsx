export default function Illustration() {
  return (
    <svg viewBox="0 0 440 340" aria-hidden="true" width="440" height="340">
      <defs>
        <linearGradient id="ice" x2=".8" y2="1">
          <stop stopColor="#83dcff" />
          <stop offset="1" stopColor="#0071e3" />
        </linearGradient>
        <linearGradient id="blue" x2=".7" y2="1">
          <stop stopColor="#419bff" />
          <stop offset="1" stopColor="#004bc8" />
        </linearGradient>
        <filter id="depth" x="-50%" y="-50%" width="200%" height="220%">
          <feDropShadow
            dx="0"
            dy="11"
            stdDeviation="10"
            floodColor="#1756b4"
            floodOpacity=".16"
          />
        </filter>
      </defs>
      <circle cx="220" cy="170" r="157" fill="#eff6ff" />
      <circle cx="220" cy="170" r="121" fill="#e0efff" />
      <g stroke="#438ef6" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M106 88h62q25 0 25 25v114q0 25-25 25h-62M193 170h120" />
        <path d="m256 159 11 11-11 11" />
        <circle cx="193" cy="170" r="7" fill="white" />
      </g>
      <g filter="url(#depth)">
        <rect x="40" y="36" width="104" height="104" rx="29" fill="white" />
        <rect x="40" y="200" width="104" height="104" rx="29" fill="white" />
        <rect
          x="284"
          y="108"
          width="124"
          height="124"
          rx="37"
          fill="url(#blue)"
        />
      </g>
      <path
        fill="url(#ice)"
        d="M92 53c-5 10-24 29-24 43a24 24 0 0 0 48 0c0-14-19-33-24-43Z"
      />
      <path
        d="M77 96q1 11 12 14"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <g transform="rotate(-17 90 252)">
        <path d="M60 227h31v16l18 9q17 1 17 15H59Z" fill="url(#blue)" />
        <path d="M58 268h69v8H58z" fill="#12336b" />
        <path
          d="m84 241 9-4m-5 12 9-5m-1 11 8-6"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <g transform="rotate(-42 346 170)">
        <rect x="303" y="153" width="86" height="34" rx="17" fill="white" />
        <rect x="333" y="158" width="26" height="24" rx="5" fill="#bbdcff" />
        {[316, 324, 368, 376].map((x) => (
          <g key={x} fill="#458ceb">
            <circle cx={x} cy="166" r="2" />
            <circle cx={x} cy="174" r="2" />
          </g>
        ))}
      </g>
    </svg>
  );
}
