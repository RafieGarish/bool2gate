# PRD — Logic Gates Maker

> Aplikasi web yang mengubah fungsi logika (aljabar Boolean) menjadi diagram gerbang logika secara otomatis.

| Item | Keterangan |
|---|---|
| **Nama produk** | Logic Gates Maker (nama kerja) |
| **Versi dokumen** | 1.1 (Draft) — pertanyaan terbuka sudah diputuskan, lihat §15 |
| **Tanggal** | 11 Desember 2026 |
| **Platform** | Web (responsif: desktop, tablet, mobile) |
| **Tech stack utama** | Next.js 16.x (App Router), React 19.2, TypeScript, Tailwind CSS |
| **Referensi domain** | Materi "Logika Biner, Gerbang Logika dan Fungsi Logika (Bagian 1)" — Logika Informatika, Fakultas Ilmu Komputer, Universitas AMIKOM Yogyakarta |

---

## 1. Ringkasan Eksekutif

Pada materi kuliah Logika Informatika, mahasiswa diminta mengerjakan dua jenis latihan:

1. **Gerbang → fungsi** (Latihan 1–3): membaca diagram gerbang lalu menuliskan fungsi logikanya.
2. **Fungsi → gerbang** (Latihan 4–5): menggambar rangkaian gerbang dari fungsi seperti `Q = A(B'C' + BC)` dengan cara memecah ekspresi per kurung.

Saat ini arah ke-2 dikerjakan manual (digambar tangan atau lewat tools umum seperti PowerPoint), lambat dan rawan salah. **Logic Gates Maker** mengotomatiskannya: pengguna mengetik fungsi Boolean, aplikasi langsung menggambar diagram gerbang logika dengan simbol standar (AND, OR, NOT, dst.) seperti pada slide, lengkap dengan tabel kebenaran dan langkah pemecahan ekspresi.

## 2. Latar Belakang & Masalah

| Masalah | Dampak |
|---|---|
| Menggambar rangkaian dari fungsi memakan waktu dan mudah keliru (jumlah gerbang, percabangan input, posisi NOT). | Mahasiswa sulit memverifikasi jawaban sendiri; dosen/asisten sulit membuat contoh soal. |
| Tools simulator yang ada (Logisim, CircuitVerse, dll.) mengharuskan menyusun gerbang manual, bukan menerima ekspresi. | Kurva belajar tinggi untuk tujuan sederhana. |
| Tools online yang menerima ekspresi umumnya hanya berbahasa Inggris dan tidak menjelaskan langkah pemecahan. | Kurang cocok untuk konteks belajar di kelas. |

## 3. Tujuan, Non-Tujuan, dan Metrik

### 3.1 Tujuan
- **G1.** Mengonversi ekspresi Boolean valid menjadi diagram gerbang logika yang benar dan mudah dibaca, dalam waktu < 200 ms.
- **G2.** Mendukung notasi yang dipakai di materi: `.`, `+`, `'`, garis atas, dan juga notasi logika proposisional (`∧ ∨ ¬`).
- **G3.** Membantu pembelajaran: menampilkan langkah pemecahan ekspresi dan tabel kebenaran.
- **G4.** Hasil dapat diekspor (SVG/PNG) dan dibagikan lewat tautan tanpa login.

### 3.2 Non-Tujuan (v1)
- Bukan simulator rangkaian interaktif (toggle input, animasi sinyal) — kandidat v2.
- Bukan alat optimasi/penyederhanaan Boolean penuh (K-Map, Quine–McCluskey) — hanya opsional minimal.
- Tidak ada akun pengguna, database, atau backend — seluruh pemrosesan client-side.
- Arah kebalikan (gambar rangkaian → fungsi) tidak termasuk v1 (lihat Roadmap).

### 3.3 Metrik Keberhasilan
| Metrik | Target |
|---|---|
| Akurasi konversi pada korpus uji (≥ 100 ekspresi, termasuk contoh dari materi) | 100% ekuivalen secara tabel kebenaran |
| Waktu dari ketikan terakhir hingga diagram tampil (ekspresi ≤ 8 variabel, ≤ 30 gerbang) | p95 < 200 ms |
| Lighthouse Performance / Accessibility / Best Practices (mobile) | ≥ 90 / ≥ 95 / ≥ 95 |
| Pengguna berhasil membuat diagram pertama tanpa membaca panduan | ≥ 85% (uji usability 10 mahasiswa) |
| Kepuasan mahasiswa/dosen uji coba (skala 1–5) | ≥ 4,2 |

## 4. Target Pengguna

