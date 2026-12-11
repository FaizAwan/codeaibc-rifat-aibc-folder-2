import React from 'react';

const BG_TINTS = {
  smartphone: 'from-slate-100 to-blue-50',
  earbuds: 'from-purple-50 to-slate-100',
  smartwatch: 'from-sky-50 to-slate-100',
  sneakers: 'from-orange-50 to-amber-50',
  serum: 'from-violet-50 to-pink-50',
  powerbank: 'from-zinc-100 to-slate-50',
  laptop: 'from-blue-50 to-indigo-50',
  coffee: 'from-amber-50 to-stone-100',
  handbag: 'from-rose-50 to-amber-50',
  jacket: 'from-emerald-50 to-slate-100',
  keyboard: 'from-orange-50 to-zinc-100',
  chair: 'from-slate-100 to-orange-50',
  perfume: 'from-amber-50 to-yellow-50',
  camera: 'from-neutral-100 to-slate-100',
  blender: 'from-cyan-50 to-slate-100',
  backpack: 'from-slate-100 to-sky-50',
  grocery: 'from-red-50 to-amber-50',
  dumbbell: 'from-stone-100 to-zinc-100',
  dress: 'from-emerald-50 to-rose-50',
  toy: 'from-sky-50 to-orange-50',
  helmet: 'from-red-50 to-slate-100',
  lamp: 'from-yellow-50 to-stone-100',
};

