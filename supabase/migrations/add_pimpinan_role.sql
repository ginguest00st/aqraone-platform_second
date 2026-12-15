-- ==============================================================================
-- MIGRASI DATABASE: TAMBAH ROLE PIMPINAN & RELASI LAPORAN (SESUAI ERD)
-- File: add_pimpinan_role.sql
-- ==============================================================================
-- Jalankan file ini SEKALI di Supabase Dashboard -> SQL Editor:
-- https://supabase.com/dashboard/project/vjvwtlckhdhygpyplrtp/editor
-- ==============================================================================

-- 1. Tambahkan value 'PIMPINAN' ke enum user_role
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'PIMPINAN';

-- 2. Buat tabel public.pimpinan (terhubung 1-to-1 dengan public.profiles)
CREATE TABLE IF NOT EXISTS public.pimpinan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    kode_pimpinan TEXT UNIQUE NOT NULL,
    nama_pimpinan TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    no_hp TEXT,
    jabatan TEXT DEFAULT 'Pimpinan Aqrapana',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE TRIGGER trg_pimpinan_updated_at
    BEFORE UPDATE ON public.pimpinan
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 3. Tambahkan relasi payment_id dan pimpinan_id pada tabel public.reports
ALTER TABLE public.reports
    ADD COLUMN IF NOT EXISTS payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS pimpinan_id UUID REFERENCES public.pimpinan(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_pimpinan_user_id ON public.pimpinan(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_payment_id ON public.reports(payment_id);
CREATE INDEX IF NOT EXISTS idx_reports_pimpinan_id ON public.reports(pimpinan_id);

-- 4. Helper function: cek apakah user aktif adalah PIMPINAN
CREATE OR REPLACE FUNCTION public.is_pimpinan()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role::text = 'PIMPINAN'
    );
$$ LANGUAGE sql SECURITY DEFINER;

-- 5. Aktifkan RLS pada public.pimpinan & beri akses monitoring (read-only) untuk PIMPINAN
ALTER TABLE public.pimpinan ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Pimpinan and admin can view pimpinan" ON public.pimpinan;
CREATE POLICY "Pimpinan and admin can view pimpinan"
    ON public.pimpinan FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin() OR public.is_pimpinan());

DROP POLICY IF EXISTS "Admin manages pimpinan" ON public.pimpinan;
CREATE POLICY "Admin manages pimpinan"
    ON public.pimpinan FOR ALL
    USING (public.is_admin());

-- Izinkan PIMPINAN membaca data laporan, pembayaran, order, pelaku usaha, produk, & profil untuk dashboard eksekutif
DROP POLICY IF EXISTS "Public profiles are viewable by owner or admin" ON public.profiles;
CREATE POLICY "Public profiles are viewable by owner or admin"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id OR public.is_admin() OR public.is_pimpinan());

DROP POLICY IF EXISTS "Anyone can view approved Pelaku Usaha" ON public.pelaku_usaha;
CREATE POLICY "Anyone can view approved Pelaku Usaha"
    ON public.pelaku_usaha FOR SELECT
    USING (status_verifikasi = 'APPROVED' OR user_id = auth.uid() OR public.is_admin() OR public.is_pimpinan());

DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products"
    ON public.products FOR SELECT
    USING (status = 'AKTIF' OR EXISTS (
        SELECT 1 FROM public.pelaku_usaha WHERE pelaku_usaha.id = products.pelaku_usaha_id AND pelaku_usaha.user_id = auth.uid()
    ) OR public.is_admin() OR public.is_pimpinan());

DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;
CREATE POLICY "Users can view own payments"
    ON public.payments FOR SELECT
    USING (auth.uid() = customer_id OR public.is_admin() OR public.is_pimpinan());

DROP POLICY IF EXISTS "Customer can view own orders" ON public.orders;
CREATE POLICY "Customer can view own orders"
    ON public.orders FOR SELECT
    USING (auth.uid() = customer_id OR public.is_admin() OR public.is_pimpinan() OR EXISTS (
        SELECT 1 FROM public.pelaku_usaha u WHERE u.id = orders.pelaku_usaha_id AND u.user_id = auth.uid()
    ));

DROP POLICY IF EXISTS "Users can view relevant order items" ON public.order_items;
CREATE POLICY "Users can view relevant order items"
    ON public.order_items FOR SELECT
    USING (public.is_pimpinan() OR EXISTS (
        SELECT 1 FROM public.orders o WHERE o.id = order_items.order_id AND (
            o.customer_id = auth.uid() OR public.is_admin() OR EXISTS (
                SELECT 1 FROM public.pelaku_usaha u WHERE u.id = o.pelaku_usaha_id AND u.user_id = auth.uid()
            )
        )
    ));

DROP POLICY IF EXISTS "View reports based on ownership" ON public.reports;
CREATE POLICY "View reports based on ownership"
    ON public.reports FOR SELECT
    USING (public.is_admin() OR public.is_pimpinan() OR (pelaku_usaha_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.pelaku_usaha u WHERE u.id = reports.pelaku_usaha_id AND u.user_id = auth.uid()
    )));
