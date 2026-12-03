export interface AiFaceAvatarProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  showOnlineDot?: boolean;
}

export function AiFaceAvatar({
  size = 'md',
  className = '',
  showOnlineDot = true,
}: AiFaceAvatarProps) {
  const sizeMap = {
    xs: 'w-6 h-6',
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-14 h-14',
    '2xl': 'w-16 h-16',
  };

  return (
    <div
      className={`relative rounded-full p-[1.5px] bg-gradient-to-tr from-cyan-400 via-blue-500 to-violet-500 shrink-0 shadow-sm shadow-blue-500/25 ${sizeMap[size]} ${className}`}
    >
      <div className="w-full h-full rounded-full bg-[#080E21] flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[84%] h-[84%]"
        >
          {/* Top Antenna Node with glow */}
          <path d="M18 1.5V5" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="18" cy="2" r="1.8" fill="#38BDF8" />

          {/* Cyber Lateral Ear Sensors */}
          <rect x="2.5" y="14" width="2.2" height="8" rx="1.1" fill="#38BDF8" opacity="0.85" />
          <rect x="31.3" y="14" width="2.2" height="8" rx="1.1" fill="#38BDF8" opacity="0.85" />

          {/* Robot Face Chassis */}
          <rect
            x="5.5"
            y="5.5"
            width="25"
            height="25"
            rx="10"
            fill="#0F172A"
            stroke="#38BDF8"
            strokeWidth="1.4"
          />

          {/* Visor Screen */}
          <rect x="8.5" y="10.5" width="19" height="10" rx="5" fill="#020617" />

          {/* Glowing Digital AI Eyes */}
          <circle cx="13.5" cy="15.5" r="2.2" fill="#38BDF8" />
          <circle cx="14.2" cy="14.8" r="0.8" fill="#FFFFFF" />
          <circle cx="22.5" cy="15.5" r="2.2" fill="#38BDF8" />
          <circle cx="23.2" cy="14.8" r="0.8" fill="#FFFFFF" />

          {/* Friendly AI Smile / Waveform */}
          <path
            d="M13.5 24.5C15 26.2 21 26.2 22.5 24.5"
            stroke="#818CF8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Tech Blush Glow Accents */}
          <circle cx="9.5" cy="23" r="0.8" fill="#38BDF8" opacity="0.6" />
          <circle cx="26.5" cy="23" r="0.8" fill="#38BDF8" opacity="0.6" />
        </svg>
      </div>

      {/* Pulsing Online Indicator Dot */}
      {showOnlineDot && (
        <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-2 ring-[#0B1122]" />
        </span>
      )}
    </div>
  );
}
