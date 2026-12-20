import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {Adegan, Props} from './types';
import {Pembicara} from './Pembicara';

export const PAD = 15; // jeda kecil di akhir tiap adegan (frame)

const FONT = '"Inter","Noto Sans","Segoe UI",system-ui,sans-serif';
const EMOJI = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const fmt = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/* ---------- latar bergerak ---------- */
const Bg: React.FC<{warna: string; tema?: 'dark' | 'light'}> = ({warna, tema = 'dark'}) => {
  const f = useCurrentFrame();
  const isLight = tema === 'light';
  return (
    <AbsoluteFill
      style={{
        background: isLight
          ? `radial-gradient(circle at 50% 28%, ${warna}33 0%, #F3F6FF 38%, #E6EDFF 80%)`
          : `radial-gradient(circle at 50% 28%, ${warna}33 0%, #0B1A33 38%, #060C1A 80%)`,
      }}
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

const Header: React.FC<{channel: string; warna: string; total: number; tema?: 'dark' | 'light'}> = ({channel, warna, total, tema = 'dark'}) => {
  const f = useCurrentFrame();
  const isLight = tema === 'light';
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 60,
          left: 0,
          right: 0,
          textAlign: 'center',
          color: isLight ? '#334155' : '#8FA3C2',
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
          top: 125,
          left: 70,
          right: 70,
          height: 10,
          borderRadius: 5,
          background: 'rgba(255,255,255,0.14)',
          overflow: 'hidden',
        }}
      >
        <div style={{width: `${(f / total) * 100}%`, height: '100%', background: warna}} />
      </div>
    </>
  );
};

/* ---------- teks karaoke ---------- */
const chunkify = (text: string): string[] => {
  const out: string[] = [];
  let cur: string[] = [];
  for (const w of text.split(/\s+/).filter(Boolean)) {
    cur.push(w);
    // max 6 kata per tampilan
    if (/[,.;?!]$/.test(w) || cur.length >= 6) {
      out.push(cur.join(' '));
      cur = [];
    }
  }
  if (cur.length) out.push(cur.join(' '));
  return out;
};

const Karaoke: React.FC<{text: string; talkEnd: number; warna: string}> = ({text, talkEnd, warna}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const chunks = React.useMemo(() => chunkify(text), [text]);
  const w = chunks.map((c) => c.length + 5);
  const total = w.reduce((a, b) => a + b, 0);
  const t = Math.min(f / talkEnd, 0.9999) * total;
  let acc = 0;
  let idx = chunks.length - 1;
  for (let i = 0; i < chunks.length; i++) {
    if (t < acc + w[i]) {
      idx = i;
      break;
    }
    acc += w[i];
  }
  const startW = w.slice(0, idx).reduce((s, x) => s + x, 0);
  const startF = (startW / total) * talkEnd;
  const pop = spring({frame: f - startF, fps, config: {damping: 12, stiffness: 220}});
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: 1320,
        height: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div style={{transform: `scale(${0.82 + 0.18 * Math.min(pop, 1.12)})`, lineHeight: 1.25}}>
        <span
          style={{
            fontFamily: FONT,
            fontSize: 84,
            fontWeight: 900,
            color: '#0B1A33',
            background: warna,
            padding: '2px 24px',
            borderRadius: 26,
            boxDecorationBreak: 'clone',
            WebkitBoxDecorationBreak: 'clone',
          }}
        >
          {chunks[idx]}
        </span>
      </div>
    </div>
  );
};

/* avatar bulat kecil di kanan atas, berganti tiap adegan */
const Avatar: React.FC<{src: string}> = ({src}) => (
  <div
    style={{
      position: 'absolute',
      top: 150,
      right: 26,
      width: 176,
      height: 176,
      borderRadius: 999,
      overflow: 'hidden',
      border: '6px solid rgba(255,255,255,0.92)',
      boxShadow: '0 10px 30px rgba(0,0,0,0.55)',
    }}
  >
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);

