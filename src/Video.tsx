import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {Adegan, Props} from './types';

export const PAD = 12; // jeda kecil di akhir tiap adegan (frame)

const FONT = '"Inter","Noto Sans","Segoe UI",system-ui,sans-serif';
const EMOJI = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* ---------- latar gelap berpendar ---------- */
const Bg: React.FC<{warna: string}> = ({warna}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{background: `radial-gradient(circle at 50% 24%, ${warna}33 0%, #0B1A33 40%, #050A16 82%)`}}
    >
      {Array.from({length: 16}).map((_, i) => {
        const x = (i * 197) % 1080;
        const y = 1920 - ((f * (0.5 + (i % 5) * 0.25) * 2 + i * 260) % 2100) + 80;
        const s = 8 + (i % 4) * 5;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: '50%',
              background: warna,
              opacity: 0.12 + 0.05 * (i % 4),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- nama channel + progress bar ---------- */
const Header: React.FC<{channel: string; warna: string; total: number}> = ({channel, warna, total}) => {
  const f = useCurrentFrame();
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 0,
          right: 0,
          textAlign: 'center',
          color: '#8FA3C2',
          fontFamily: FONT,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 6,
        }}
      >
        {channel}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 122,
          left: 70,
          right: 70,
          height: 10,
          borderRadius: 5,
          background: 'rgba(255,255,255,0.14)',
          overflow: 'hidden',
        }}
      >
        <div style={{width: `${Math.min(1, f / total) * 100}%`, height: '100%', background: warna}} />
      </div>
    </>
  );
};

/* ---------- ukuran huruf mengikuti panjang kata inti ---------- */
const ukuran = (s: string) => {
  const n = s.length;
  if (n <= 8) return 158;
  if (n <= 12) return 132;
  if (n <= 17) return 106;
  if (n <= 23) return 86;
  return 72;
};
// batasi supaya satu baris tidak pernah melebar keluar layar (huruf besar ±0,60 x ukuran)
const pas = (s: string, base: number) => Math.min(base, Math.floor(1010 / Math.max(1, s.length * 0.6)));

/* ---------- kata inti: baris pertama paling besar (kuning), sisanya putih ---------- */
const Inti: React.FC<{baris: string[]; f: number; fps: number; pop: boolean}> = ({baris, f, fps, pop}) => (
  <div
    style={{
      position: 'absolute',
      top: 1150,
      left: 40,
      right: 40,
      height: 470,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      textAlign: 'center',
    }}
  >
    {baris.map((b, i) => {
      const s = pop ? Math.min(spring({frame: f - i * 3, fps, config: {damping: 11, stiffness: 210}}), 1.06) : 1;
      const size = i === 0 ? pas(b, ukuran(b)) : pas(b, Math.min(ukuran(b), 88));
      return (
        <div
          key={i}
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 1.04,
            letterSpacing: 1,
            textTransform: 'uppercase',
            color: i === 0 ? '#FFD21F' : '#FFFFFF',
            textShadow: '0 8px 28px rgba(0,0,0,0.7), 0 2px 0 rgba(0,0,0,0.5)',
            transform: `scale(${0.86 + 0.14 * s})`,
            transformOrigin: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          {b.toUpperCase()}
        </div>
      );
    })}
  </div>
);

/* ---------- satu adegan ---------- */
const Scene: React.FC<{a: Adegan; idx: number; warna: string; d: number; judulThumb?: string}> = ({
  a,
  idx,
  warna,
  d,
  judulThumb,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  // transisi antar adegan: fade + geser halus. Adegan pertama penuh sejak frame 0.
  const masuk = interpolate(f, [0, 7], [0, 1], clamp);
  const keluar = interpolate(f, [d - 7, d], [1, 0], clamp);
  const o = idx === 0 ? 1 : Math.min(masuk, keluar);
  const geser = idx === 0 ? 0 : (1 - masuk) * 24;

  // zoom foto pelan; adegan pertama ditahan dulu 1 detik (30 frame)
  const mulaiZoom = idx === 0 ? 30 : 0;
  const prog = interpolate(f, [mulaiZoom, Math.max(d, mulaiZoom + 1)], [0, 1], clamp);
  const zoom = 1 + 0.07 * prog;

  const fotos = React.useMemo(() => {
    const v = a.fotoBesar;
    if (!v) return [] as string[];
    return (Array.isArray(v) ? v : [v]).filter(Boolean);
  }, [a.fotoBesar]);
  const src = fotos.length ? fotos[idx % fotos.length] : null;

  const baris =
    idx === 0 && judulThumb
      ? [judulThumb, ...(a.inti ?? [])]
      : a.inti && a.inti.length
        ? a.inti
        : [a.judul];
  const pop = idx !== 0;

  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{transform: `translateY(${geser}px)`}}>
        {src ? (
          <div
            style={{
              position: 'absolute',
              top: 250,
              left: 100,
              width: 880,
              height: 870,
              borderRadius: 44,
              overflow: 'hidden',
              border: '8px solid rgba(255,255,255,0.95)',
              boxShadow: '0 26px 70px rgba(0,0,0,0.7)',
              background: '#000',
            }}
          >
            <Img
              src={staticFile(src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${zoom})`,
                transformOrigin: 'center',
              }}
            />
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              top: 330,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: EMOJI,
              fontSize: 300,
              lineHeight: 1,
              filter: `drop-shadow(0 0 60px ${warna}AA)`,
            }}
          >
            {a.emoji}
          </div>
        )}

        <Inti baris={baris} f={f} fps={fps} pop={pop} />

        {a.sumber ? (
          <div
            style={{
              position: 'absolute',
              top: 1660,
              left: 40,
              right: 40,
              display: 'flex',
              justifyContent: 'center',
              opacity: interpolate(f, [8, 22], [0, 1], clamp),
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 24px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.07)',
                border: '2px solid rgba(255,255,255,0.16)',
                fontFamily: FONT,
                fontSize: 30,
                fontWeight: 700,
                color: '#C7D6EE',
              }}
            >
              <span style={{color: warna, fontWeight: 900}}>✓</span>
              {a.sumber}
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- video utama ---------- */
export const Video: React.FC<Props> = ({episode, durasi}) => {
  const d = durasi ?? episode.adegan.map(() => 180);
  const total = d.reduce((x, y) => x + y, 0);
  let start = 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#050A16'}}>
      <Bg warna={episode.warna} />
      {episode.adegan.map((a, i) => {
        const from = start;
        start += d[i];
        return (
          <Sequence key={i} from={from} durationInFrames={d[i]}>
            <Scene a={a} idx={i} warna={episode.warna} d={d[i]} judulThumb={episode.judulThumb} />
            {a.audio ? <Audio src={staticFile(a.audio)} /> : null}
          </Sequence>
        );
      })}
      <Header channel={episode.channel} warna={episode.warna} total={total} />
    </AbsoluteFill>
  );
};
