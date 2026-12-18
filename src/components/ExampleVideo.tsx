import { BRAND_ASSETS } from "@/lib/brand";
import { CctvClock } from "./CctvClock";

/**
 * Vidéo d'exemple en lecture automatique, sans le son.
 * EMPLACEMENT : public/media/exemple.mp4 (+ affiche public/media/exemple.jpg).
 * En son absence, une maquette animée façon caméra de surveillance est affichée.
 */
export function ExampleVideo() {
  if (BRAND_ASSETS.exampleVideo) {
    return (
      <video
        className="aspect-[9/16] w-full max-w-[22rem] rounded-[1.75rem] bg-black object-cover shadow-2xl sm:aspect-video sm:max-w-none"
        src={BRAND_ASSETS.exampleVideo}
        poster={BRAND_ASSETS.examplePoster ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Exemple de vidéo : un lutin filmé par la caméra de surveillance du salon"
      />
    );
  }
  return <CctvMock />;
}

function CctvMock() {
  return (
    <div
      className="relative aspect-video w-full overflow-hidden rounded-[1.75rem] bg-[#1b1d21] shadow-2xl"
      role="img"
      aria-label="Exemple : la caméra du salon filme le lutin en train de dérouler du papier toilette près du sapin"
      data-placeholder="media/exemple.mp4"
    >
      <svg viewBox="0 0 640 360" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="table" tableValues="0 0.22" />
            </feComponentTransfer>
          </filter>
          <radialGradient id="vig" cx="50%" cy="50%" r="70%">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.75" />
          </radialGradient>
          <radialGradient id="treeglow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Pièce vue de haut, depuis un coin */}
        <rect width="640" height="360" fill="#2a2c31" />
        <path d="M0 250 L250 180 L640 230 L640 360 L0 360 Z" fill="#3a3c41" />
        <path d="M250 0 L250 180" stroke="#4a4c52" strokeWidth="3" />
        <rect x="300" y="60" width="110" height="70" fill="#34363b" stroke="#55575d" strokeWidth="4" />
        {/* Canapé */}
        <path d="M40 250 Q40 214 90 210 L220 196 Q250 196 252 226 L256 286 L44 300 Z" fill="#4b4d53" />
        <path d="M56 236 L236 218 L240 262 L60 276 Z" fill="#5a5c62" />
        {/* Sapin */}
        <ellipse cx="500" cy="170" rx="120" ry="150" fill="url(#treeglow)" />
        <path d="M500 40 L430 150 L470 148 L410 230 L460 226 L396 300 L604 300 L540 226 L590 230 L530 148 L570 150 Z" fill="#55585d" />
        {[[478, 110], [520, 128], [460, 180], [540, 196], [500, 160], [430, 262], [480, 250], [560, 268], [520, 236]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="5" fill="#f2f2f2" className="tree-light" style={{ animationDelay: `${i * 0.4}s` }} />
        ))}
        {/* Papier toilette partout */}
        <path d="M420 290 C380 250 330 300 300 262 C270 226 230 270 196 250 C170 236 150 262 120 246" stroke="#e8e8e8" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M470 120 C440 160 520 170 490 210 C470 236 540 250 520 290" stroke="#e8e8e8" strokeWidth="7" fill="none" strokeLinecap="round" />
        {/* Le lutin, figé dans une pose rigolote */}
        <g transform="translate(296 236)">
          <path d="M-6 -46 C-4 -66 12 -78 30 -76 C24 -70 18 -60 14 -48 Z" fill="#8d8f94" />
          <circle cx="31" cy="-76" r="4" fill="#d8d8d8" />
          <circle cx="4" cy="-38" r="12" fill="#c9c9c9" />
          <path d="M-10 -40 L-22 -48 L-8 -32 Z M18 -40 L30 -48 L16 -32 Z" fill="#bdbdbd" />
          <path d="M-8 -26 L16 -26 L20 0 L-12 0 Z" fill="#707276" />
          <path d="M-10 -22 L-26 -40" stroke="#707276" strokeWidth="6" strokeLinecap="round" />
          <path d="M18 -22 L30 -10" stroke="#707276" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="-30" cy="-46" rx="8" ry="6" fill="#efefef" />
        </g>
        <rect width="640" height="360" filter="url(#grain)" />
        <rect width="640" height="360" fill="url(#vig)" />
      </svg>
      <div className="pointer-events-none absolute inset-0 font-mono text-[11px] font-bold tracking-wider text-white/90 sm:text-sm">
        <div className="absolute left-3 top-3 sm:left-4 sm:top-4">
          24/12/{new Date().getFullYear()} <CctvClock />
        </div>
        <div className="alert-blink absolute left-3 top-8 text-[#FF3B30] sm:left-4 sm:top-10">● REC</div>
        <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4">CAM SALON</div>
      </div>
      <div className="scanline pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-white/5 to-transparent" />
    </div>
  );
}
