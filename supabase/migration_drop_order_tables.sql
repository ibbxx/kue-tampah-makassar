-- Checkout sekarang lewat WhatsApp (lihat src/lib/whatsapp.ts), jadi web order,
-- pelacakan pesanan, dan metode pembayaran tidak dipakai lagi.
-- Jalankan di Supabase SQL editor untuk membersihkan tabel & policy lama.
-- PERINGATAN: perintah ini menghapus data order lama secara permanen.

drop table if exists public.order_items cascade;
drop table if exists public.orders cascade;
drop table if exists public.payment_methods cascade;
