export type Adegan = {
  /** hook = pembuka, langkah = satu tahap, fakta = angka/fakta besar, penutup = ajakan follow */
  tipe: 'hook' | 'langkah' | 'fakta' | 'penutup';
  emoji: string;
  /** judul pendek di layar */
  judul: string;
  /** kalimat yang diucapkan (juga jadi teks karaoke) */
  narasi: string;
  /** suara override per-adegan (untuk duet cewe-cowok) */
  suara?: string;
  /** kecepatan override per-adegan (mis. "+5%" / "-5%") */
  kecepatan?: string;
  /** posisi karakter kartun (untuk duet) */
  peran?: 'cewe' | 'cowok';
  /** angka besar (hanya digit dan titik ribuan = dihitung naik). Contoh "500.000" */
  angka?: string;
  satuan?: string;
  /** deretan emoji yang menyala berurutan sesuai narasi */
  alur?: string[];
  /** perumpamaan sehari-hari, maks ±85 huruf */
  analogi?: string;
  /** perbandingan dua tokoh: kartu foto kiri & kanan (path di public/) + label + nilai */
  fotoKiri?: string;
  fotoKanan?: string;
  labelKiri?: string;
  labelKanan?: string;
  angkaKiri?: string;
  angkaKanan?: string;
  /** kartu foto satu tokoh ukuran kalender, di tengah layar.
   *  Boleh array (mis. 3-4 pose berbeda) — foto berganti bergiliran selama adegan berjalan. */
  fotoBesar?: string | string[];
  labelBesar?: string;
  nilaiBesar?: string;
  /** diisi otomatis oleh scripts/build.mjs */
  audio?: string | null;
  /** baris sumber yang tampil di layar, mis. "Kompas.com · 7 Des 2026" */
  sumber?: string;
  /** teks pendek khusus untuk overlay "kata + follow" di detik terakhir */
  kataFollow?: string;
  /** tampilkan karakter kartun yang mulutnya bergerak */
  pembicara?: boolean;
  /** amplitudo suara 0..1 per frame (dihitung dari audio asli) */
  mulut?: number[];
  /** potongan video asli (arsip) di kartu atas; path di public/ */
  video?: {src: string; mulai?: number; label?: string; full?: boolean};
};

export type Episode = {
  id?: string;
  judul: string;
  channel: string;
  /** suara gratis edge-tts: id-ID-ArdiNeural (pria) atau id-ID-GadisNeural (wanita) */
  suara?: string;
  kecepatan?: string;
  /** voice_id ElevenLabs (dipakai kalau kunci API tersedia) */
  suaraEl?: string;
  modelEl?: string;
  /** gaya musik: ceria | tenang | misteri | energik | tanpa, atau nama file di public/musik/ */
  musik?: string;
  /** diisi otomatis oleh scripts/build.mjs */
  musikFile?: string | null;
  volumeMusik?: number;
  /** warna utama, format #RRGGBB */
  warna: string;
  /** foto kecil berputar di sudut atas (path di public/, mis. "foto/p1.jpg"); berganti tiap adegan */
  foto?: string[];
  /** gaya ilustrasi: rapat (meja bundar), podium (pidato), angka (statistik) */
  gaya?: 'rapat' | 'podium' | 'angka';
  /** tema background */
  tema?: 'dark' | 'light';
  adegan: Adegan[];
};

export type Props = {
  episode: Episode;
  durasi?: number[];
};
