import Image from "next/image";
import { LutinSitting } from "./Lutin";

/**
 * Illustration principale : le lutin perché en haut d'un sapin décoré, qui rigole,
 * avec du papier toilette qui se déroule dans les branches.
 *
 * EMPLACEMENT : si `public/illustrations/hero.png` est fourni, il est affiché à la place
 * de ce dessin vectoriel de remplacement (vérification faite à la compilation de la page).
 */

const LIGHTS: [number, number, number][] = [
  [172, 212, 0], [200, 220, 1], [228, 212, 2],
  [148, 272, 1], [176, 284, 2], [206, 290, 0], [236, 284, 1], [262, 272, 2],
  [124, 340, 2], [152, 354, 0], [184, 362, 1], [216, 364, 2], [248, 356, 0], [278, 342, 1],
  [100, 414, 0], [132, 430, 1], [166, 440, 2], [200, 444, 0], [234, 440, 1], [268, 430, 2], [300, 414, 0],
];
const LIGHT_COLORS = ["#F3CD74", "#FFF1CF", "#FF8A6B"];

// Rouleau dans la main du lutin → descend devant le sapin → drapés entre les pointes des branches.
const MAIN_PAPER =
  "M154 80 C128 104 126 150 152 196 C170 228 232 226 262 262 C288 294 252 326 204 334 C156 342 104 356 98 394 C94 420 108 440 100 470";
const SWAG_1 = "M120 316 Q160 346 198 336";
const SWAG_2 = "M212 402 Q262 432 306 396";
const TAIL_1 = "M284 318 C292 336 278 346 286 364";
const TAIL_2 = "M306 396 C314 414 300 426 308 444";

const ORNAMENTS: [number, number, string][] = [
  [186, 245, "#C8362E"], [232, 252, "#E8B74A"], [140, 312, "#E8B74A"], [258, 318, "#C8362E"],
  [204, 330, "#C8362E"], [112, 392, "#C8362E"], [176, 404, "#E8B74A"], [292, 392, "#E8B74A"],
  [236, 410, "#C8362E"], [150, 462, "#E8B74A"], [258, 466, "#C8362E"],
];

export function HeroSvg() {
  return (
    <svg
      viewBox="0 0 400 540"
      className="h-full w-full"
      role="img"
      aria-label="Le lutin farceur, perché en haut du sapin, rigole en déroulant du papier toilette dans les branches"
      data-placeholder="hero.png"
    >
      <defs>
        <radialGradient id="halo" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#E8B74A" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#E8B74A" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#E8B74A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fir" x1="0" x2="1">
          <stop offset="0%" stopColor="#173B2D" />
          <stop offset="52%" stopColor="#1F4D3A" />
          <stop offset="53%" stopColor="#2B6650" />
          <stop offset="100%" stopColor="#24594A" />
        </linearGradient>
        <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <ellipse cx="200" cy="300" rx="200" ry="240" fill="url(#halo)" />

      {/* Neige au sol */}
      <ellipse cx="200" cy="512" rx="190" ry="22" fill="#E9EEF7" opacity="0.95" />
      <ellipse cx="200" cy="506" rx="150" ry="12" fill="#FFFFFF" opacity="0.7" />

      {/* Cadeaux */}
      <g>
        <rect x="92" y="466" width="56" height="44" rx="5" fill="#C8362E" />
        <rect x="116" y="466" width="8" height="44" fill="#E8B74A" />
        <rect x="92" y="482" width="56" height="7" fill="#E8B74A" />
        <rect x="262" y="474" width="48" height="36" rx="5" fill="#E8B74A" />
        <rect x="282" y="474" width="8" height="36" fill="#C8362E" />
        <rect x="262" y="486" width="48" height="6" fill="#C8362E" />
      </g>

      {/* Tronc */}
      <rect x="186" y="462" width="28" height="40" rx="4" fill="#5A3B26" />

      {/* Sapin : du bas vers le haut */}
      <path d="M200 300 L66 470 Q200 500 334 470 Z" fill="url(#fir)" />
      <path d="M200 238 L92 392 Q200 418 308 392 Z" fill="url(#fir)" />
      <path d="M200 186 L116 318 Q200 340 284 318 Z" fill="url(#fir)" />
      <path d="M200 140 L140 250 Q200 266 260 250 Z" fill="url(#fir)" />

      {/* Guirlandes */}
      <g stroke="#8E6A1F" strokeWidth="1.4" fill="none" opacity="0.8">
        <path d="M160 210 Q200 228 240 210" />
        <path d="M140 268 Q205 298 268 268" />
        <path d="M116 336 Q200 372 286 338" />
        <path d="M92 408 Q200 452 308 410" />
      </g>
      {/* Boules */}
      {ORNAMENTS.map(([x, y, c], i) => (
        <g key={`o${i}`}>
          <circle cx={x} cy={y} r="8.5" fill={c} />
          <circle cx={x - 2.6} cy={y - 2.8} r="2.4" fill="#fff" opacity="0.55" />
        </g>
      ))}
      {/* Lumières qui scintillent */}
      <g filter="url(#glow)">
        {LIGHTS.map(([x, y, c], i) => (
          <circle
            key={`l${i}`}
            className="tree-light"
            style={{ animationDelay: `${(i * 0.37) % 2.6}s` }}
            cx={x}
            cy={y}
            r="4.2"
            fill={LIGHT_COLORS[c]}
          />
        ))}
      </g>

      {/* Papier toilette qui se déroule dans les branches */}
      <g className="paper">
        {[MAIN_PAPER, SWAG_1, SWAG_2, TAIL_1, TAIL_2].map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#BFB4A1" strokeWidth={i === 0 ? 12 : 10} fill="none" strokeLinecap="round" />
            <path d={d} stroke="#FFFDF8" strokeWidth={i === 0 ? 9 : 7} fill="none" strokeLinecap="round" />
            <path d={d} stroke="#D9D0C2" strokeWidth={i === 0 ? 9 : 7} strokeDasharray="1 16" fill="none" />
          </g>
        ))}
      </g>

      {/* Le lutin sur la cime */}
      <g transform="translate(136 4) scale(0.64)">
        <LutinSitting />
      </g>

      {/* Étincelles de rire */}
      <g fill="#F3CD74">
        <path d="M268 64 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 Z" className="tree-light" />
        <path d="M86 128 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 Z" className="tree-light" style={{ animationDelay: "1.1s" }} />
        <path d="M300 150 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" className="tree-light" style={{ animationDelay: "0.6s" }} />
      </g>
    </svg>
  );
}

export function HeroIllustration({ imageSrc }: { imageSrc?: string | null }) {
  if (imageSrc) {
    return (
      <Image
        src={imageSrc}
        alt="Le lutin farceur, perché en haut du sapin, rigole en déroulant du papier toilette dans les branches"
        width={800}
        height={1080}
        priority
        className="h-full w-full object-contain"
      />
    );
  }
  return <HeroSvg />;
}
