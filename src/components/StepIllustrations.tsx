import { LutinLogoMark } from "./Lutin";

/** Petites illustrations des 3 étapes de « Comment ça marche ». */
export function StepPhoto() {
  return (
    <svg viewBox="0 0 120 100" className="h-24 w-28" aria-hidden="true">
      <path d="M10 90 L10 20 L60 8 L110 20 L110 90" stroke="#FFF7EC" strokeOpacity=".25" strokeWidth="2" fill="none" />
      <path d="M60 8 L60 90" stroke="#FFF7EC" strokeOpacity=".15" strokeWidth="2" />
      <path d="M86 86 L72 86 L79 56 Z M79 50 L68 76 L90 76 Z" fill="#1F4D3A" />
      <path d="M79 48 L70 66 L88 66 Z" fill="#2B6650" />
      {[[75, 70], [84, 74], [79, 60]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.8" fill="#F3CD74" className="tree-light" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
      <g transform="rotate(-18 34 30)">
        <rect x="22" y="12" width="26" height="44" rx="5" fill="#16264A" stroke="#E8B74A" strokeWidth="2.5" />
        <circle cx="35" cy="20" r="3" fill="#E8B74A" />
      </g>
      <path d="M44 40 L70 62" stroke="#E8B74A" strokeOpacity=".5" strokeWidth="2" strokeDasharray="3 4" />
    </svg>
  );
}

export function StepMischief() {
  return (
    <div className="relative h-24 w-28" aria-hidden="true">
      <div className="absolute left-3 top-1">
        <LutinLogoMark size={72} />
      </div>
      <svg viewBox="0 0 120 100" className="absolute inset-0 h-24 w-28">
        <g transform="translate(86 56)">
          <ellipse cx="0" cy="10" rx="11" ry="7" fill="#FFFDF8" />
          <rect x="-11" y="-2" width="22" height="12" fill="#FFFDF8" />
          <ellipse cx="0" cy="-2" rx="11" ry="7" fill="#F2EBDD" />
          <ellipse cx="0" cy="-2" rx="4" ry="2.6" fill="#C9B8A0" />
          <path d="M-8 12 C-20 24 -6 30 -18 40" stroke="#FFFDF8" strokeWidth="7" fill="none" strokeLinecap="round" />
        </g>
        <g transform="translate(18 80)">
          <circle r="11" fill="#C58B4A" />
          <circle cx="-4" cy="-3" r="2" fill="#5A3B26" />
          <circle cx="4" cy="2" r="2" fill="#5A3B26" />
          <circle cx="-1" cy="5" r="1.6" fill="#5A3B26" />
        </g>
      </svg>
    </div>
  );
}

export function StepBreakfast() {
  return (
    <svg viewBox="0 0 120 100" className="h-24 w-28" aria-hidden="true">
      <circle cx="98" cy="18" r="10" fill="#E8B74A" />
      <g stroke="#E8B74A" strokeWidth="2" strokeLinecap="round">
        <path d="M98 2 L98 0 M112 18 L116 18 M108 8 L111 5 M108 28 L111 31" />
      </g>
      <rect x="18" y="16" width="56" height="40" rx="6" fill="#16264A" stroke="#FFF7EC" strokeOpacity=".5" strokeWidth="2" />
      <rect x="23" y="21" width="46" height="30" rx="2" fill="#3a3f47" />
      <text x="26" y="30" fontSize="6" fill="#fff" fontFamily="monospace">CAM SALON</text>
      <circle cx="28" cy="36" r="2" fill="#FF3B30" className="tree-light" />
      <path d="M50 48 L54 38 L58 48 Z" fill="#9aa0a8" />
      <path d="M14 76 Q14 94 44 94 Q74 94 74 76 Z" fill="#C8362E" />
      <ellipse cx="44" cy="76" rx="30" ry="6" fill="#FFF7EC" />
      <path d="M86 70 L86 94 L104 94 L104 70 Z" fill="#FFF7EC" />
      <path d="M104 76 Q114 78 104 88" stroke="#FFF7EC" strokeWidth="3" fill="none" />
      <path d="M92 64 Q90 58 94 54 M98 64 Q96 58 100 54" stroke="#FFF7EC" strokeOpacity=".5" strokeWidth="2" fill="none" />
    </svg>
  );
}
