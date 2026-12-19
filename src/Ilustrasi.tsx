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
  nama?: string;
  aktif?: boolean;
  f: number;
  skala?: number;
  menunjuk?: boolean;
}> = ({x, y, warna, nama, aktif, f, skala = 1, menunjuk}) => {
  const bob = Math.sin((f + x) / 14) * (aktif ? 5 : 2.5);
  const ayun = aktif ? Math.sin(f / 7) * 0.5 : Math.sin((f + x) / 26) * 0.12;
  const mulut = aktif ? 4 + Math.abs(Math.sin(f / 5)) * 9 : 3;
  const r = 28;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${skala})`} stroke={warna} strokeWidth={8} strokeLinecap="round" fill="none">
      <line x1={0} y1={32} x2={0} y2={96} />
      <g transform={`translate(0,44) rotate(${(-20 + ayun * 57.3).toFixed(2)})`}>
        <line x1={0} y1={0} x2={-44} y2={24} />
      </g>
      <g transform={`translate(0,44) rotate(${(menunjuk ? 55 : 20 - ayun * 57.3).toFixed(2)})`}>
        <line x1={0} y1={0} x2={46} y2={menunjuk ? -34 : 24} />
      </g>
      <circle cx={0} cy={0} r={r} fill="#0b1220" />
      <circle cx={0} cy={0} r={r} fill="none" />
      <circle cx={-8} cy={-6} r={3} fill={warna} stroke="none" />
      <circle cx={8} cy={-6} r={3} fill={warna} stroke="none" />
      <ellipse cx={0} cy={8} rx={8} ry={mulut} fill={warna} stroke="none" opacity={0.95} />
      {aktif ? <circle cx={0} cy={0} r={r + 12} stroke={warna} strokeWidth={3} opacity={0.5} /> : null}
      {nama ? (
        <text x={0} y={128} textAnchor="middle" fontSize={22} fill="#9fb3d1" stroke="none" fontFamily="Inter, system-ui, sans-serif">
          {nama}
        </text>
      ) : null}
    </g>
  );
};

const Bingkai: React.FC<{children: React.ReactNode; i: number; total: number}> = ({children, i, total}) => {
  const f = useCurrentFrame();
  const bar = interpolate(f, [0, 150], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: '#0b1220'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #1d2d4d 0%, #0b1220 62%, #070d18 100%)'}} />
      <AbsoluteFill
        style={{
          opacity: 0.14,
          backgroundImage:
            'linear-gradient(#ffffff11 1px, transparent 1px), linear-gradient(90deg, #ffffff11 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      {/* partikel mengambang */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.5}}>
        {Array.from({length: 14}).map((_, k) => {
          const x = (k * 137) % 1000 + 40;
          const y = ((k * 211 + f * (1.2 + (k % 3) * 0.6)) % 1900);
          const r = 3 + (k % 4) * 2;
          return <circle key={k} cx={x} cy={y} r={r} fill="#7aa2f7" opacity={0.25 + (k % 3) * 0.12} />;
        })}
      </svg>
      {/* progress bar atas */}
      <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: `${((i + bar) / total) * 100}%`, background: 'linear-gradient(90deg,#f4c95d,#7bd389)'}} />
      {children}
    </AbsoluteFill>
  );
};

const Foto: React.FC<{foto?: string; f: number; masuk: number}> = ({foto, f, masuk}) => {
  if (!foto) return null;
  const zoom = interpolate(f, [0, 240], [1.02, 1.1], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        top: 110,
        left: '50%',
        transform: `translateX(-50%) scale(${interpolate(masuk, [0, 1], [0.92, 1])})`,
        width: 300,
        height: 360,
        borderRadius: 26,
        overflow: 'hidden',
        border: '5px solid #ffffff22',
        boxShadow: '0 26px 60px #0008',
        opacity: masuk,
      }}
    >
      <Img src={staticFile(foto)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
    </div>
  );
};

const Balon: React.FC<{teks: string; naik: number; masuk: number; bottom?: number}> = ({teks, naik, masuk, bottom = 300}) => (
  <div
    style={{
      position: 'absolute',
      left: 70,
      right: 70,
      bottom,
      padding: '34px 38px',
      borderRadius: 34,
      background: 'linear-gradient(160deg, #ffffff 0%, #e8f0ff 100%)',
      color: '#0b1220',
      fontSize: 48,
      lineHeight: 1.25,
      fontWeight: 700,
      fontFamily: 'Inter, system-ui, sans-serif',
      transform: `translateY(${naik}px) rotate(-0.6deg)`,
      opacity: masuk,
      boxShadow: '0 24px 60px #0006',
    }}
  >
    {teks}
    <div
      style={{
        position: 'absolute',
        bottom: -20,
        left: 110,
        width: 42,
        height: 42,
        background: '#e8f0ff',
        transform: 'rotate(45deg)',
        borderRadius: 8,
      }}
    />
  </div>
);

const Judul: React.FC<{judul: string; emoji?: string; naik: number; masuk: number; top: number}> = ({judul, emoji, naik, masuk, top}) => (
  <>
    <div style={{position: 'absolute', top: top - 38, width: '100%', textAlign: 'center', color: '#9fb3d1', fontSize: 26, letterSpacing: 6, opacity: masuk, fontFamily: 'Inter, system-ui, sans-serif'}}>
      FAKTA UNIK
    </div>
    {emoji ? (
      <div
        style={{
          position: 'absolute',
          top: top + 70,
          right: 60,
          width: 78,
          height: 78,
          borderRadius: 24,
          background: '#ffffff14',
          border: '2px solid #ffffff22',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 40,
          transform: `scale(${interpolate(masuk, [0, 1], [0.4, 1])})`,
        }}
      >
        {emoji}
      </div>
    ) : null}
    <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', color: '#fff', fontSize: 46, fontWeight: 800, transform: `translateY(${naik}px)`, opacity: masuk, padding: '0 60px', fontFamily: 'Inter, system-ui, sans-serif'}}>
      {judul}
    </div>
  </>
);

const AdeganView: React.FC<{a: Adegan; i: number; total: number; foto?: string; gaya: string}> = ({
  a,
  i,
  total,
  foto,
  gaya,
}) => {
  const f = useCurrentFrame();
  const masuk = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const naik = interpolate(f, [0, 18], [30, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const pembicara = i % 5;

  return (
    <Bingkai i={i} total={total}>
      <Foto foto={foto} f={f} masuk={masuk} />
      <Judul judul={a.judul} emoji={a.emoji} naik={naik} masuk={masuk} top={foto ? 510 : 150} />

      {gaya === 'rapat' ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <ellipse cx={540} cy={1120} rx={340} ry={118} fill="#1d2f4f" stroke="#3a5a86" strokeWidth={5} />
          {[{x: 540, y: 940}, {x: 250, y: 1020}, {x: 830, y: 1020}, {x: 360, y: 1160}, {x: 720, y: 1160}].map((s, k) => (
            <Stickman key={k} x={s.x} y={s.y} warna={WARNA[k]} nama={inisial(NAMA[k])} aktif={k === pembicara} f={f} />
          ))}
        </svg>
      ) : null}

      {gaya === 'podium' ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={400} y={980} width={280} height={210} rx={18} fill="#1d2f4f" stroke="#3a5a86" strokeWidth={5} />
          <rect x={455} y={930} width={170} height={60} rx={10} fill="#22375c" stroke="#4a6ea0" strokeWidth={3} />
          <Stickman x={540} y={830} warna={WARNA[0]} aktif f={f} skala={1.25} />
          <Stickman x={250} y={1060} warna={WARNA[1]} f={f} skala={0.9} />
          <Stickman x={830} y={1060} warna={WARNA[2]} f={f} skala={0.9} />
          <g stroke="#94a3b8" strokeWidth={6}>
            <line x1={470} y1={900} x2={610} y2={930} />
            <circle cx={470} cy={896} r={10} fill="#94a3b8" stroke="none" />
          </g>
        </svg>
      ) : null}

      {gaya === 'angka' ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {[
            {x: 250, h: 220, c: '#f4c95d'},
            {x: 430, h: 340, c: '#7bd389'},
            {x: 610, h: 460, c: '#7aa2f7'},
            {x: 790, h: 300, c: '#f78c6c'},
          ].map((b, k) => {
            const naikBar = interpolate(f, [k * 4, k * 4 + 20], [0, b.h], {extrapolateRight: 'clamp'});
            return <rect key={k} x={b.x} y={1250 - naikBar} width={110} height={naikBar} rx={12} fill={b.c} opacity={0.9} />;
          })}
          <line x1={200} y1={1250} x2={900} y2={1250} stroke="#3a5a86" strokeWidth={6} />
          <Stickman x={860} y={760} warna={WARNA[4]} f={f} menunjuk skala={1.1} aktif />
          <text x={540} y={1380} textAnchor="middle" fontSize={a.angka ? 78 : 26} fontWeight={800} fill="#ffffff" fontFamily="Inter, system-ui, sans-serif">
            {a.angka || a.satuan || ''}
          </text>
        </svg>
      ) : null}

      <Balon teks={a.narasi} naik={naik} masuk={masuk} />

      <div style={{position: 'absolute', bottom: 140, width: '100%', display: 'flex', justifyContent: 'center', gap: 16}}>
        {Array.from({length: total}).map((_, k) => (
          <div key={k} style={{width: k === i ? 56 : 18, height: 18, borderRadius: 12, background: k === i ? '#f4c95d' : '#33425f'}} />
        ))}
      </div>
      <div style={{position: 'absolute', bottom: 80, width: '100%', textAlign: 'center', color: '#7f93b0', fontSize: 26, fontFamily: 'Inter, system-ui, sans-serif'}}>
        {a.sumber || ''}
      </div>
      {a.audio ? <Audio src={staticFile(a.audio)} /> : null}
    </Bingkai>
  );
};

export const Ilustrasi: React.FC<Props> = ({episode, durasi}) => {
  const frames = durasi ?? episode.adegan.map(() => 150);
  const gaya = (episode as unknown as {gaya?: string}).gaya || 'rapat';
  let dari = 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#0b1220'}}>
      {episode.adegan.map((a, i) => {
        const d = frames[i] ?? 150;
        const fotoArr = Array.isArray(a.fotoBesar) ? a.fotoBesar : a.fotoBesar ? [a.fotoBesar] : [];
        const foto = fotoArr.length ? fotoArr[i % fotoArr.length] : undefined;
        const node = (
          <Sequence key={i} from={dari} durationInFrames={d}>
            <AdeganView a={a} i={i} total={episode.adegan.length} foto={foto} gaya={gaya} />
          </Sequence>
        );
        dari += d;
        return node;
      })}
    </AbsoluteFill>
  );
};
