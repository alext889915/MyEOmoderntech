# Peserta Build AI Agents (Vercel)

Halaman daftar peserta yang membaca Google Sheet. Ubah sheet, halaman ikut berubah dalam sekitar 1 sampai 6 menit.

## Isi folder
- `index.html`: halaman yang dilihat member (dua kolom tanggal, kotak pencarian).
- `api/peserta.js`: backend kecil di Vercel. Mengambil tab "Web" dari Google Sheet dan mengirimnya ke halaman.
- `package.json`: penanda proyek, tidak perlu diubah.

## Satu kali, di Google Sheet
1. Buka sheet, tab **Web** (isinya otomatis dari tab Peserta, tanpa catatan).
2. File > Bagikan > **Publikasikan ke web**.
3. Pilih tab **Web** (bukan "Seluruh dokumen") dan format **Nilai yang dipisahkan koma (.csv)**.
4. Klik Publikasikan, lalu salin link yang muncul. Linknya berbentuk `https://docs.google.com/spreadsheets/d/e/.../pub?gid=...&single=true&output=csv`.

Hanya tab Web yang terbuka untuk umum. Tab Peserta, Ringkasan, dan Daftar per Tanggal tetap private.

## Pasang di Vercel (cara terminal)
```
npm i -g vercel
cd peserta-vercel
vercel                      # jawab pertanyaan dengan Enter, nama proyek bebas
vercel env add SHEET_CSV_URL production    # tempel link CSV dari langkah di atas
vercel --prod
```
Hasilnya alamat seperti `https://nama-proyek.vercel.app`. Itu link yang dibagikan ke member.

## Pasang di Vercel (cara GitHub)
1. Taruh isi folder ini di satu repositori GitHub.
2. Vercel > Add New > Project > pilih repositori itu > Deploy.
3. Settings > Environment Variables > tambah `SHEET_CSV_URL` berisi link CSV > Redeploy.

## Mengubah data
- Ubah nama atau tanggal di tab **Peserta**. Tab Web ikut berubah sendiri.
- KE yang ingin ditampilkan di bawah nama member: isi kolom **Di bawah nama (web)** dengan nama member itu (contoh: Aldika diisi "Nicho Lieke"). Kalau member itu tidak ikut (contoh: Sherley), cukup tulis namanya, halaman membuat label "KE dari Sherley".
- Label kecil di samping nama: isi kolom **Label (web)**.
- Nama yang sama di dua baris pada tanggal yang sama digabung jadi satu baris di halaman.

## Kalau halaman tidak memuat
- "SHEET_CSV_URL belum diisi": tambahkan variabel di Vercel, lalu Redeploy.
- "Daftar belum bisa diambil": cek bahwa tab Web masih dipublikasikan (Bagikan > Publikasikan ke web) dan linknya sama dengan yang ada di Vercel.
