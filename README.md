# Loot & Log

*Track your loot, save your coins, and clear your weekly quests.*

Aplikasi web pencatatan keuangan, tabungan, dan *checklist* aktivitas mingguan bertema **retro cozy pixel** (*border* tajam, *hard shadow*, font **Press Start 2P** & **Space Mono**) dengan **Google Sheets** sebagai basis data, **Google Apps Script** sebagai *backend*, dan **Chart.js** untuk visualisasi data.

## Fitur Utama
- **Autentikasi Multi-User**: Login dan registrasi akun baru dengan ID unik.
- **Finance (`Finance`)**: Pencatatan pemasukan, pengeluaran, dan tabungan dengan filter waktu (semua, hari, bulan, tahun) serta jam/tanggal lokal WIB.
- **Diagram Pixel**: Grafik batang (nominal) dan donat/lingkaran (proporsi) dengan *border* tajam dan *hard shadow*.
- **Weekly Activity (`Weekly_Activity`)**: Quest mingguan dengan rentang tanggal, *checklist* status, dan filter bulan/tahun.
- **Upload Bukti Opsional**: Kompresi gambar otomatis (~100 KB) di sisi klien sebelum disimpan ke folder Google Drive (`Loot_And_Log_Photos`).
- **Penghapusan Aman**: Hapus entri Finance/Quest dengan validasi pemilik data beserta pemindahan foto terkait ke *trash* Drive.

## Preview Aplikasi

| Screenshot | Keterangan |
| :--- | :--- |
| ![Halaman Login & Registrasi Loot & Log](assets/2026_12_30_04_55_55_screenshot.png) | **Autentikasi (Login & Buat Akun)** — Kartu *retro cozy pixel* dengan tab **LOGIN** dan **BUAT AKUN**, input ID User serta Password, dan tombol **START / LOGIN**. |
| ![Dashboard Finance Loot & Log](assets/2026_12_30_04_56_53_screenshot.png) | **Tab Finance** — *Topbar* sapaan pengguna dan jam WIB, filter waktu, 4 kartu ringkasan (**Saldo**, **Pemasukan**, **Pengeluaran**, **Tabungan**), form **+ Catat Finance** (dengan *upload* bukti opsional), **Diagram Finance** (Bar & Lingkaran Chart.js), serta daftar **Riwayat**. |
| ![Tab Weekly Activity Loot & Log](assets/2026_12_30_04_57_07_screenshot.png) | **Tab Weekly Activity** — Form **+ Tambah Weekly Quest** (hari, rentang tanggal mingguan, aktivitas/target, dan foto kegiatan opsional) berdampingan dengan panel **Checklist Weekly Activity** beserta filter periode. |

## Struktur Repository
```text
loot-and-log/
├── src/
│   ├── Config.gs
│   ├── Code.gs
│   └── Index.html
├── assets/
│   ├── 2026_12_30_04_55_55_screenshot.png
│   ├── 2026_12_30_04_56_53_screenshot.png
│   └── 2026_12_30_04_57_07_screenshot.png
├── .gitignore
└── README.md
