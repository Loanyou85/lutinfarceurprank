/**
 * Mascotte originale de Lutin Farceur Prank (dessin vectoriel) :
 * bonnet rouge pointu et tombant avec un grelot doré, grandes oreilles pointues,
 * joues rosées, taches de rousseur, sourire espiègle, tunique vert sapin à col rouge.
 *
 * Animations (CSS, désactivées si « réduire les animations ») :
 * clignement des yeux, clin d'œil, éclat de rire périodique, grelot qui tinte.
 */

const SKIN = "#F6D3B3";
const SKIN_SHADE = "#EDBB97";
const EAR_INNER = "#E9A08A";
const HAT = "#C8362E";
const HAT_SHADE = "#A92A23";
const GOLD = "#E8B74A";
const FIR = "#1F4D3A";
const DARK = "#2A1B12";

export function LutinHead({ animated = true }: { animated?: boolean }) {
  return (
    <g className={animated ? "head" : undefined}>
      {/* Oreilles */}
      <path d="M60 118 C40 104 22 92 8 80 C20 104 34 130 62 140 Z" fill={SKIN_SHADE} />
      <path d="M56 120 C42 110 30 101 20 92 C30 110 40 126 58 133 Z" fill={EAR_INNER} />
      <path d="M140 118 C160 104 178 92 192 80 C180 104 166 130 138 140 Z" fill={SKIN_SHADE} />
      <path d="M144 120 C158 110 170 101 180 92 C170 110 160 126 142 133 Z" fill={EAR_INNER} />

      {/* Visage */}
      <ellipse cx="100" cy="128" rx="46" ry="44" fill={SKIN} />
      <ellipse cx="100" cy="150" rx="40" ry="22" fill={SKIN_SHADE} opacity="0.25" />

      {/* Joues rosées et taches de rousseur */}
      <circle cx="73" cy="142" r="11" fill="#EE8C86" opacity="0.6" />
      <circle cx="127" cy="142" r="11" fill="#EE8C86" opacity="0.6" />
      <g fill="#C98966" opacity="0.7">
        <circle cx="70" cy="134" r="1.4" />
        <circle cx="76" cy="137" r="1.2" />
        <circle cx="68" cy="140" r="1.1" />
        <circle cx="130" cy="134" r="1.4" />
        <circle cx="124" cy="137" r="1.2" />
        <circle cx="132" cy="140" r="1.1" />
      </g>

      {/* Expression calme et espiègle */}
      <g className={animated ? "calm" : undefined}>
        <path d="M74 108 Q82 102 91 106" stroke={DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M109 104 Q119 98 127 104" stroke={DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <g className={animated ? "eye" : undefined}>
          <ellipse cx="83" cy="120" rx="6" ry="7.5" fill={DARK} />
          <circle cx="85" cy="117" r="2" fill="#fff" />
        </g>
        <g className={animated ? "eye eye-right" : undefined}>
          <ellipse cx="117" cy="120" rx="6" ry="7.5" fill={DARK} />
          <circle cx="119" cy="117" r="2" fill="#fff" />
        </g>
        <path
          d="M80 149 Q98 164 122 146"
          stroke={DARK}
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M120 144 Q124 145 125 149" stroke={DARK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </g>

      {/* Éclat de rire */}
      <g className={animated ? "laugh" : undefined} opacity={animated ? undefined : 0}>
        <path d="M74 104 Q82 96 91 102" stroke={DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M109 102 Q118 96 126 104" stroke={DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M76 122 Q83 112 90 122" stroke={DARK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M110 122 Q117 112 124 122" stroke={DARK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M78 144 Q100 146 122 144 Q118 170 100 170 Q82 170 78 144 Z" fill="#6E1E1A" />
        <path d="M88 162 Q100 154 112 162 Q106 169 100 169 Q93 169 88 162 Z" fill="#E9787A" />
        <path d="M82 145 L118 145 L116 150 L84 150 Z" fill="#fff" />
      </g>

      {/* Nez */}
      <ellipse cx="100" cy="134" rx="6.5" ry="5.5" fill="#EBA184" />
      <circle cx="98" cy="132" r="1.6" fill="#fff" opacity="0.6" />

      {/* Bonnet pointu et tombant */}
      <path
        d="M50 104 C52 62 88 30 138 22 C160 18 178 26 184 46 C170 38 154 40 142 50 C128 62 138 86 152 104 Z"
        fill={HAT}
      />
      <path d="M138 22 C160 18 178 26 184 46 C170 38 154 40 142 50 C150 38 152 30 138 22 Z" fill={HAT_SHADE} />
      <path d="M64 92 C70 64 96 42 128 34" stroke="#fff" strokeOpacity="0.18" strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* Bandeau vert sapin à surpiqûres dorées */}
      <path d="M46 102 Q100 84 154 102 L156 114 Q100 96 44 114 Z" fill={FIR} />
      <path d="M52 107 Q100 92 148 107" stroke={GOLD} strokeWidth="1.6" strokeDasharray="3 4" fill="none" />

      {/* Grelot doré */}
      <g className={animated ? "bell" : undefined}>
        <path d="M183 44 L184 50" stroke={GOLD} strokeWidth="2.5" />
        <circle cx="184" cy="58" r="9" fill={GOLD} />
        <circle cx="181" cy="55" r="3" fill="#FFF3C9" opacity="0.8" />
        <path d="M178 61 Q184 65 190 61" stroke="#9A6E14" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="184" cy="64" r="1.6" fill="#9A6E14" />
      </g>
    </g>
  );
}

/** Lutin assis (corps entier), qui tient un rouleau de papier toilette. */
export function LutinSitting({ animated = true, withRoll = true }: { animated?: boolean; withRoll?: boolean }) {
  return (
    <g className="lutin">
      {/* Jambes pendantes : collants rayés + chaussons pointus */}
      <g>
        <path d="M76 226 L70 268" stroke="#FFF7EC" strokeWidth="13" strokeLinecap="round" />
        <path d="M76 226 L70 268" stroke={HAT} strokeWidth="13" strokeDasharray="5 6" strokeLinecap="butt" />
        <path d="M124 226 L132 266" stroke="#FFF7EC" strokeWidth="13" strokeLinecap="round" />
        <path d="M124 226 L132 266" stroke={HAT} strokeWidth="13" strokeDasharray="5 6" strokeLinecap="butt" />
        <path d="M58 270 Q66 262 78 266 Q76 276 62 278 Q48 280 44 270 Q40 262 46 260 Q50 268 58 270 Z" fill={FIR} />
        <path d="M144 268 Q136 260 124 264 Q126 275 140 277 Q154 279 158 269 Q162 261 156 259 Q152 267 144 268 Z" fill={FIR} />
        <circle cx="45" cy="259" r="3.2" fill={GOLD} />
        <circle cx="157" cy="258" r="3.2" fill={GOLD} />
      </g>

      {/* Tunique */}
      <path d="M64 168 Q100 158 136 168 L148 230 Q100 244 52 230 Z" fill={FIR} />
      <path d="M100 172 L100 232" stroke="#163A2B" strokeWidth="2" />
      <circle cx="100" cy="190" r="3" fill={GOLD} />
      <circle cx="100" cy="204" r="3" fill={GOLD} />
      {/* Ceinture */}
      <path d="M55 214 Q100 226 145 214 L147 224 Q100 236 53 224 Z" fill="#3B2A1E" />
      <rect x="91" y="216" width="18" height="13" rx="2.5" fill="none" stroke={GOLD} strokeWidth="3" />
      {/* Col à pétales rouges */}
      <path d="M60 166 L70 186 L80 170 L90 190 L100 172 L110 190 L120 170 L130 186 L140 166 Q100 154 60 166 Z" fill={HAT} />

      {/* Bras gauche levé, avec le rouleau */}
      <path d="M64 176 Q42 168 34 140" stroke={FIR} strokeWidth="15" fill="none" strokeLinecap="round" />
      <circle cx="33" cy="134" r="9" fill={SKIN} />
      {withRoll && (
        <g>
          <ellipse cx="30" cy="118" rx="13" ry="9" fill="#FFFDF8" stroke="#BFB4A1" strokeWidth="2" />
          <rect x="17" y="104" width="26" height="14" fill="#FFFDF8" />
          <path d="M17 104 L17 118 M43 104 L43 118" stroke="#BFB4A1" strokeWidth="2" />
          <ellipse cx="30" cy="104" rx="13" ry="9" fill="#F2EBDD" stroke="#BFB4A1" strokeWidth="2" />
          <ellipse cx="30" cy="104" rx="5" ry="3.4" fill="#C9B8A0" />
        </g>
      )}
      {/* Bras droit : main sur le ventre (il rigole) */}
      <path d="M136 176 Q156 196 126 206" stroke={FIR} strokeWidth="15" fill="none" strokeLinecap="round" />
      <circle cx="122" cy="206" r="9" fill={SKIN} />

      <LutinHead animated={animated} />
    </g>
  );
}

/** Logo : la tête du lutin qui rigole. */
export function LutinLogoMark({ size = 40, animated = true }: { size?: number; animated?: boolean }) {
  return (
    <svg
      viewBox="0 0 200 180"
      width={size}
      height={(size * 180) / 200}
      aria-hidden="true"
      className="lutin"
      data-placeholder="logo.svg"
    >
      <g transform="translate(0 4)">
        <LutinHead animated={animated} />
      </g>
    </svg>
  );
}

/** Lutin qui court dans la neige (écran d'attente). */
export function LutinRunning() {
  return (
    <svg viewBox="0 0 320 260" className="runner lutin w-full max-w-[320px]" role="img" aria-label="Le lutin court dans la neige">
      {/* Sol enneigé qui défile */}
      <g className="ground">
        <path d="M0 220 Q80 206 160 220 T320 220 T480 220 T640 220 L640 260 L0 260 Z" fill="#E9EEF7" />
        <g fill="#CBD5E6">
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cx={24 + i * 54} cy={i % 2 ? 236 : 242} rx="7" ry="3" />
          ))}
        </g>
      </g>
      <g className="body-bob" transform="translate(70 -24) scale(0.9)">
        {/* Jambes */}
        <g className="leg-a">
          <path d="M84 226 L80 262" stroke="#FFF7EC" strokeWidth="13" strokeLinecap="round" />
          <path d="M84 226 L80 262" stroke={HAT} strokeWidth="13" strokeDasharray="5 6" />
          <path d="M70 266 Q80 256 92 262 Q90 272 76 272 Q62 274 60 264 Z" fill={FIR} />
        </g>
        <g className="leg-b">
          <path d="M116 226 L120 262" stroke="#FFF7EC" strokeWidth="13" strokeLinecap="round" />
          <path d="M116 226 L120 262" stroke={HAT} strokeWidth="13" strokeDasharray="5 6" />
          <path d="M130 266 Q120 256 108 262 Q110 272 124 272 Q138 274 140 264 Z" fill={FIR} />
        </g>
        {/* Bras */}
        <g className="arm-a">
          <path d="M66 176 L52 214" stroke={FIR} strokeWidth="14" strokeLinecap="round" />
          <circle cx="51" cy="218" r="8" fill={SKIN} />
        </g>
        <g className="arm-b">
          <path d="M134 176 L148 214" stroke={FIR} strokeWidth="14" strokeLinecap="round" />
          <circle cx="149" cy="218" r="8" fill={SKIN} />
        </g>
        <path d="M64 168 Q100 158 136 168 L146 228 Q100 240 54 228 Z" fill={FIR} />
        <path d="M56 212 Q100 224 144 212 L146 222 Q100 234 54 222 Z" fill="#3B2A1E" />
        <rect x="91" y="214" width="18" height="13" rx="2.5" fill="none" stroke={GOLD} strokeWidth="3" />
        <path d="M60 166 L70 186 L80 170 L90 190 L100 172 L110 190 L120 170 L130 186 L140 166 Q100 154 60 166 Z" fill={HAT} />
        <LutinHead />
      </g>
    </svg>
  );
}
