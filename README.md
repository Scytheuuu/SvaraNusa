# SvaraNusa - struktur file

Buka `index.html` di browser. Semua file lain dimuat otomatis oleh `index.html`.

## Peta file

| File | Isi |
|---|---|
| `index.html` | Kerangka halaman: login, navbar, tempat isi halaman (`#pageContent`), pop-up |
| `images/tema/` | Tempat foto kartu carousel tema |
| `css/style.css` | Semua gaya (cari tag `[BERANDA]`, `[EXPLORE]`, dst. dengan Ctrl+F) |
| `js/pages/dashboard.js` | Halaman **Beranda** |
| `js/pages/explore.js` | Halaman **Explore** (hero, carousel tema, featured, latest) |
| `js/pages/map.js` | Halaman **Peta Budaya** |
| `js/pages/agenda.js` | Halaman **Agenda & Acara** |
| `js/pages/sanggar.js` | Halaman **Sanggar & Maestro** |
| `js/pages/learn.js` | Halaman **Belajar** |
| `js/pages/contribute.js` | Halaman **Kirim Kontribusi** (menu Partisipasi) |
| `js/pages/donate.js` | Halaman **Dukung & Donasi** (menu Partisipasi) |
| `js/pages/profile.js` | Halaman **Profil Pengguna** (menu Akun) |
| `js/pages/admin.js` | Halaman **Verifikasi Admin** (menu Akun) |
| `js/data/data.js` | Data contoh: warisan budaya, agenda, kelas, sanggar, dan `themeData` (teks & foto carousel) |
| `js/core/helpers.js` | Fungsi bantu, `state`, daftar `Pages`, `head()`, `stat()`, `cultureCards()` |
| `js/core/router.js` | `render()`: memilih halaman lalu menampilkannya |
| `js/core/navigation.js` | Navbar atas, dropdown, menu mobile |
| `js/core/auth.js` | Login, daftar, lupa kata sandi, keluar |
| `js/core/dialogs.js` | Pop-up kelas, sanggar, detail budaya, detail acara, ikon cari |
| `js/main.js` | Dijalankan terakhir: menyalakan sesi login dan event global |

## Cara kerja satu halaman

Setiap file di `js/pages/` mendaftarkan dirinya seperti ini:

```js
Pages.namaHalaman = {
    title: "Judul",
    render() { return `<html halaman>`; },  // wajib
    mount() { /* pasang tombol/form */ },  // opsional
};
```

## Menambah halaman baru

1. Buat `js/pages/halamanbaru.js` dengan pola di atas.
2. Tambahkan `<script src="js/pages/halamanbaru.js"></script>` di `index.html`, di antara blok halaman.
3. Tambahkan tombol menu dengan `data-page="halamanbaru"` di navbar `index.html`.

## Memasang foto & mengganti teks carousel "Explore by theme"

**Foto: tinggal taruh file di `images/tema/` dengan nama persis seperti ini** (ekstensi boleh `.jpg`, `.png`, `.jpeg`, atau `.webp`):

`tari` · `kerajinan` · `musik` · `pertunjukan` · `upacara-adat` · `kuliner` · `arsitektur` · `bahasa-aksara` · `semua-kategori`

Contoh: `images/tema/tari.jpg`, `images/tema/upacara-adat.png`. Foto yang belum ada otomatis diganti ikon + warna gradasi. Ukuran disarankan portrait sekitar 600x800 px.

**Teks & pengaturan lain**: `js/data/data.js`, bagian `themeData`.

```js
{
    nama: "Tari",                                   // label biru di kartu
    ikon: "music-2",                                // ikon cadangan (jika foto belum ada)
    warna: "linear-gradient(145deg,#d78b58,#773c32)", // warna latar cadangan
    teks: "Tarian tradisional dari berbagai daerah Indonesia.", // deskripsi kartu tengah
    foto: "images/tema/tari",                       // lokasi foto tanpa ekstensi
},
```

Catatan: `nama` harus sama dengan kategori di data warisan (Tari, Kerajinan, Musik, ...)
agar klik kartu bisa memfilter koleksi. "Semua kategori" menampilkan semuanya.

## Urutan pemuatan (jangan dibalik)

`helpers` -> `data` -> `pages/*` -> `router` -> `navigation` -> `auth` -> `dialogs` -> `main`
