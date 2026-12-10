# API Dinus Aspiration

Backend berbasis [Elysia](https://elysiajs.com) di atas runtime [Bun](https://bun.sh).

## Menjalankan Secara Lokal

Dari root repo:

```bash
bun install
bun run dev:api
```

Atau dari folder ini:

```bash
bun run dev
```

API berjalan di http://localhost:3001 (bisa diubah lewat variabel `PORT`).

Salin `.env.example` menjadi `.env` lalu isi nilainya. Endpoint yang tersedia:

- `GET /`: pengecekan sederhana.
- `GET /health`: cek koneksi database dan S3. Mengembalikan `200` jika keduanya `ok`, atau `503` jika ada yang gagal.
- `GET /internal/topics/status`: cek status worker AI topic (butuh `Authorization: Bearer <TOPIC_WORKER_SECRET>`), mengembalikan apakah worker sedang berjalan serta ringkasan run terakhir (`success`, `partial`, `failed`, `skipped`).

## Deploy ke Render

Image dibangun dari `Dockerfile` di folder ini (build context: root repo). Image yang sama dipakai untuk menjalankan Web Service dan (opsional) Cron Job worker:

- **Web service**: menjalankan `./server` (API). Migrasi dijalankan otomatis saat start.
- **Scheduler AI topic worker** (pilih salah satu):
  - **Gratis via scheduler eksternal** (misalnya `cron-job.org` atau Supabase `pg_cron`): jadwalkan `POST /internal/topics/run` dengan header `Authorization: Bearer <TOPIC_WORKER_SECRET>` (misalnya setiap 5 menit). Endpoint langsung mengembalikan `202` sementara pemrosesan berjalan di background sehingga tidak terkena timeout scheduler. Untuk opsi ini, pasang `GEMINI_API_KEY` dan `TOPIC_WORKER_SECRET` di environment Web Service.
  - **Render Cron Job**: menjalankan `./worker` dengan jadwal `*/5 * * * *`. Worker mengelompokkan aspirasi yang dipublikasikan ke dalam topik AI menggunakan Gemini (migrasi tidak dijalankan oleh worker, pastikan Web Service sudah jalan lebih dulu).

Atur variabel berikut di Render (Environment):

- `DATABASE_URL`
- `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET`
- `CORS_ORIGIN`: origin web, dipisah koma atau JSON array (contoh: `["http://localhost:3000","http://localhost:3002"]`). Hanya untuk web service.
- `GEMINI_API_KEY`: wajib di Web Service jika memakai `POST /internal/topics/run`, atau di Cron Job jika memakai `./worker`.
- `TOPIC_WORKER_SECRET`: token Bearer rahasia untuk otorisasi `POST /internal/topics/run` di Web Service (jika kosong, endpoint mengembalikan `503`).
- `GEMINI_MODEL` (opsional, default `gemini-3.1-flash-lite`)
- `AI_TOPIC_BATCH_SIZE` (opsional, default `20`)
- `LOG_LEVEL` (opsional)

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `bun run dev` | Jalankan server dengan watch mode |
| `bun run typecheck` | Cek tipe TypeScript |
| `bun test` | Jalankan test |
