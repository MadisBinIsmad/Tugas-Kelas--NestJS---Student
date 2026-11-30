# API dan daftar mahasiswa

Proyek latihan NestJS dengan CRUD mahasiswa berbasis array di memori, DTO dan validasi, serta halaman React untuk menampilkan daftar mahasiswa.

## Menjalankan aplikasi

Pastikan Node.js 22.22.3 atau lebih baru sudah terpasang, lalu jalankan:

```bash
npm install
npm run start:dev
```

API berjalan di `http://localhost:3000`. Di terminal kedua, jalankan frontend:

```bash
npm run client:dev
```

Buka `http://localhost:5173`. Frontend mengambil daftar dari `http://localhost:3000/students`. Untuk memakai alamat API berbeda, set `VITE_API_URL` sebelum menjalankan Vite.

Data disimpan di array, jadi kembali ke data contoh saat server dimulai ulang.

## Endpoint

| Method | URL | Fungsi |
| --- | --- | --- |
| `GET` | `/students` | Daftar mahasiswa |
| `GET` | `/students/:id` | Detail mahasiswa |
| `POST` | `/students` | Tambah mahasiswa |
| `PATCH` | `/students/:id` | Ubah data mahasiswa |
| `DELETE` | `/students/:id` | Hapus mahasiswa |

Contoh body untuk `POST` atau `PATCH`:

```json
{
  "name": "Dina Putri",
  "email": "dina@example.com",
  "major": "Informatika"
}
```

Nama minimal 3 karakter dan email harus valid. ID dibuat otomatis. ID yang tidak ditemukan menghasilkan `404 Not Found`; format ID yang tidak valid menghasilkan `400 Bad Request`.

## Build

```bash
npm run build
npm run client:build
```
