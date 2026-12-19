import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import type {Adegan, Props} from './types';

const Kepala: React.FC<{x: number; y: number; warna: string; aktif: boolean; f: number; nama: string}> = ({
  x,
  y,
  warna,
  aktif,
  f,
  nama,
}) => {
  const bob = Math.sin((f + x) / 9) * 3;
  return (
    <g transform={`translate(${x},${y + bob})`}>
      <ellipse cx={0} cy={34} rx={54} ry={26} fill="#0f1b33" opacity={0.75} />
      <circle cx={0} cy={0} r={aktif ? 46 : 40} fill={warna} />
      <circle cx={0} cy={0} r={aktif ? 56 : 48} fill="none" stroke={warna} strokeWidth={aktif ? 5 : 2} opacity={aktif ? 0.9 : 0.35} />
      <text x={0} y={12} textAnchor="middle" fontSize={34} fontWeight={700} fill="#101a2f">
        {nama}
      </text>
    </g>
  );
};

const AdeganView: React.FC<{a: Adegan; i: number; total: number}> = ({a, i, total}) => {
  const f = useCurrentFrame();
  const masuk = interpolate(f, [0, 14], [0, 1], {extrapolateRight: 'clamp'});
  const naik = interpolate(f, [0, 18], [40, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const pembicara = i % 5;
  const seats = [
    {x: 540, y: 760},
    {x: 250, y: 900},
    {x: 830, y: 900},
    {x: 330, y: 1120},
    {x: 750, y: 1120},
  ];
  const inisial = (nama: string) =>
    nama
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  const orang = ['PRABOWO', 'ISTANA', 'DPR', 'POLRI', 'PERS'];

  return (
    <AbsoluteFill style={{backgroundColor: '#0b1220'}}>
      {/* latar */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 38%, #1d2d4d 0%, #0b1220 62%, #070d18 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.16,
          backgroundImage:
            'linear-gradient(#ffffff11 1px, transparent 1px), linear-gradient(90deg, #ffffff11 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* judul atas */}
      <div
        style={{
          position: 'absolute',
          top: 90,
          width: '100%',
          textAlign: 'center',
          color: '#9fb3d1',
          fontSize: 34,
          letterSpacing: 6,
          fontFamily: 'Inter, system-ui, sans-serif',
          opacity: masuk,
        }}
      >
        RAPAT TERBATAS
      </div>
      <div
        style={{
          position: 'absolute',
          top: 140,
          width: '100%',
          textAlign: 'center',
          color: '#ffffff',
          fontSize: 60,
          fontWeight: 800,
          fontFamily: 'Inter, system-ui, sans-serif',
          transform: `translateY(${naik}px)`,
          opacity: masuk,
        }}
      >
        {a.judul}
      </div>

      {/* meja bundar + orang */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <ellipse cx={540} cy={980} rx={330} ry={120} fill="#16233d" stroke="#2c4468" strokeWidth={6} />
        <ellipse cx={540} cy={960} rx={330} ry={120} fill="#1d2f4f" stroke="#3a5a86" strokeWidth={4} />
        <ellipse cx={540} cy={980} rx={120} ry={44} fill="#22375c" opacity={0.9} />
        {['#f4c95d', '#7bd389', '#7aa2f7', '#f78c6c', '#c792ea'].map((w, k) => {
          const s = seats[k];
          return (
            <Kepala
              key={k}
              x={s.x}
              y={s.y}
              warna={w}
              aktif={k === pembicara}
              f={f}
              nama={inisial(orang[k])}
            />
          );
        })}
        {/* mikrofon pembicara */}
        <g transform={`translate(${seats[pembicara].x},${seats[pembicara].y - 96})`}>
          <rect x={-6} y={0} width={12} height={34} rx={6} fill="#cbd5e1" />
          <circle cx={0} cy={-8} r={12} fill="#e2e8f0" />
        </g>
      </svg>

      {/* balon bicara */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          bottom: 330,
          padding: '34px 38px',
          borderRadius: 36,
          background: 'linear-gradient(160deg, #ffffff 0%, #e8f0ff 100%)',
          color: '#0b1220',
          fontSize: 52,
          lineHeight: 1.25,
          fontWeight: 700,
          fontFamily: 'Inter, system-ui, sans-serif',
          transform: `scale(${interpolate(masuk, [0, 1], [0.9, 1])}) translateY(${naik}px)`,
          opacity: masuk,
          boxShadow: '0 24px 60px #0006',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -18,
            left: 120,
            width: 44,
            height: 44,
            background: '#ffffff',
            transform: 'rotate(45deg)',
            borderRadius: 8,
          }}
        />
        {a.narasi}
      </div>

      {/* titik progres */}
      <div
        style={{
          position: 'absolute',
          bottom: 150,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          gap: 16,
        }}
      >
        {Array.from({length: total}).map((_, k) => (
          <div
            key={k}
            style={{
              width: k === i ? 56 : 18,
              height: 18,
              borderRadius: 12,
              background: k === i ? '#f4c95d' : '#33425f',
              transition: 'all .2s',
            }}
          />
        ))}
      </div>

      {/* sumber */}
      <div
        style={{
          position: 'absolute',
          bottom: 90,
          width: '100%',
          textAlign: 'center',
          color: '#7f93b0',
          fontSize: 30,
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        {a.sumber || ''}
      </div>

      {a.audio ? <Audio src={staticFile(a.audio)} /> : null}
    </AbsoluteFill>
  );
};

export const Rapat: React.FC<Props> = ({episode, durasi}) => {
  const frames = durasi ?? episode.adegan.map(() => 150);
  let dari = 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#0b1220'}}>
      {episode.adegan.map((a, i) => {
        const d = frames[i] ?? 150;
        const node = (
          <Sequence key={i} from={dari} durationInFrames={d}>
            <AdeganView a={a} i={i} total={episode.adegan.length} />
          </Sequence>
        );
        dari += d;
        return node;
      })}
    </AbsoluteFill>
  );
};
