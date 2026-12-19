import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import type {Adegan, Props} from './types';

const WARNA = ['#f4c95d', '#7bd389', '#7aa2f7', '#f78c6c', '#c792ea'];
const NAMA = ['PRABOWO', 'ISTANA', 'DPR', 'POLRI', 'PERS'];

const inisial = (nama: string) =>
  nama
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

const Stickman: React.FC<{
  x: number;
  y: number;
  warna: string;
  nama: string;
  aktif: boolean;
  f: number;
  depan?: boolean;
}> = ({x, y, warna, nama, aktif, f, depan}) => {
  const bob = Math.sin((f + x) / 14) * (aktif ? 5 : 2.5);
  const ayun = aktif ? Math.sin(f / 7) * 0.55 : Math.sin((f + x) / 26) * 0.12;
  const badan = depan ? 80 : 66;
  const r = depan ? 30 : 27;
  const mulut = aktif ? 4 + Math.abs(Math.sin(f / 5)) * 9 : 3;
  return (
    <g
      transform={`translate(${x},${y + bob})`}
      stroke={warna}
      strokeWidth={depan ? 9 : 8}
      strokeLinecap="round"
      fill="none"
    >
      <line x1={0} y1={badan + 10} x2={0} y2={badan + 44} stroke="#31456a" strokeWidth={6} />
      <line x1={0} y1={32} x2={0} y2={badan} />
      <g transform={`translate(0,44) rotate(${(-20 + ayun * 57.3).toFixed(2)})`}>
        <line x1={0} y1={0} x2={-46} y2={26} />
      </g>
      <g transform={`translate(0,44) rotate(${(20 - ayun * 57.3).toFixed(2)})`}>
        <line x1={0} y1={0} x2={46} y2={26} />
      </g>
      <circle cx={0} cy={0} r={r} fill="#0b1220" />
      <circle cx={0} cy={0} r={r} fill="none" />
      <circle cx={-9} cy={-6} r={3} fill={warna} stroke="none" />
      <circle cx={9} cy={-6} r={3} fill={warna} stroke="none" />
      <ellipse cx={0} cy={8} rx={8} ry={mulut} fill={warna} stroke="none" opacity={0.95} />
      {aktif ? <circle cx={0} cy={0} r={r + 12} stroke={warna} strokeWidth={3} opacity={0.5} /> : null}
      <text
        x={0}
        y={depan ? 132 : 118}
        textAnchor="middle"
        fontSize={22}
        fill="#9fb3d1"
        stroke="none"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {nama}
      </text>
    </g>
  );
};

const AdeganView: React.FC<{a: Adegan; i: number; total: number; foto?: string}> = ({a, i, total, foto}) => {
  const f = useCurrentFrame();
  const masuk = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const naik = interpolate(f, [0, 18], [30, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const zoom = interpolate(f, [0, 240], [1.02, 1.1], {extrapolateRight: 'clamp'});
  const pembicara = i % 5;
  const kursi = [
    {x: 540, y: 980, depan: false},
    {x: 235, y: 1060, depan: false},
    {x: 845, y: 1060, depan: false},
    {x: 350, y: 1210, depan: true},
    {x: 730, y: 1210, depan: true},
  ];

  return (
    <AbsoluteFill style={{backgroundColor: '#0b1220'}}>
      <AbsoluteFill
        style={{background: 'radial-gradient(circle at 50% 40%, #1d2d4d 0%, #0b1220 62%, #070d18 100%)'}}
      />
      <AbsoluteFill
        style={{
          opacity: 0.14,
          backgroundImage:
            'linear-gradient(#ffffff11 1px, transparent 1px), linear-gradient(90deg, #ffffff11 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {foto ? (
        <div
          style={{
            position: 'absolute',
            top: 110,
            left: '50%',
            transform: `translateX(-50%) scale(${interpolate(masuk, [0, 1], [0.92, 1])})`,
            width: 320,
            height: 390,
            borderRadius: 26,
            overflow: 'hidden',
            border: '5px solid #ffffff22',
            boxShadow: '0 26px 60px #0008',
            opacity: masuk,
          }}
        >
          <Img
            src={staticFile(foto)}
            style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}}
          />
        </div>
      ) : null}

      <div
        style={{
          position: 'absolute',
          top: foto ? 530 : 120,
          width: '100%',
          textAlign: 'center',
          color: '#9fb3d1',
          fontSize: 28,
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
          top: foto ? 568 : 160,
          width: '100%',
          textAlign: 'center',
          color: '#ffffff',
          fontSize: 48,
          fontWeight: 800,
          fontFamily: 'Inter, system-ui, sans-serif',
          transform: `translateY(${naik}px)`,
          opacity: masuk,
          padding: '0 60px',
        }}
      >
        {a.judul}
      </div>

      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <ellipse cx={540} cy={1160} rx={360} ry={126} fill="#16233d" stroke="#2c4468" strokeWidth={7} />
        <ellipse cx={540} cy={1140} rx={360} ry={126} fill="#1d2f4f" stroke="#3a5a86" strokeWidth={5} />
        <ellipse cx={540} cy={1155} rx={130} ry={44} fill="#22375c" opacity={0.9} />
        {kursi.map((s, k) =>
          s.depan ? null : (
            <Stickman
              key={k}
              x={s.x}
              y={s.y}
              warna={WARNA[k]}
              nama={inisial(NAMA[k])}
              aktif={k === pembicara}
              f={f}
            />
          ),
        )}
      </svg>

      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          bottom: 300,
          padding: '34px 38px',
          borderRadius: 34,
          background: 'linear-gradient(160deg, #ffffff 0%, #e8f0ff 100%)',
          color: '#0b1220',
          fontSize: 48,
          lineHeight: 1.25,
          fontWeight: 700,
          fontFamily: 'Inter, system-ui, sans-serif',
          transform: `translateY(${naik}px)`,
          opacity: masuk,
          boxShadow: '0 24px 60px #0006',
        }}
      >
        {a.narasi}
      </div>

      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {kursi.map((s, k) =>
          s.depan ? (
            <Stickman
              key={k}
              x={s.x}
              y={s.y}
              warna={WARNA[k]}
              nama={inisial(NAMA[k])}
              aktif={k === pembicara}
              f={f}
              depan
            />
          ) : null,
        )}
      </svg>

      <div style={{position: 'absolute', bottom: 140, width: '100%', display: 'flex', justifyContent: 'center', gap: 16}}>
        {Array.from({length: total}).map((_, k) => (
          <div
            key={k}
            style={{width: k === i ? 56 : 18, height: 18, borderRadius: 12, background: k === i ? '#f4c95d' : '#33425f'}}
          />
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 80,
          width: '100%',
          textAlign: 'center',
          color: '#7f93b0',
          fontSize: 28,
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
        const fotoArr = Array.isArray(a.fotoBesar) ? a.fotoBesar : a.fotoBesar ? [a.fotoBesar] : [];
        const foto = fotoArr.length ? fotoArr[i % fotoArr.length] : undefined;
        const node = (
          <Sequence key={i} from={dari} durationInFrames={d}>
            <AdeganView a={a} i={i} total={episode.adegan.length} foto={foto} />
          </Sequence>
        );
        dari += d;
        return node;
      })}
    </AbsoluteFill>
  );
};
