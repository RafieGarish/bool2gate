# Logic Gates Maker

Logic Gates Maker mengubah ekspresi Boolean menjadi rangkaian gerbang ANSI dan tabel kebenaran di browser. Ruang kerja dibuka dengan contoh Latihan 4, `Q = A(B'C' + BC)`.

## Menjalankan aplikasi

Gunakan Node.js 24 agar versi runtime dan pengujian sesuai dengan CI.

```bash
npm ci
npm run dev
```

Buka `http://localhost:3000`. Halaman `/panduan` memuat sintaks, contoh Latihan 1–5, dan petunjuk ekspor.

## Pengujian

```bash
npx playwright install chromium
npm run check
```

Perintah `check` menjalankan lint, build dan pemeriksaan tipe Next.js, pengujian unit dengan cakupan, serta pengujian browser terhadap build produksi. `npm test` menjalankan pengujian unit saja. Tetapkan `PLAYWRIGHT_CHANNEL` untuk memakai browser sistem seperti `msedge` atau `chrome`.

## Pratinjau tautan

Parameter `f`, `n`, dan `o` menyimpan fungsi, notasi, dan opsi diagram. Konversi utama berjalan di browser. `/og` membuat pratinjau PNG dari parameter URL ketika diminta oleh klien sosial. Tetapkan `NEXT_PUBLIC_SITE_URL` ke origin produksi saat build untuk menghasilkan URL gambar absolut pada metadata.

## Acuan

- [PRD Logic Gates Maker](PRD_Logic_Gates_Maker.md)
- [Logika Biner, Gerbang Logika dan Fungsi Logika (Bagian 1)](Logika%2010%20Logika%20Biner%2C%20Gerbang%20Logika%20Dasar.pdf)