| Persona | Kebutuhan | Skenario utama |
|---|---|---|
| **Mahasiswa Informatika (utama)** | Mengecek jawaban latihan, memahami cara memecah ekspresi menjadi gerbang. | Mengetik `XY'Z+XY'Z'`, membandingkan dengan jawaban sendiri. |
| **Dosen / Asisten** | Membuat gambar soal dan pembahasan untuk slide. | Mengetik fungsi, ekspor SVG/PNG ke PowerPoint. |
| **Siswa SMK / pemula elektronika digital** | Memahami hubungan fungsi Boolean dengan IC 74xx. | Melihat daftar gerbang dan IC yang dibutuhkan. |

## 5. User Stories

| ID | Sebagai … | Saya ingin … | Agar … | Prioritas |
|---|---|---|---|---|
| US-01 | Mahasiswa | mengetik fungsi seperti `Q=A(B'C'+BC)` | langsung melihat rangkaian gerbangnya | P0 |
| US-02 | Mahasiswa | menulis perkalian tanpa operator (`XY'Z`) | sesuai notasi di materi | P0 |
| US-03 | Mahasiswa | melihat pesan error yang jelas saat ekspresi salah | tahu bagian mana yang harus diperbaiki | P0 |
| US-04 | Mahasiswa | melihat tabel kebenaran | memverifikasi keluaran rangkaian | P0 |
| US-05 | Mahasiswa | melihat langkah pemecahan ekspresi per kurung | memahami cara menyusun gerbang | P1 |
| US-06 | Dosen | mengekspor diagram sebagai SVG/PNG | memasukkannya ke slide | P0 |
| US-07 | Pengguna | membagikan tautan berisi fungsi saya | orang lain bisa membuka diagram yang sama | P1 |
| US-08 | Pengguna | memilih notasi tampilan (`+ .` / `∨ ∧` / overbar) | cocok dengan buku/dosen saya | P1 |
| US-09 | Pengguna | membatasi gerbang hanya 2 input | sesuai IC 7408/7432 | P1 |
| US-10 | Pengguna ponsel | memakai keyboard simbol di layar | mengetik `'`, `+`, `(` dengan mudah | P1 |
| US-11 | Pengguna | melihat daftar komponen/IC | memperkirakan kebutuhan hardware | P2 |
| US-12 | Pengguna | memakai gerbang NAND/NOR/XOR/XNOR | mencakup materi Bagian 2 | P1 |

## 6. Ruang Lingkup Fitur

### 6.1 MVP (v1.0) — P0
1. Editor ekspresi dengan live preview (debounce ~150 ms).
2. Parser ekspresi Boolean (operator AND, OR, NOT; kurung; AND implisit).
3. Konversi ekspresi → *netlist* gerbang → tata letak otomatis → render SVG.
4. Simbol gerbang standar bentuk distinctive (ANSI) seperti di slide: AND, OR, NOT.
5. Percabangan input dengan titik sambungan (junction dot).
6. Tabel kebenaran otomatis (≤ 6 variabel ditampilkan penuh; 7–8 variabel dengan scroll/virtualisasi).
7. Ekspor SVG dan PNG.
8. Contoh siap pakai (dari Latihan 1–5 pada materi).
9. Dark/light mode, UI Bahasa Indonesia.

### 6.2 v1.1 — P1
- Panel **Langkah Pemecahan** (breakdown per kurung seperti slide Latihan 4–5).
- Gerbang XOR, NAND, NOR, XNOR (opsional sebagai simbol langsung atau diurai ke AND/OR/NOT).
- Opsi: bagikan gerbang NOT per variabel, batasi 2 input, sembunyikan label gerbang, gabungkan NOT + AND/OR menjadi NAND/NOR (default mati).
- Pilihan notasi tampilan; keyboard simbol di layar.
- Tautan berbagi lewat URL query + gambar pratinjau Open Graph.
- Bahasa Inggris (i18n).

### 6.3 Backlog — P2
- Daftar komponen + pemetaan IC (7404, 7408, 7432, 7400, 7402, 7486).
- Mode **Simulasi**: toggle input 0/1 dan highlight jalur sinyal.
- Mode **Kebalikan**: rangkaian → fungsi (menjawab Latihan 1–3).
- Penyederhanaan Boolean (hukum aljabar, K-Map) dengan langkah.
- Simbol IEC (kotak persegi) dan ekspor PDF.

## 7. Spesifikasi Fungsional

### 7.1 Sintaks Input

**Variabel:** satu huruf `A–Z` (huruf kecil otomatis dinormalisasi ke kapital). Maksimum **8 variabel unik**. Konstanta `0` dan `1` diperbolehkan.

**Operator yang diterima (alias dinormalisasi ke bentuk internal):**