export default function ProductVisual({ visual = 'smartphone', color = '#F85606', className = 'w-full h-full' }) {
  const bg = BG_TINTS[visual] || 'from-slate-50 to-orange-50';
  const fill = color || '#F85606';

  return (
    <div className={`relative flex items-center justify-center bg-gradient-to-br ${bg} overflow-hidden select-none ${className}`}>
      <div
        className="absolute w-32 h-32 rounded-full opacity-15 blur-xl pointer-events-none"
        style={{ backgroundColor: fill }}
      />
      <svg viewBox="0 0 160 160" className="w-[76%] h-[76%] drop-shadow-sm" fill="none">
        {visual === 'smartphone' && (
          <g>
            <rect x="44" y="16" width="72" height="128" rx="12" fill={fill} />
            <rect x="49" y="22" width="62" height="116" rx="8" fill="#0F172A" />
            <rect x="52" y="26" width="56" height="108" rx="6" fill="url(#phoneScreen)" />
            <circle cx="80" cy="24" r="2" fill="#334155" />
            <rect x="66" y="128" width="28" height="3" rx="1.5" fill="#E2E8F0" opacity="0.6" />
            <rect x="58" y="42" width="28" height="28" rx="6" fill="#FFFFFF" opacity="0.22" />
            <rect x="58" y="78" width="44" height="8" rx="4" fill="#FFFFFF" opacity="0.3" />
            <rect x="58" y="92" width="32" height="6" rx="3" fill="#FFFFFF" opacity="0.2" />
            <defs>
              <linearGradient id="phoneScreen" x1="52" y1="26" x2="108" y2="134" gradientUnits="userSpaceOnUse">
                <stop stopColor="#3B82F6" />
                <stop offset="1" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
          </g>
        )}

        {visual === 'earbuds' && (
          <g>
            <rect x="42" y="48" width="76" height="72" rx="28" fill={fill} />
            <rect x="42" y="48" width="76" height="30" rx="15" fill="#FFFFFF" opacity="0.15" />
            <line x1="44" y1="74" x2="116" y2="74" stroke="#000000" strokeOpacity="0.18" strokeWidth="2.5" />
            <circle cx="80" cy="86" r="3" fill="#22C55E" />
            <rect x="55" y="24" width="16" height="32" rx="8" fill={fill} stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="63" cy="32" r="5" fill="#18181B" />
            <rect x="89" y="24" width="16" height="32" rx="8" fill={fill} stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="97" cy="32" r="5" fill="#18181B" />
          </g>
        )}

        {visual === 'smartwatch' && (
          <g>
            <rect x="60" y="14" width="40" height="34" rx="6" fill={fill} opacity="0.85" />
            <rect x="60" y="112" width="40" height="34" rx="6" fill={fill} opacity="0.85" />
            <rect x="40" y="40" width="80" height="80" rx="24" fill="#1E293B" stroke={fill} strokeWidth="5" />
            <circle cx="80" cy="80" r="28" fill="#0F172A" />
            <path d="M80 62V80L93 88" stroke="#F85606" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="80" cy="80" r="3.5" fill="#FFFFFF" />
            <rect x="120" y="68" width="6" height="22" rx="3" fill="#64748B" />
          </g>
        )}

        {visual === 'sneakers' && (
          <g>
            <path d="M22 104C22 92 32 82 44 82L64 56L84 68L108 76C128 80 140 90 140 104V112H22V104Z" fill={fill} />
            <rect x="20" y="110" width="122" height="14" rx="7" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M62 66L78 74M70 76L86 84" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M40 98H116" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {visual === 'serum' && (
          <g>
            <rect x="73" y="18" width="14" height="22" rx="7" fill="#18181B" />
            <rect x="66" y="38" width="28" height="14" rx="3" fill="#CBD5E1" />
            <rect x="52" y="52" width="56" height="86" rx="12" fill={fill} opacity="0.9" />
            <rect x="58" y="68" width="44" height="52" rx="6" fill="#FFFFFF" opacity="0.92" />
            <rect x="66" y="80" width="28" height="5" rx="2.5" fill={fill} />
            <rect x="66" y="92" width="20" height="4" rx="2" fill="#94A3B8" />
            <circle cx="80" cy="108" r="6" fill={fill} opacity="0.25" />
          </g>
        )}

        {visual === 'powerbank' && (
          <g>
            <rect x="44" y="24" width="72" height="112" rx="12" fill={fill} />
            <rect x="52" y="34" width="56" height="92" rx="8" fill="#FFFFFF" opacity="0.1" />
            <circle cx="62" cy="46" r="3" fill="#38BDF8" />
            <circle cx="72" cy="46" r="3" fill="#38BDF8" />
            <circle cx="82" cy="46" r="3" fill="#38BDF8" />
            <circle cx="92" cy="46" r="3" fill="#38BDF8" />
            <path d="M84 68L70 90H82L76 110L94 84H80L84 68Z" fill="#FACC15" />
          </g>
        )}

        {visual === 'laptop' && (
          <g>
            <rect x="26" y="32" width="108" height="72" rx="8" fill="#1E293B" stroke={fill} strokeWidth="4" />
            <rect x="33" y="39" width="94" height="58" rx="4" fill="url(#laptopGrad)" />
            <path d="M14 106H146L136 122H24L14 106Z" fill="#CBD5E1" />
            <rect x="66" y="110" width="28" height="5" rx="2.5" fill="#94A3B8" />
            <defs>
              <linearGradient id="laptopGrad" x1="33" y1="39" x2="127" y2="97" gradientUnits="userSpaceOnUse">
                <stop stopColor="#0EA5E9" />
                <stop offset="1" stopColor="#6366F1" />
              </linearGradient>
            </defs>
          </g>
        )}

        {visual === 'coffee' && (
          <g>
            <rect x="38" y="24" width="84" height="112" rx="12" fill={fill} />
            <rect x="48" y="34" width="64" height="22" rx="6" fill="#0F172A" />
            <circle cx="64" cy="45" r="4" fill="#F85606" />
            <circle cx="80" cy="45" r="4" fill="#22C55E" />
            <rect x="50" y="66" width="60" height="54" rx="6" fill="#1E293B" />
            <rect x="64" y="88" width="32" height="26" rx="5" fill="#FFFFFF" />
            <path d="M96 94H102C105 94 105 106 102 106H96" stroke="#FFFFFF" strokeWidth="3" />
          </g>
        )}

        {visual === 'handbag' && (
          <g>
            <path d="M56 54C56 32 104 32 104 54" stroke={fill} strokeWidth="8" strokeLinecap="round" />
            <path d="M34 54H126L134 130H26L34 54Z" fill={fill} />
            <rect x="34" y="54" width="92" height="16" fill="#000000" fillOpacity="0.12" />
            <rect x="72" y="64" width="16" height="12" rx="3" fill="#FACC15" />
          </g>
        )}

        {visual === 'jacket' && (
          <g>
            <path d="M56 26L32 42L20 90L38 96L46 62V132H114V62L122 96L140 90L128 42L104 26H56Z" fill={fill} />
            <line x1="80" y1="28" x2="80" y2="132" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="3" />
            <path d="M46 60H114M46 84H114M46 108H114" stroke="#000000" strokeOpacity="0.16" strokeWidth="2.5" />
            <rect x="62" y="18" width="36" height="14" rx="4" fill={fill} />
          </g>
        )}

        {visual === 'keyboard' && (
          <g>
            <rect x="18" y="48" width="124" height="66" rx="10" fill="#1E293B" stroke={fill} strokeWidth="4" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <rect key={`r1-${i}`} x={27 + i * 15} y="58" width="11" height="10" rx="2" fill={i === 0 ? fill : '#E2E8F0'} />
            ))}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <rect key={`r2-${i}`} x={27 + i * 15} y="74" width="11" height="10" rx="2" fill="#CBD5E1" />
            ))}
            <rect x="46" y="90" width="66" height="10" rx="3" fill={fill} />
            <rect x="27" y="90" width="14" height="10" rx="2" fill="#94A3B8" />
            <rect x="117" y="90" width="14" height="10" rx="2" fill="#94A3B8" />
          </g>
        )}

        {visual === 'chair' && (
          <g>
            <rect x="52" y="20" width="56" height="68" rx="16" fill="#1E293B" stroke={fill} strokeWidth="5" />
            <rect x="44" y="88" width="72" height="16" rx="6" fill={fill} />
            <rect x="76" y="104" width="8" height="24" fill="#64748B" />
            <path d="M44 132L80 124L116 132" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            <circle cx="44" cy="136" r="5" fill="#0F172A" />
            <circle cx="80" cy="136" r="5" fill="#0F172A" />
            <circle cx="116" cy="136" r="5" fill="#0F172A" />
          </g>
        )}

        {visual === 'perfume' && (
          <g>
            <rect x="64" y="22" width="32" height="22" rx="4" fill="#18181B" />
            <rect x="72" y="44" width="16" height="10" fill="#FACC15" />
            <rect x="42" y="54" width="76" height="84" rx="14" fill={fill} opacity="0.88" />
            <rect x="54" y="72" width="52" height="46" rx="6" fill="#FFFFFF" opacity="0.9" />
            <rect x="64" y="88" width="32" height="6" rx="3" fill={fill} />
            <rect x="70" y="100" width="20" height="4" rx="2" fill="#64748B" />
          </g>
        )}

        {visual === 'camera' && (
          <g>
            <rect x="24" y="44" width="112" height="76" rx="12" fill={fill} />
            <rect x="56" y="30" width="44" height="18" rx="5" fill="#1E293B" />
            <circle cx="80" cy="82" r="28" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
            <circle cx="80" cy="82" r="16" fill="#1E40AF" />
            <circle cx="74" cy="76" r="5" fill="#93C5FD" opacity="0.8" />
            <circle cx="118" cy="58" r="5" fill="#EF4444" />
          </g>
        )}

        {visual === 'blender' && (
          <g>
            <rect x="44" y="30" width="72" height="98" rx="18" fill={fill} />
            <rect x="54" y="44" width="52" height="22" rx="6" fill="#0F172A" />
            <circle cx="80" cy="55" r="5" fill="#38BDF8" />
            <rect x="52" y="84" width="56" height="36" rx="8" fill="#334155" />
            <rect x="72" y="92" width="16" height="5" rx="2.5" fill="#CBD5E1" />
          </g>
        )}

        {visual === 'backpack' && (
          <g>
            <path d="M62 34C62 20 98 20 98 34" stroke={fill} strokeWidth="7" strokeLinecap="round" />
            <rect x="42" y="34" width="76" height="98" rx="22" fill={fill} />
            <rect x="52" y="76" width="56" height="42" rx="10" fill="#000000" fillOpacity="0.16" />
            <line x1="56" y1="86" x2="104" y2="86" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {visual === 'grocery' && (
          <g>
            <rect x="42" y="36" width="76" height="96" rx="12" fill={fill} />
            <rect x="48" y="24" width="64" height="16" rx="5" fill="#FACC15" />
            <rect x="52" y="56" width="56" height="52" rx="8" fill="#FFFFFF" />
            <circle cx="80" cy="78" r="14" fill="#16A34A" opacity="0.2" />
            <path d="M74 84C74 72 86 68 88 68C88 80 82 86 74 84Z" fill="#16A34A" />
          </g>
        )}

        {visual === 'dumbbell' && (
          <g>
            <rect x="44" y="74" width="72" height="12" rx="4" fill="#94A3B8" />
            <rect x="26" y="48" width="22" height="64" rx="6" fill={fill} />
            <rect x="112" y="48" width="22" height="64" rx="6" fill={fill} />
            <rect x="18" y="56" width="10" height="48" rx="4" fill="#18181B" />
            <rect x="132" y="56" width="10" height="48" rx="4" fill="#18181B" />
          </g>
        )}

        {visual === 'dress' && (
          <g>
            <path d="M58 26L42 46L52 60L38 134H122L108 60L118 46L102 26L80 38L58 26Z" fill={fill} />
            <path d="M68 42L80 58L92 42" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
            <line x1="80" y1="58" x2="80" y2="120" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2.5" strokeDasharray="4 4" />
          </g>
        )}

        {visual === 'toy' && (
          <g>
            <path d="M80 20L100 58V104L118 122H94L80 108L66 122H42L60 104V58L80 20Z" fill={fill} />
            <circle cx="80" cy="64" r="10" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M70 124L80 142L90 124H70Z" fill="#FACC15" />
          </g>
        )}

        {visual === 'helmet' && (
          <g>
            <path d="M30 88C30 50 56 26 86 26C116 26 134 50 134 86C134 114 116 126 86 126H42L30 88Z" fill={fill} />
            <path d="M86 52H130C132 66 132 78 126 88H86C74 88 68 78 68 68C68 58 76 52 86 52Z" fill="#0F172A" />
            <path d="M78 60L116 60" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
          </g>
        )}

        {visual === 'lamp' && (
          <g>
            <path d="M50 132H110L102 120H58L50 132Z" fill={fill} />
            <path d="M76 120L60 72L92 38" stroke="#64748B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M84 26L120 44L112 58L76 40L84 26Z" fill={fill} />
            <path d="M90 54L118 82H78L90 54Z" fill="#FACC15" opacity="0.35" />
          </g>
        )}
      </svg>
    </div>
  );
}
