import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Karakter kartun (juru bicara) yang mulutnya bergerak mengikuti amplitudo suara.
 * `amp` = array 0..1 per frame (dihitung dari audio asli di mesin lokal).
 */
export const Pembicara: React.FC<{amp?: number[]; warna: string; peran?: 'cewe' | 'cowok'; aktif?: boolean}> = ({amp, warna, peran = 'cowok', aktif = true}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const masuk = spring({frame: f, fps, config: {damping: 14, stiffness: 90}});
  const arr = amp && amp.length ? amp : [];
  const vRaw = arr.length
    ? arr[Math.min(f, arr.length - 1)]
    : 0.05 + 0.75 * Math.abs(Math.sin(f / 7));
  const v = aktif ? vRaw : 0.03;
  const buka = 3 + 26 * Math.pow(v, 0.75);

  const kedip = f % 78 < 4 ? 0.12 : 1;
  const goyang = Math.sin(f / 11) * 3;
  const lengan = -18 - 7 * Math.sin(f / 7);
  const alis = -4 - 8 * Math.min(1, v * 1.4);

  const isCewe = peran === 'cewe';
  const kulit = isCewe ? '#E3A07D' : '#C98B5F';
  const kulitGelap = isCewe ? '#B77A52' : '#A96F47';

  return (
    <div
      style={{
        position: 'absolute',
        left: peran === 'cewe' ? 26 : undefined,
        right: peran === 'cowok' ? 12 : undefined,
        top: 880,
        width: 330,
        height: 430,
        transform: `translateY(${(1 - masuk) * 60}px) scale(${0.9 + 0.1 * masuk})`,
        opacity: (aktif ? 1 : 0.55) * interpolate(masuk, [0, 1], [0, 1]),
      }}
    >
      <svg viewBox="0 0 330 430" width="330" height="430">
        <defs>
          <linearGradient id="shirt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#D6DEE8" />
          </linearGradient>
        </defs>

        {/* bayangan */}
        <ellipse cx="175" cy="414" rx="105" ry="16" fill="rgba(0,0,0,0.35)" />

        {/* badan */}
        <g transform={`translate(0 ${goyang})`}>
          <path
            d="M92 412 C92 336 116 300 168 300 C220 300 244 336 244 412 Z"
            fill="url(#shirt)"
            stroke="#0B1A33"
            strokeWidth="6"
          />
          {/* rompi warna aksen */}
          <path d="M150 302 L168 360 L186 302 Z" fill={warna} opacity="0.9" />
          <path d="M120 340 L138 412 L150 412 L138 322 Z" fill={warna} opacity="0.35" />
          <path d="M216 340 L198 412 L186 412 L198 322 Z" fill={warna} opacity="0.35" />
          {/* kerah */}
          <path d="M140 302 L168 344 L196 302" fill="none" stroke="#0B1A33" strokeWidth="5" />
          {/* tag nama */}
          <rect x="196" y="352" width="46" height="26" rx="5" fill="#0B1A33" />
          <text x="219" y="371" textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontSize="15" fontWeight="800" fill={warna}>
            FAKTA
          </text>

          {/* lengan menunjuk ke kiri */}
          <g transform={`rotate(${lengan} 120 350)`}>
            <path d="M126 340 C104 336 92 356 82 372" stroke="#0B1A33" strokeWidth="26" strokeLinecap="round" fill="none" />
            <path d="M126 340 C104 336 92 356 82 372" stroke="url(#shirt)" strokeWidth="18" strokeLinecap="round" fill="none" />
            <circle cx="80" cy="374" r="17" fill={kulit} stroke="#0B1A33" strokeWidth="5" />
            <rect x="46" y="366" width="34" height="14" rx="7" fill={kulit} stroke="#0B1A33" strokeWidth="4" />
          </g>

          {/* mikrofon di tangan kanan */}
          <g>
            <path d="M214 344 C232 350 240 366 240 384" stroke="#0B1A33" strokeWidth="24" strokeLinecap="round" fill="none" />
            <path d="M214 344 C232 350 240 366 240 384" stroke="url(#shirt)" strokeWidth="16" strokeLinecap="round" fill="none" />
            <circle cx="241" cy="388" r="16" fill={kulit} stroke="#0B1A33" strokeWidth="5" />
            <rect x="246" y="330" width="18" height="52" rx="9" fill="#111827" stroke="#0B1A33" strokeWidth="3" />
          </g>

          {/* kepala */}
          <g transform={`translate(0 ${-goyang * 0.4})`}>
            <ellipse cx="168" cy="196" rx="74" ry="82" fill={kulit} stroke="#0B1A33" strokeWidth="6" />
            {/* telinga */}
            <ellipse cx="94" cy="200" rx="14" ry="20" fill={kulitGelap} stroke="#0B1A33" strokeWidth="5" />
            <ellipse cx="242" cy="200" rx="14" ry="20" fill={kulitGelap} stroke="#0B1A33" strokeWidth="5" />
            {/* rambut */}
            <path
              d="M96 168 C106 106 132 88 168 88 C206 88 232 108 240 168 C214 150 190 146 168 146 C142 146 118 150 96 168 Z"
              fill="#1B1B1F"
              stroke="#0B1A33"
              strokeWidth="6"
            />
            {/* headset mic */}
            <path d="M96 168 C96 128 126 112 168 112 C210 112 240 128 240 168" fill="none" stroke="#0B1A33" strokeWidth="7" />
            <path d="M96 172 C86 196 88 220 100 232" fill="none" stroke="#0B1A33" strokeWidth="6" />
            <circle cx="103" cy="236" r="7" fill={warna} stroke="#0B1A33" strokeWidth="4" />

            {/* alis */}
            <rect x="126" y={150 + alis} width="32" height="8" rx="4" fill="#1B1B1F" transform={`rotate(-6 142 ${154 + alis})`} />
            <rect x="180" y={150 + alis} width="32" height="8" rx="4" fill="#1B1B1F" transform={`rotate(6 196 ${154 + alis})`} />

            {/* mata */}
            <g transform={`translate(0 0) scale(1 ${kedip})`} style={{transformOrigin: '168px 186px'}}>
              <ellipse cx="142" cy="186" rx="13" ry="15" fill="#fff" stroke="#0B1A33" strokeWidth="4" />
              <ellipse cx="194" cy="186" rx="13" ry="15" fill="#fff" stroke="#0B1A33" strokeWidth="4" />
              <circle cx="144" cy="188" r="7" fill="#1B1B1F" />
              <circle cx="196" cy="188" r="7" fill="#1B1B1F" />
            </g>

            {/* hidung */}
            <path d="M168 196 C164 214 164 222 168 226" fill="none" stroke={kulitGelap} strokeWidth="5" strokeLinecap="round" />

            {/* mulut: tinggi mengikuti amplitudo suara */}
            <g>
              <ellipse cx="168" cy="248" rx="34" ry={buka} fill="#3B0D12" stroke="#0B1A33" strokeWidth="5" />
              <ellipse cx="168" cy={248 - buka * 0.45} rx="26" ry={Math.max(2, buka * 0.4)} fill="#F5F5F5" />
              {buka > 12 ? (
                <ellipse cx="168" cy={248 + buka * 0.45} rx="20" ry={Math.max(1.5, buka * 0.28)} fill="#E36A6A" />
              ) : null}
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};