| Operasi | Alias input yang diterima | Catatan |
|---|---|---|
| NOT | `A'`  `A’`  `!A`  `~A`  `¬A`  `A̅` (overline Unicode) | `'` bersifat *postfix*; `!`, `~`, `¬` *prefix*. Apostrof tipografis `‘ ’` dinormalisasi ke `'`. |
| AND | `.`  `*`  `·`  `∧`  `&`  `AND`  **tanpa operator (implisit)** | Implisit berlaku antara: variabel–variabel, variabel–`(`, `)`–variabel, `)`–`(`, `'`–variabel, `'`–`(`. |
| OR | `+`  `∨`  `\|`  `OR` | |
| XOR | `⊕`  `^`  `XOR` | v1.1 |
| Kurung | `( )` (juga `[ ]`, `{ }`) | Harus seimbang. |
| Penetapan | `Q =` di awal bersifat opsional | Nama keluaran = huruf sebelum `=`; default `Q`. |

**Prioritas operator (tertinggi → terendah):** `NOT` › `AND` › `XOR` › `OR`.

**Contoh valid:** `Q=A(B'C'+BC)` · `XY'Z+XY'Z'` · `(B'+C).A` · `A ∧ ¬B ∨ C` · `!(A+B)`

### 7.2 Validasi & Pesan Error

| Kasus | Pesan (contoh) | Perilaku UI |
|---|---|---|
| Kurung tidak seimbang | "Kurung buka pada posisi 4 belum ditutup." | Sorot karakter bermasalah |
| Operator berurutan (`A++B`) | "Operator '+' tidak boleh berurutan (posisi 3)." | Sorot posisi |
| Operand hilang (`A+`) | "Ekspresi berakhir tanpa operand setelah '+'." | Sorot akhir input |
| Karakter tidak dikenal | "Karakter '#' tidak dikenal." | Sorot karakter |
| Variabel > 8 / gerbang > 50 | "Ekspresi terlalu besar (maks. 8 variabel / 50 gerbang)." | Diagram tidak dirender |
| Input kosong | — | Tampilkan contoh / empty state |

Error ditampilkan **inline** di bawah editor (`role="alert"`, `aria-live="polite"`), diagram terakhir yang valid tetap tampil (dikaburkan) agar tidak berkedip.

### 7.3 Pipeline Konversi

```
String input
   │  tokenize()        → Token[]            (normalisasi alias, deteksi AND implisit)
   ▼
   │  parse()           → Expr (AST)         (recursive descent / Pratt)
   ▼
   │  normalize()       → Expr n-ary         (ratakan AND/OR bersarang, tanpa penyederhanaan logika)
   ▼
   │  buildNetlist()    → Netlist            (gerbang + sambungan, opsi: share NOT, max-fan-in)
   ▼
   │  layout()          → Layout             (kolom per level, baris per barycenter, routing ortogonal)
   ▼
   │  <CircuitSvg/>     → SVG                (simbol gerbang, kabel, junction, label)
```

**Prinsip penting:** konversi bersifat **literal** — ekspresi **tidak disederhanakan** secara otomatis, agar diagram sama dengan yang diharapkan dosen. Contoh `A'C'AB' + ABC` (Latihan 3) harus digambar apa adanya, bukan disederhanakan menjadi `ABC`.

