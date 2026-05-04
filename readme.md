# LibraryHub API — TP3

REST API untuk sistem manajemen perpustakaan berbasis Node.js, Express, dan MongoDB (Mongoose).

# Prasyarat

Pastikan perangkat sudah terinstal dengan persyaratan berikut sebelum memulai:

- [Node.js](https://nodejs.org/) v18 atau lebih baru
- [npm](https://www.npmjs.com/) (sudah bundled bersama Node.js)
- [MongoDB](https://www.mongodb.com/try/download/community) v6 atau lebih baru (lokal atau gunakan MongoDB Atlas)

# Instalasi

# Ekstrak Proyek

Ekstrak dari file zip, lalu masuk ke folder
cd tp3-api

# Install Dependencies

``` bash 
npm install
```

Perintah ini akan menginstal semua package yang dibutuhkan:
`express` v5.2.1 Framework web
`mongoose` v9.3.1 ODM untuk MongoDB
`dotenv` v17.3.1 Manajemen environment variable
`nodemon` v3.1.14 Auto-restart saat development (devDep)

# Konfigurasi Database

# 1. Buat File `.env`

Buat file `.env` di root folder proyek yang berisi:

PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/libraryHubDB

`PORT` — port server berjalan (default: `3000`)
`MONGO_URI` — URI koneksi MongoDB.

# 2. Seed Database

Jalankan perintah

``` bash
node seed/seed.js 
```

# Menjalankan Server

# Mode Development (dengan auto-restart)

```bash
nodemon app.js
```

Jika berhasil, terminal akan menampilkan:

MongoDB Connected: 127.0.0.1
Server running di port 3000

Server dapat diakses di: `http://localhost:3000`

# Struktur Folder

tp3-api/
├── app.js                  # Entry point aplikasi
├── .env                    # Konfigurasi environment
├── package.json
├── config/
│   └── db.js               # Koneksi MongoDB
├── middleware/
│   └── logger.js           # Middleware logging request
├── models/
│   ├── Anggota.js
│   ├── Buku.js
│   ├── Peminjaman.js
│   └── Review.js
└── routes/
    ├── anggotaRoutes.js
    ├── bukuRoutes.js
    ├── peminjamanRoutes.js
    ├── reviewRoutes.js
    └── statistikRoutes.js

# Endpoint API

# Buku — `/buku`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/buku` | Ambil semua buku |
| GET | `/buku/:id` | Ambil buku berdasarkan ID |
| GET | `/buku/:id/review` | Ambil semua review untuk buku tertentu |
| GET | `/buku/rekomendasi/:id_anggota` | Rekomendasi buku berdasarkan genre favorit anggota |
| POST | `/buku` | Tambah buku baru |
| PUT | `/buku/:id` | Update data buku |
| DELETE | `/buku/:id` | Hapus buku (gagal jika sedang dipinjam) |

# Anggota — `/anggota`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/anggota` | Ambil semua anggota |
| GET | `/anggota/:id` | Ambil anggota berdasarkan ID |
| GET | `/anggota/:id/riwayat` | Riwayat peminjaman anggota |
| POST | `/anggota` | Daftarkan anggota baru |
| PUT | `/anggota/:id` | Update data anggota |
| DELETE | `/anggota/:id` | Nonaktifkan anggota (soft delete) |

# Peminjaman — `/pinjam`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/pinjam` | Ambil semua data peminjaman (support `?status=`) |
| GET | `/pinjam/:id` | Ambil detail peminjaman berdasarkan ID |
| POST | `/pinjam` | Buat peminjaman baru |
| PUT | `/pinjam/:id/kembali` | Proses pengembalian buku (hitung denda/poin) |
| PUT | `/pinjam/cek-terlambat` | Update status terlambat secara massal |

# Review — `/review`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/review` | Ambil semua review |
| POST | `/review` | Tambah review (harus pernah meminjam buku) |
| PUT | `/review/:id` | Update review |
| DELETE | `/review/:id` | Hapus review |

# Statistik — `/statistik`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/statistik` | Ringkasan: total buku, anggota aktif, peminjaman berjalan, total denda, buku terpopuler |