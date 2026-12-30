# Loot & Log

*Track your loot, save your coins, and clear your weekly quests.*

Aplikasi web pencatatan keuangan, tabungan, dan checklist aktivitas mingguan bertema **retro cozy pixel** dengan **Google Sheets** sebagai database, **Google Apps Script** sebagai backend, dan **Chart.js** untuk visualisasi data.

## Fitur Utama
- **Autentikasi Akun**: Login dan registrasi ID unik langsung dari halaman depan.
- **Finance (`Finance`)**: Pencatatan pemasukan, pengeluaran, dan tabungan dengan filter hari, bulan, dan tahun.
- **Diagram Pixel**: Grafik batang (nominal) dan donat (proporsi) dengan border tajam dan *hard shadow*.
- **Weekly Activity (`Weekly_Activity`)**: Quest mingguan dengan rentang tanggal, checklist status, dan filter bulan/tahun.
- **Upload Bukti Opsional**: Kompresi gambar otomatis (~100 KB) di browser sebelum disimpan ke Google Drive.
- **Penghapusan Aman**: Hapus entri Finance/Quest (validasi pemilik data) beserta pemindahan foto terkait ke trash Drive.

## Skema Google Sheets
- `Users`: `ID`, `Password`, `Nama`
- `Finance`: `Tanggal`, `ID_User`, `Jenis`, `Kategori`, `Nominal`, `Catatan`, `Foto_URL`
- `Weekly_Activity`: `ID_User`, `Hari`, `Aktivitas`, `Status`, `Rentang_Waktu`, `Tanggal_Ref`, `Foto_URL`

## Setup Singkat
1. Buat Google Spreadsheet baru dan siapkan tab `Users`, `Finance`, serta `Weekly_Activity`.
2. Buka **Extensions > Apps Script**, lalu salin `src/Config.gs`, `src/Code.gs`, dan `src/Index.html`.
3. Ganti `SPREADSHEET_ID` di `Config.gs` dengan ID Spreadsheet milikmu.
4. Klik **Deploy > New deployment > Web app**, lalu izinkan akses Sheets & Drive.