### 7.4 Aturan Pembentukan Netlist
1. Tiap literal `X'` menghasilkan satu gerbang **NOT**. Jika opsi *bagikan NOT* aktif (default), satu NOT per variabel dipakai ulang oleh semua gerbang yang membutuhkannya.
2. Perkalian dengan *n* faktor menghasilkan satu gerbang **AND n-input** (default fan-in maks. 4). Jika *fan-in* dibatasi 2, dibentuk pohon AND 2-input (urutan kiri ke kanan).
3. Penjumlahan dengan *n* suku menghasilkan satu gerbang **OR n-input** (aturan fan-in sama).
4. `NOT` atas subekspresi (`(A+B)'`) **secara default** digambar sebagai gerbang OR yang diikuti gerbang NOT (bukan De Morgan otomatis). Pada v1.1 tersedia opsi **"Gabungkan NOT + AND/OR menjadi NAND/NOR"**: bila aktif, `(A+B)'` digambar sebagai satu gerbang NOR dan `(AB)'` sebagai satu gerbang NAND. Opsi ini hanya berlaku bila keluaran AND/OR tersebut tidak dipakai di tempat lain.
5. Variabel tunggal (`Q = A`) digambar sebagai kabel langsung/*buffer*; konstanta digambar sebagai sumber `0`/`1`.
6. Jika subekspresi identik muncul berulang, **tidak** digabung (kecuali NOT per variabel) — menjaga kesesuaian dengan fungsi yang diketik.

### 7.5 Aturan Tata Letak (Layout)
- Orientasi **kiri → kanan**; input di kiri (urut abjad atau urut kemunculan), keluaran `Q` di kanan.
- **Kolom** ditentukan oleh *level* gerbang: `level = 1 + max(level anak)`; literal NOT berada di kolom paling kiri setelah input.
- **Baris** diurutkan dengan heuristik *barycenter* untuk meminimalkan persilangan kabel.
- Kabel **ortogonal** (siku) dengan sudut membulat; setiap percabangan memakai **junction dot**; persilangan tanpa sambungan digambar tanpa titik.
- Setiap gerbang diberi *id* ringkas (`G1`, `G2`, …) yang dapat disembunyikan.
- Ukuran SVG dihitung otomatis (`viewBox`) dan dapat di-zoom / pan (wheel, pinch, tombol +/−/fit).
- Warna keluaran/pin mengikuti tema; ekspor memakai latar putih (opsional transparan).

### 7.6 Simbol Gerbang
Gambar vektor internal (path SVG, bukan gambar raster) mengikuti bentuk pada slide:

| Gerbang | Bentuk | Operator tampilan (aljabar Boolean) |
|---|---|---|
| AND | Setengah lingkaran di kanan | `X . Y` / `XY` |
| OR | Bentuk melengkung dengan lekukan input | `X + Y` |
| NOT | Segitiga + gelembung (bubble) | `X'` / X̄ |
| NAND, NOR, XNOR | Bentuk dasar + bubble | v1.1 |
| XOR | OR dengan garis lengkung ganda di input | v1.1 |

### 7.7 Tabel Kebenaran
- Dihasilkan dengan mengevaluasi AST untuk seluruh 2ⁿ kombinasi (urut biner naik, `0…0` hingga `1…1`).
- Kolom: seluruh variabel input, (opsional) kolom antara untuk tiap gerbang, dan kolom keluaran `Q`.
- Baris dengan `Q = 1` ditandai (highlight); tersedia tombol **Salin sebagai teks/CSV**.
- Ekuivalensi diagram ↔ ekspresi **diverifikasi otomatis** dengan mengevaluasi netlist dan membandingkannya dengan hasil AST (uji internal, bukan fitur UI).

### 7.8 Panel Langkah Pemecahan (P1)
Meniru cara pada slide Latihan 4–5 ("Pecah semua dalam kurung dalam fungsi logika masing-masing"):

```
Input : Q = A(B'C' + BC)
Langkah 1: Beri kurung eksplisit pada setiap operasi
           Q = A . { ((B') . (C')) + (B . C) }
Langkah 2: Gerbang yang dibutuhkan
           NOT ×2 · AND ×3 · OR ×1
Langkah 3: Susun dari dalam ke luar
           G1 = NOT B ; G2 = NOT C ; G3 = AND(G1, G2) ; G4 = AND(B, C) ;
           G5 = OR(G3, G4) ; Q = AND(A, G5)
```

Mengklik sebuah langkah **menyorot** gerbang terkait pada diagram (dan sebaliknya).

### 7.9 Ekspor & Berbagi
| Format | Detail |
|---|---|
| **SVG** | Vektor bersih, teks sebagai `<text>`, `viewBox` otomatis, tanpa dependensi font eksternal. |
| **PNG** | Dirender dari SVG via `<canvas>`, skala 1×/2×/3×, latar putih atau transparan. |
| **Salin gambar** | `navigator.clipboard.write` (PNG) bila didukung. |
| **Tautan berbagi** | State disimpan di URL: `/?f=<ekspresi-terkodekan>&n=<notasi>&o=<opsi>`; tanpa server. |
| **Pratinjau sosial** | Gambar Open Graph dinamis (`next/og`) berisi ekspresi + diagram ringkas (P1). |

## 8. Referensi & Kasus Uji Penerimaan dari Materi

Ekspresi di bawah ini **wajib** dihasilkan dengan benar (jumlah dan jenis gerbang, serta ekuivalen secara tabel kebenaran).

| # | Sumber | Input | Hasil gerbang yang diharapkan (opsi default) |
|---|---|---|---|
| T1 | Latihan 4 | `Q=A(B'C'+BC)` | NOT ×2 (B', C'), AND ×3 (B'C', BC, A·hasil OR), OR ×1 |
| T2 | Latihan 5 | `Q=XY'Z+XY'Z'` | NOT ×2 (Y', Z'), AND 3-input ×2, OR ×1 |
| T3 | Latihan 1 (diagram→fungsi) | `Q=A'B+AB'+B'C` | NOT ×2 (A', B' dibagikan), AND ×3, OR 3-input ×1 |
| T4 | Latihan 2 | `Q=(B'+C)A` | NOT ×1, OR ×1, AND ×1 |
| T5 | Latihan 3 | `Q=A'C'AB'+ABC` | NOT ×3 (A', C', B'), AND (A'·C') ×1, AND 3-input ×1, AND 3-input (ABC) ×1, OR ×1 — digambar literal, tidak disederhanakan |
| T6 | Tabel kebenaran slide AND | `Z=XY` | Keluaran 1 hanya saat X=1, Y=1 |
| T7 | Tabel kebenaran slide OR | `Z=X+Y` | Keluaran 0 hanya saat X=0, Y=0 |
| T8 | Tabel kebenaran slide NOT | `Z=X'` | 0→1, 1→0 |

> **Catatan:** Slide NOT pada materi menampilkan baris `0 → 0` dan `0 → 1`; baris kedua seharusnya `1 → 0`. Aplikasi memakai nilai yang benar (`0→1`, `1→0`). Disarankan menginformasikan ini ke dosen pengampu.

## 9. Desain UI/UX

### 9.1 Tata Letak (desktop)

```
┌──────────────────────────────────────────────────────────────────────┐
│  Logic Gates Maker                         [Contoh ▾] [Notasi ▾] [🌙] │
├──────────────────────────────────────────────────────────────────────┤
│  Fungsi:  Q = A(B'C' + BC)                         [ Bersihkan ]     │
│  [ ' ] [ + ] [ . ] [ ( ] [ ) ] [ ⊕ ]   ← keyboard simbol            │
│  ✔ Valid · 3 variabel · 6 gerbang                                    │
├──────────────────────────────────────┬───────────────────────────────┤
│                                      │  Tab: Tabel Kebenaran         │
│        D I A G R A M   (SVG)         │       Langkah                 │
│        zoom/pan  [+][−][Fit]         │       Komponen                │
│                                      │                               │
├──────────────────────────────────────┴───────────────────────────────┤
│  [Unduh SVG]  [Unduh PNG]  [Salin gambar]  [Bagikan tautan]          │
│  Opsi: ☑ Bagikan NOT  ☐ Hanya 2 input  ☑ Label gerbang               │
└──────────────────────────────────────────────────────────────────────┘
```

Mobile: editor di atas, diagram di tengah (pinch-zoom), tab (Tabel / Langkah / Opsi) di bawah sebagai *bottom sheet*.

### 9.2 Prinsip UX
- **Live**: tidak ada tombol "Konversi"; diagram selalu sinkron dengan input valid.
- **Ramah pemula**: empty state berisi 5 contoh yang bisa diklik (Latihan 1–5).
- **Tidak menghukum**: error bersifat informatif, input tidak pernah dikosongkan otomatis.
- **Konsisten dengan materi**: istilah UI mengikuti materi ("Tabel Kebenaran", "Gerbang Logika").
- **Identitas visual netral**: tidak memakai logo, warna, atau branding institusi mana pun. Palet berbasis abu-abu netral (slate/zinc) dengan satu warna aksen tunggal (mis. biru) untuk elemen aktif, tersedia dalam tema terang dan gelap.

### 9.3 Aksesibilitas (WCAG 2.2 AA)
- Seluruh fungsi dapat dioperasikan dengan keyboard; fokus terlihat jelas.
- Diagram memiliki `role="img"` + `<title>`/`<desc>` yang dibangkitkan otomatis, mis. "Diagram gerbang untuk Q = A(B'C'+BC): 2 NOT, 3 AND, 1 OR."
- Deskripsi tekstual netlist tersedia sebagai alternatif non-visual (tab Langkah).
- Kontras warna kabel/gerbang ≥ 4,5:1 pada kedua tema; tidak bergantung warna semata.
- Menghormati `prefers-reduced-motion` dan `prefers-color-scheme`.

## 10. Arsitektur Teknis

### 10.1 Tech Stack

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | **Next.js 16.x** (versi stabil terbaru; inisialisasi dengan `npx create-next-app@latest`) | App Router, Turbopack default, dukungan React Compiler, deploy mudah |
| UI library | **React 19.2** | Bawaan Next.js 16 |
| Bahasa | **TypeScript** (mode `strict`) | Keamanan tipe untuk AST/netlist |
| Styling | **Tailwind CSS v4** + CSS variables untuk tema | Cepat, mendukung dark mode |
| Komponen UI | **shadcn/ui** (Radix primitives) | Aksesibel, mudah dikustom |
| State | React state + `useReducer`; sinkronisasi URL dengan `nuqs` (atau `useSearchParams`) | Tidak perlu store global |
| Rendering diagram | **SVG React kustom** (tanpa library diagram) | Kontrol penuh bentuk gerbang, ekspor bersih |
| Zoom/pan | `react-zoom-pan-pinch` atau implementasi pointer-events sendiri | Dukungan sentuh |
| i18n | `next-intl` (id default, en) | P1 |
| Pengujian unit | **Vitest** (+ `fast-check` untuk *property-based test* parser/evaluator) | Korpus uji + ekuivalensi |
| Pengujian E2E | **Playwright** | Alur input → render → ekspor |
| Lint/format | ESLint (flat config) + Prettier, atau Biome | `next lint` sudah tidak dipakai di Next.js 16 |
| Analitik (opsional) | Vercel Web Analytics / Plausible (tanpa cookie) | Privasi |
| Hosting | **Vercel** dengan **domain mandiri** (alternatif: VPS/Docker dengan Node.js) | Integrasi native Next.js; produk berdiri sendiri, tidak terikat domain institusi |
| Persyaratan runtime | Node.js ≥ 20.9 LTS | Syarat minimum Next.js 16 |

> Versi pasti dikunci saat inisialisasi proyek (`package.json` + lockfile). Aktifkan `reactCompiler: true` pada `next.config.ts` bila lolos pengujian.

### 10.2 Strategi Rendering Next.js
- `app/page.tsx` — **Server Component** untuk kerangka halaman, metadata, dan teks statis; memuat `<Workbench />` yang merupakan **Client Component** (`"use client"`) karena interaktif.
- Seluruh logika inti (`lib/logic/*`) adalah **fungsi murni TypeScript** tanpa dependensi React/DOM, sehingga mudah diuji dan dapat dipakai juga di server (mis. route OG image).
- Tidak ada API route untuk fitur inti. Satu *route handler* opsional: `app/og/route.tsx` memakai `ImageResponse` dari `next/og` untuk pratinjau tautan.
- Halaman statis (SSG) untuk `/` dan `/panduan`; nilai awal diambil dari query `f` di sisi klien.
- `generateMetadata` dinamis untuk judul/deskripsi saat `?f=` ada.

### 10.3 Struktur Direktori

```
logic-gates-maker/
├─ app/
│  ├─ layout.tsx
│  ├─ page.tsx                  # Server Component → <Workbench/>
│  ├─ panduan/page.tsx          # sintaks & contoh (statis)
│  └─ og/route.tsx              # (P1) Open Graph image
├─ components/
│  ├─ workbench/                # Editor, SymbolKeyboard, OptionsPanel, ExportBar
│  ├─ circuit/                  # CircuitSvg, GateSymbol, Wire, Junction
│  ├─ tabs/                     # TruthTable, StepsPanel, PartsList
│  └─ ui/                       # shadcn/ui
├─ lib/
│  ├─ logic/
│  │  ├─ tokenizer.ts
│  │  ├─ parser.ts
│  │  ├─ normalize.ts
│  │  ├─ evaluate.ts
│  │  ├─ netlist.ts
│  │  ├─ truth-table.ts
│  │  └─ types.ts
│  ├─ layout/
│  │  ├─ layering.ts
│  │  ├─ ordering.ts            # barycenter
│  │  └─ routing.ts
│  ├─ export/                   # svg.ts, png.ts, clipboard.ts
│  └─ url-state.ts
├─ tests/
│  ├─ unit/                     # parser, netlist, layout, evaluasi
│  ├─ fixtures/lecture.ts       # kasus T1–T8
│  └─ e2e/                      # Playwright
├─ messages/                    # id.json, en.json
└─ next.config.ts
```

### 10.4 Model Data (TypeScript)

```ts
// AST
export type Expr =
  | { type: "const"; value: 0 | 1 }
  | { type: "var"; name: string }                 // "A".."Z"
  | { type: "not"; arg: Expr }
  | { type: "and" | "or" | "xor"; args: Expr[] }; // n-ary setelah normalisasi

// Netlist
export type GateType = "NOT" | "AND" | "OR" | "XOR" | "NAND" | "NOR" | "XNOR";
export type Ref =
  | { kind: "input"; name: string }
  | { kind: "const"; value: 0 | 1 }
  | { kind: "gate"; id: string };

export interface Gate {
  id: string;            // "G1", "G2", ...
  type: GateType;
  inputs: Ref[];         // urutan = urutan pin atas → bawah
}

export interface Netlist {
  inputs: string[];      // variabel unik, terurut
  gates: Gate[];
  output: { name: string; source: Ref };   // default name "Q"
}

// Layout
export interface PlacedGate { id: string; x: number; y: number; w: number; h: number; }
export interface Wire { from: Ref; to: { gateId: string; pin: number } | "output"; points: [number, number][]; }
export interface Layout {
  width: number; height: number;
  inputs: { name: string; x: number; y: number }[];
  gates: PlacedGate[];
  wires: Wire[];
  junctions: [number, number][];
}

// Opsi
export interface BuildOptions {
  shareNot: boolean;      // default true
  maxFanIn: 2 | 3 | 4;    // default 4
  notation: "boolean" | "logic" | "overbar";
  showGateLabels: boolean;
}
```

### 10.5 Algoritma Kunci

**Tokenizer & AND implisit.** Setelah tokenisasi, sisipkan token `AND` di antara pasangan (`VAR|CONST|')'|"'"`) diikuti (`VAR|CONST|'('|NOT-prefix`).

**Parser (Pratt/recursive descent).** Tata bahasa (EBNF):

```
expr    = orExpr ;
orExpr  = xorExpr { ("+" | "∨" | "|") xorExpr } ;
xorExpr = andExpr { ("⊕" | "^") andExpr } ;
andExpr = unary { [ "." | "*" | "∧" | "&" ] unary } ;     (* operator opsional = AND implisit *)
unary   = { "!" | "~" | "¬" } postfix ;
postfix = primary { "'" } ;
primary = VAR | "0" | "1" | "(" expr ")" ;
```

**Layout.**
1. Hitung level gerbang (topologis).
2. Tempatkan kolom `x = marginInput + level × jarakKolom`.
3. Urutkan baris dengan *barycenter* maju-mundur 2–4 iterasi.
4. Routing: tiap kabel = segmen horizontal → vertikal pada "jalur" (*track*) khusus di antara kolom → horizontal; alokasi *track* dengan algoritma *left-edge* sederhana agar kabel sejajar tidak menumpuk.
5. Deteksi junction: titik tempat satu sumber bercabang ke ≥ 2 tujuan.

### 10.6 State & URL
- Satu sumber kebenaran: `{ source: string, options: BuildOptions }`.
- Hasil turunan (`parse → netlist → layout → truthTable`) dihitung dengan `useMemo` (atau otomatis oleh React Compiler); pemrosesan berat (≥ 6 variabel) dapat dipindah ke **Web Worker**.
- Sinkronisasi ke URL dengan `history.replaceState` (debounce 500 ms) agar tombol *Back* tidak penuh.

### 10.7 Keamanan & Privasi
- Seluruh input diproses lokal di browser; tidak ada data dikirim ke server.
- **Tanpa `eval`/`new Function`** — evaluasi hanya lewat interpreter AST sendiri.
- Teks pada SVG selalu di-*escape*; ekspresi dibatasi 200 karakter untuk mencegah beban berlebih.
- Header keamanan via `next.config.ts` (CSP ketat, `X-Content-Type-Options`, `Referrer-Policy`).
- Dependensi dipantau (Dependabot) — Next.js memiliki rilis keamanan terjadwal, jadi pembaruan minor/patch harus diterapkan rutin.

## 11. Persyaratan Non-Fungsional

| Kategori | Persyaratan |
|---|---|
| **Performa** | Render < 200 ms (p95) untuk ≤ 8 variabel / ≤ 30 gerbang; JS awal < 200 KB gzip; LCP < 2,0 s di 4G. |
| **Skalabilitas** | Statis & client-side; tanpa beban server. |
| **Kompatibilitas** | 2 versi mayor terakhir Chrome, Edge, Firefox, Safari (desktop & mobile). |
| **Responsif** | Lebar 360 px – 1920 px. |
| **Keandalan** | Parser tidak boleh *crash*; seluruh error ditangkap & ditampilkan sebagai pesan. |
| **Kualitas kode** | Cakupan uji unit `lib/logic` & `lib/layout` ≥ 90%; CI wajib lulus lint, typecheck, test. |
| **Lokalisasi** | Indonesia (default), Inggris (P1). |
| **Offline** | PWA opsional (P2) agar bisa dipakai tanpa koneksi di kelas. |

## 12. Strategi Pengujian

1. **Unit**: tokenizer (alias, AND implisit), parser (prioritas, error), evaluasi, netlist (jumlah & jenis gerbang untuk T1–T5).
2. **Property-based** (`fast-check`): untuk ekspresi acak, tabel kebenaran dari AST **sama** dengan tabel kebenaran dari netlist; hasil layout tidak memiliki gerbang yang saling tumpang tindih.
3. **Snapshot visual**: render SVG untuk T1–T5 dibandingkan terhadap *baseline* (Playwright screenshot).
4. **E2E**: ketik ekspresi → diagram muncul → ekspor SVG/PNG → buka tautan berbagi menghasilkan diagram sama.
5. **Aksesibilitas**: `axe-core` di CI + uji manual pembaca layar.
6. **Uji pengguna**: 10 mahasiswa mengerjakan Latihan 4–5, ukur waktu & kepuasan.

## 13. Roadmap & Milestone

| Fase | Durasi (estimasi 1–2 developer) | Keluaran |
|---|---|---|
| **M0 — Setup** | 2–3 hari | Proyek Next.js 16, TypeScript, Tailwind, CI, deploy awal |
| **M1 — Inti logika** | 1 minggu | Tokenizer, parser, evaluator, tabel kebenaran + uji T1–T8 |
| **M2 — Netlist & layout** | 1,5 minggu | Pembentukan gerbang, layering, ordering, routing ortogonal |
| **M3 — Render & UI** | 1,5 minggu | Simbol SVG, editor, keyboard simbol, zoom/pan, tema |
| **M4 — Ekspor & berbagi** | 1 minggu | SVG/PNG, salin gambar, tautan berbagi |
| **M5 — Polish & rilis v1.0** | 1 minggu | Aksesibilitas, performa, uji pengguna, dokumentasi |
| **v1.1** | 2–3 minggu | Langkah pemecahan, XOR/NAND/NOR/XNOR, opsi lanjutan, i18n, OG image |
| **v2.0** | TBD | Simulasi interaktif, mode kebalikan (gerbang → fungsi), penyederhanaan |

## 14. Risiko & Mitigasi

| Risiko | Kemungkinan | Dampak | Mitigasi |
|---|---|---|---|
| Layout otomatis menghasilkan kabel bersilangan/sulit dibaca | Tinggi | Tinggi | Heuristik barycenter + routing berbasis track; uji visual pada korpus; batas ukuran ekspresi |
| Ambiguitas AND implisit (`AB` = variabel `AB` atau `A·B`?) | Sedang | Sedang | Variabel dibatasi 1 huruf; dokumentasikan di panduan |
| Perbedaan notasi antar dosen/buku | Sedang | Sedang | Alias input banyak + pilihan notasi tampilan |
| Perubahan breaking pada Next.js/React | Rendah | Sedang | Kunci versi, jalankan codemod resmi saat upgrade, CI otomatis |
| Ekspor PNG berbeda antar browser (font) | Sedang | Rendah | Gunakan font sistem aman + konversi teks ke path (opsional) |
| Ekspresi besar membuat UI lambat | Rendah | Sedang | Batas ukuran, Web Worker, `useDeferredValue` |

## 15. Keputusan Produk

Seluruh pertanyaan terbuka pada draf 1.0 sudah diputuskan:

| # | Pertanyaan | Keputusan | Dampak pada dokumen |
|---|---|---|---|
| 1 | Tema visual | **Netral** (tanpa branding institusi) | §9.2: palet abu-abu netral + satu warna aksen |
| 2 | `(A+B)'` digambar bagaimana? | **NOT + OR** sebagai default, dengan **opsi NOR** | §6.2 dan §7.4 butir 4 |
| 3 | Mode dosen (soal acak + kunci jawaban) | **Tidak perlu** | Dihapus dari backlog §6.3 |
| 4 | Batas variabel | **Maksimum 8 variabel** (tabel kebenaran maks. 256 baris) | §7.1, §7.2, §7.7 tetap berlaku |
| 5 | Domain publikasi | **Mandiri** | §10.1 baris Hosting |

Pertanyaan terbuka yang tersisa: tidak ada.

## Lampiran A — Tabel Kebenaran Gerbang Dasar (acuan implementasi)

| X | Y | AND `X.Y` | OR `X+Y` | XOR `X⊕Y` | NAND | NOR | XNOR |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

| X | NOT `X'` |
|---|---|
| 0 | 1 |
| 1 | 0 |

## Lampiran B — Perbandingan Notasi (dari materi)

| Nama | NOT | AND | OR |
|---|---|---|---|
| Logika proposisional | `~` atau `¬` | `∧` | `∨` |
| Aljabar Boolean | `A'` atau Ā | `AB` atau `A.B` | `A + B` |
| Gerbang logika | segitiga + bubble | setengah lingkaran | bentuk melengkung |

## Lampiran C — Definisi Selesai (Definition of Done) v1.0

- [ ] Semua kasus uji T1–T8 lulus (otomatis di CI).
- [ ] Seluruh fitur P0 tersedia dan terdokumentasi di halaman `/panduan`.
- [ ] Lighthouse & axe memenuhi target pada §3.3 dan §9.3.
- [ ] Ekspor SVG/PNG tervalidasi dibuka di PowerPoint, Word, dan browser utama.
- [ ] Lolos uji coba dengan minimal 10 pengguna sasaran.
- [ ] Deploy produksi dengan CSP & header keamanan aktif.