/* ---------- satu adegan ---------- */
const Scene: React.FC<{a: Adegan; nomor: number; warna: string; d: number; foto?: string | null; tema?: 'dark' | 'light'}> = ({a, nomor, warna, d, foto, tema = 'dark'}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const isLight = tema === 'light';
  const talkEnd = d - PAD;
  const showLast = f >= durationInFrames - fps * 2;

  const t = Math.min(f / talkEnd, 1);
  const o = interpolate(f, [0, 5, d - 5, d], [0, 1, 1, 0], clamp);
  const pop = Math.min(spring({frame: f, fps, config: {damping: 10, stiffness: 120}}), 1.15);
  const float = Math.sin(f / 9) * 10;
  const ti = interpolate(f, [8, 22], [0, 1], clamp);

  const angkaNum = a.angka && /^[\d.]+$/.test(a.angka) ? parseInt(a.angka.replace(/\./g, ''), 10) : null;
  const prog = interpolate(f, [4, 45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const angkaText = angkaNum !== null ? fmt(angkaNum * prog) : a.angka;

  const alur = a.alur ?? [];
  const nodeSize = alur.length > 5 ? 110 : 130;
  const aktif = Math.min(alur.length - 1, Math.floor(Math.min(t * 1.15, 0.999) * alur.length));

  // kartu foto besar: dukung satu foto atau beberapa foto yang berganti tiap segmen
  const fotoBesarList = React.useMemo(() => {
    const v = a.fotoBesar;
    if (!v) return [] as string[];
    return (Array.isArray(v) ? v : [v]).filter(Boolean);
  }, [a.fotoBesar]);
  const nb = fotoBesarList.length;
  const segB = nb > 0 ? Math.max(1, Math.floor(talkEnd / nb)) : talkEnd;
  const idxB = nb > 0 ? Math.min(nb - 1, Math.floor(f / segB)) : 0;
  const segFrame = f - idxB * segB;
  const opB = interpolate(segFrame, [0, 7], [0, 1], clamp);

  return (
    <AbsoluteFill style={{opacity: o}}>
      {foto && !a.fotoKiri && !a.fotoBesar ? <Avatar src={foto} /> : null}
      {a.video?.full ? (
        <>
          <AbsoluteFill>
            <OffthreadVideo
              src={staticFile(a.video.src)}
              startFrom={Math.round((a.video.mulai ?? 0) * fps)}
              muted
              style={{width: '100%', height: '100%', objectFit: 'cover'}}
            />
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(180deg, rgba(6,12,26,0.72) 0%, rgba(6,12,26,0.05) 26%, rgba(6,12,26,0.25) 70%, rgba(6,12,26,0.88) 100%)',
            }}
          />
        </>
      ) : null}
      {a.tipe === 'langkah' && (
        <div
          style={{
            position: 'absolute',
            top: 128,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: FONT,
            fontSize: 38,
            fontWeight: 900,
            letterSpacing: 8,
            color: warna,
          }}
        >
          LANGKAH {nomor}
        </div>
      )}

      {/* potongan video arsip asli: bibir dan tangan benar-benar bergerak */}
      {a.video && !a.video.full ? (
        <div
          style={{
            position: 'absolute',
            top: 236,
            left: 40,
            right: 40,
            height: 506,
            borderRadius: 28,
            overflow: 'hidden',
            border: '5px solid rgba(255,255,255,0.9)',
            boxShadow: '0 14px 38px rgba(0,0,0,0.6)',
            background: '#000',
            transform: `scale(${0.94 + 0.06 * pop})`,
          }}
        >
          <OffthreadVideo
            src={staticFile(a.video.src)}
            startFrom={Math.round((a.video.mulai ?? 0) * fps)}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
          {a.video.label ? (
            <div
              style={{
                position: 'absolute',
                left: 0,
                bottom: 0,
                padding: '8px 22px',
                background: 'rgba(6,12,26,0.82)',
                color: '#E8F0FF',
                fontFamily: FONT,
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: 1,
                borderTopRightRadius: 14,
              }}
            >
              {a.video.label}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* perbandingan dua foto: kartu seperti kalender, kiri vs kanan */}
      {a.fotoKiri && a.fotoKanan ? (
        <div
          style={{
            position: 'absolute',
            top: 250,
            left: 40,
            right: 40,
            height: 480,
            display: 'flex',
            gap: 24,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {[
            {src: a.fotoKiri, label: a.labelKiri, nilai: a.angkaKiri},
            {src: a.fotoKanan, label: a.labelKanan, nilai: a.angkaKanan},
          ].map((k, i) => (
            <div key={i} style={{width: 420}}>
              <div
                style={{
                  width: '100%',
                  height: 380,
                  borderRadius: 28,
                  overflow: 'hidden',
                  border: '6px solid rgba(255,255,255,0.9)',
                  boxShadow: '0 12px 34px rgba(0,0,0,0.55)',
                }}
              >
                <Img src={staticFile(k.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              </div>
              <div
                style={{
                  marginTop: 14,
                  textAlign: 'center',
                  fontFamily: FONT,
                  fontSize: 40,
                  fontWeight: 900,
                  color: '#E8F0FF',
                }}
              >
                {k.label}
              </div>
              <div
                style={{
                  textAlign: 'center',
                  fontFamily: FONT,
                  fontSize: 46,
                  fontWeight: 900,
                  color: warna,
                }}
              >
                {k.nilai}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* kartu foto satu tokoh: ukuran kalender, di tengah layar (bisa berganti foto) */}
      {fotoBesarList.length > 0 ? (
        <div
          style={{
            position: 'absolute',
            top: 225,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `scale(${0.92 + 0.08 * pop})`,
            opacity: interpolate(f, [0, 8], [0, 1], clamp),
          }}
        >
          <div
            style={{
              width: 420,
              height: 380,
              borderRadius: 28,
              overflow: 'hidden',
              border: '6px solid rgba(255,255,255,0.9)',
              boxShadow: '0 14px 38px rgba(0,0,0,0.6)',
            }}
          >
            <Img
              key={fotoBesarList[idxB]}
              src={staticFile(fotoBesarList[idxB])}
              style={{width: '100%', height: '100%', objectFit: 'cover', opacity: opB}}
            />
          </div>
          {a.labelBesar ? (
            <div style={{marginTop: 12, fontFamily: FONT, fontSize: 40, fontWeight: 900, color: '#E8F0FF', letterSpacing: 1}}>
              {a.labelBesar}
            </div>
          ) : null}
          {a.nilaiBesar ? (
            <div style={{fontFamily: FONT, fontSize: 54, fontWeight: 900, color: warna, lineHeight: 1.1}}>
              {a.nilaiBesar}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* gambar utama: emoji besar atau angka besar */}
      <div
        style={{
          position: 'absolute',
          top: 250,
          left: 0,
          right: 0,
          height: 480,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: a.fotoKiri || a.fotoBesar || a.video ? 0 : 1,
        }}
      >
        {angkaText ? (
          <>
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: angkaText.length > 7 ? 150 : 210,
                color: warna,
                lineHeight: 1,
                transform: `scale(${0.7 + 0.3 * pop})`,
              }}
            >
              {angkaText}
            </div>
            {a.satuan && (
              <div style={{fontFamily: FONT, fontSize: 56, fontWeight: 800, color: isLight ? '#0B1A33' : '#fff', marginTop: 12}}>
                {a.satuan}
              </div>
            )}
          </>
        ) : (
          <div
            style={{
              fontFamily: EMOJI,
              fontSize: 300,
              lineHeight: 1,
              transform: `translateY(${float}px) scale(${0.4 + 0.6 * pop}) rotate(${(1 - Math.min(pop, 1)) * -20}deg)`,
              filter: `drop-shadow(0 0 60px ${warna}AA)`,
            }}
          >
            {a.emoji}
          </div>
        )}
      </div>

      {/* judul */}
      <div
        style={{
          position: 'absolute',
          top: 760,
          left: 60,
          right: 60,
          textAlign: 'center',
          fontFamily: FONT,
          fontSize: 76,
          fontWeight: 900,
          lineHeight: 1.1,
          color: isLight ? '#0B1A33' : '#fff',
          opacity: ti,
          display: a.video?.full ? 'none' : undefined,
          transform: `translateY(${(1 - ti) * 20}px)`,
        }}
      >
        {a.judul}
      </div>

      {/* alur emoji yang menyala berurutan */}
      {alur.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 985,
            left: 30,
            right: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {alur.map((e, k) => {
            const nyala = k <= aktif;
            const now = k === aktif;
            return (
              <React.Fragment key={k}>
                <div
                  style={{
                    width: nodeSize,
                    height: nodeSize,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: EMOJI,
                    fontSize: nodeSize * 0.58,
                    background: now ? `${warna}44` : isLight ? 'rgba(11,26,51,0.06)' : 'rgba(255,255,255,0.08)',
                    border: `4px solid ${now ? warna : isLight ? 'rgba(11,26,51,0.10)' : 'rgba(255,255,255,0.15)'}`,
                    opacity: nyala ? (now ? 1 : 0.55) : 0.15,
                    transform: `scale(${now ? 1.15 : 1})`,
                  }}
                >
                  {e}
                </div>
                {k < alur.length - 1 && (
                  <div style={{fontFamily: FONT, fontSize: 44, fontWeight: 900, color: warna, opacity: nyala ? 1 : 0.15}}>
                    ›
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* perumpamaan */}
      {a.analogi && (
        <div
          style={{
            position: 'absolute',
            top: alur.length ? 1140 : 1000,
            left: 70,
            right: 70,
            padding: '20px 30px',
            borderRadius: 30,
            background: 'rgba(255,255,255,0.08)',
            border: `3px solid ${warna}66`,
            fontFamily: FONT,
            fontSize: 38,
            lineHeight: 1.3,
            color: '#E8F0FF',
            textAlign: 'center',
            opacity: interpolate(f, [talkEnd * 0.3, talkEnd * 0.3 + 14], [0, 1], clamp),
          }}
        >
          💭 {a.analogi}
        </div>
      )}

      {/* tombol follow di penutup: cuma muncul di 2 detik terakhir */}
      {a.tipe === 'penutup' && showLast && (
        <div
          style={{
            position: 'absolute',
            bottom: 140,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${1 + 0.06 * Math.sin(f / 4)})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT,
              fontSize: 58,
              fontWeight: 900,
              background: warna,
              color: '#0B1A33',
              padding: '18px 44px',
              borderRadius: 80,
              boxShadow: '0 16px 44px rgba(0,0,0,0.18)',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              whiteSpace: 'nowrap',
            }}
          >
            {a.kataFollow ? (
              <span style={{fontWeight: 1000}}>{a.kataFollow}</span>
            ) : null}
            <span>+ FOLLOW</span>
          </div>
        </div>
      )}

      {/* karakter kartun: mulutnya bergerak mengikuti amplitudo suara */}
      {a.pembicara ? (
        <>
          <Pembicara
            amp={a.peran === 'cewe' ? a.mulut : undefined}
            warna={warna}
            peran="cewe"
            aktif={a.peran === 'cewe'}
          />
          <Pembicara
            amp={a.peran === 'cowok' ? a.mulut : undefined}
            warna={warna}
            peran="cowok"
            aktif={a.peran === 'cowok'}
          />
        </>
      ) : null}

      {/* cap sumber: bikin klaim bisa dilacak penonton */}
      {a.sumber ? (
        <div
          style={{
            position: 'absolute',
            top: 1540,
            left: 40,
            right: 40,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(f, [10, 24], [0, 1], clamp),
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 24px',
              borderRadius: 999,
              background: isLight ? 'rgba(11,26,51,0.05)' : 'rgba(255,255,255,0.07)',
              border: `2px solid ${isLight ? 'rgba(11,26,51,0.12)' : 'rgba(255,255,255,0.16)'}`,
              fontFamily: FONT,
              fontSize: 30,
              fontWeight: 700,
              color: isLight ? '#334155' : '#C7D6EE',
            }}
          >
            <span style={{color: warna, fontWeight: 900}}>✓</span>
            {a.sumber}
          </div>
        </div>
      ) : null}

      {/* karaoke subtitle: tampil untuk semua adegan, tapi sembunyikan jika penutup dengan kataFollow */}
      {a.video?.full ? null : a.tipe === 'penutup' && a.kataFollow && showLast ? null : (
        <Karaoke text={a.narasi} talkEnd={talkEnd} warna={warna} />
      )}
    </AbsoluteFill>
  );
};

/* ---------- video utama ---------- */
export const Video: React.FC<Props> = ({episode, durasi}) => {
  const d = durasi ?? episode.adegan.map(() => 180);
  const total = d.reduce((x, y) => x + y, 0);
  let start = 0;
  let langkah = 0;
  const isLight = episode.tema === 'light';
  return (
    <AbsoluteFill style={{backgroundColor: isLight ? '#F7FAFF' : '#060C1A'}}>
      <Bg warna={episode.warna} tema={isLight ? 'light' : 'dark'} />
      {episode.adegan.map((a, i) => {
        const from = start;
        start += d[i];
        const nomor = a.tipe === 'langkah' ? ++langkah : 0;
        return (
          <Sequence key={i} from={from} durationInFrames={d[i]}>
            <Scene
              a={a}
              nomor={nomor}
              warna={episode.warna}
              d={d[i]}
              foto={episode.foto && episode.foto.length ? episode.foto[i % episode.foto.length] : null}
              tema={isLight ? 'light' : 'dark'}
            />
            {a.audio ? <Audio src={staticFile(a.audio)} /> : null}
          </Sequence>
        );
      })}
      <Header channel={episode.channel} warna={episode.warna} total={total} tema={isLight ? 'light' : 'dark'} />
    </AbsoluteFill>
  );
};
