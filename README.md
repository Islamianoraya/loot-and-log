# Loot & Log

<p align="center">
  <img src="assets/app-icon.jpeg" alt="Ikon Aplikasi Loot & Log" width="128" height="128">
</p>

*Track your loot, save your coins, and clear your weekly quests.*

Aplikasi web pencatatan keuangan, tabungan, dan *checklist* aktivitas mingguan bertema **retro cozy pixel** (*border* tajam, *hard shadow*, font **Press Start 2P** & **Space Mono**) dengan **Google Sheets** sebagai basis data, **Google Apps Script** sebagai *backend* + *image proxy*, **Google Drive** untuk penyimpanan bukti foto, dan **Chart.js** untuk visualisasi data.

## Penjelasan Fitur Utama
- **Autentikasi Multi-User & Anti-Stuck**: Login dan registrasi akun baru dengan ID unik, dilengkapi validasi input, `try/catch` di sisi server, serta `.withFailureHandler(...)` dan *reset* tombol di sisi klien agar tidak menggantung saat terjadi error.
- **Dashboard Finance (`Finance`)**: Pencatatan **Pemasukan**, **Pengeluaran**, dan **Tabungan** dengan kartu ringkasan **Saldo**, **Pemasukan**, **Pengeluaran**, dan **Tabungan**, filter waktu (*Semua Waktu*, *Per Hari*, *Per Bulan*, *Per Tahun*), serta jam dan tanggal lokal **WIB**.
- **Diagram Pixel (Chart.js)**: Grafik **Bar** (nominal) dan **Doughnut/Lingkaran** (proporsi) dengan *border* tajam, *hard shadow*, dan *tooltip* bergaya pixel.
- **Weekly Activity (`Weekly_Activity`)**: Manajemen *quest* mingguan dengan pilihan hari, rentang tanggal mingguan, *checklist* status selesai, dan filter periode (*Semua*, *Per Bulan*, *Per Tahun*).
- **Kompresi & Upload Foto Otomatis**: Gambar struk atau kegiatan dikompres adaptif (~100 KB) di sisi klien sebelum disimpan ke folder Google Drive (`Loot_And_Log_Photos/Finance` atau `Weekly`), dengan *fallback* aman jika gagal diproses.
- **Tampil & Intip Foto Tanpa Login Drive**: Foto dilayani melalui *proxy* Apps Script (`?img=FILE_ID`) dengan *fallback* `thumbnail` dan modal **Intip** di dalam aplikasi sehingga thumbnail bisa langsung terlihat tanpa harus login Google Drive.
- **Penghapusan Aman**: Hapus entri Finance/Quest dengan validasi pemilik data (`ID_User`) sekaligus memindahkan foto terkait ke *trash* Google Drive.

## Preview Aplikasi

| Screenshot | Keterangan |
| :--- | :--- |
| ![Halaman Login & Registrasi Loot & Log](assets/2026_12_30_04_55_55_screenshot.png) | **Autentikasi (Login & Buat Akun)** — Kartu *retro cozy pixel* dengan tab **LOGIN** dan **BUAT AKUN**, input ID User serta Password, dan tombol **START / LOGIN**. |
| ![Dashboard Finance Loot & Log](assets/2026_12_30_04_56_53_screenshot.png) | **Tab Finance** — *Topbar* sapaan pengguna dan jam WIB, filter waktu, 4 kartu ringkasan (**Saldo**, **Pemasukan**, **Pengeluaran**, **Tabungan**), form **+ Catat Finance** (dengan *upload* bukti opsional), **Diagram Finance** (Bar & Lingkaran Chart.js), serta daftar **Riwayat**. |
| ![Tab Weekly Activity Loot & Log](assets/2026_12_30_04_57_07_screenshot.png) | **Tab Weekly Activity** — Form **+ Tambah Weekly Quest** (hari, rentang tanggal mingguan, aktivitas/target, dan foto kegiatan opsional) berdampingan dengan panel **Checklist Weekly Activity** beserta filter periode. |

## Struktur Repository
```text
loot-and-log/
├── app/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── Config.gs
│   ├── Code.gs
│   └── Index.html
├── assets/
│   ├── app-icon.jpeg
│   ├── 2026_12_30_04_55_55_screenshot.png
│   ├── 2026_12_30_04_56_53_screenshot.png
│   └── 2026_12_30_04_57_07_screenshot.png
├── .gitignore
└── README.md
