-- ==============================================================================
-- MIGRASI DATABASE: UBAH SELURUH ISTILAH "UMKM" MENJADI "PELAKU USAHA"
-- File: migrate_umkm_to_pelaku_usaha.sql
-- ==============================================================================
-- Jalankan file ini SEKALI di Supabase Dashboard -> SQL Editor:
-- https://supabase.com/dashboard/project/vjvwtlckhdhygpyplrtp/editor
--
-- Yang dilakukan script ini secara aman (idempoten):
-- 1. Mengubah enum value user_role: 'UMKM' -> 'PELAKU_USAHA'
-- 2. Mengubah nama enum type: umkm_status -> pelaku_usaha_status
-- 3. Mengubah nama tabel:
--    - public.kategori_umkm -> public.kategori_pelaku_usaha
--    - public.umkm          -> public.pelaku_usaha
-- 4. Mengubah nama kolom:
--    - pelaku_usaha.kode_umkm        -> kode_pelaku_usaha
--    - pelaku_usaha.nama_umkm        -> nama_pelaku_usaha
--    - pelaku_usaha.kategori_umkm_id -> kategori_pelaku_usaha_id
--    - products.umkm_id              -> pelaku_usaha_id
--    - orders.umkm_id                -> pelaku_usaha_id
--    - reports.umkm_id               -> pelaku_usaha_id
-- 5. Memperbarui nama constraint FK, index, trigger, fungsi, RLS policy, & isi data laporan.
-- ==============================================================================

-- 1. Rename enum value & enum type
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_enum e
        JOIN pg_type t ON t.oid = e.enumtypid
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE n.nspname = 'public' AND t.typname = 'user_role' AND e.enumlabel = 'UMKM'
    ) THEN
        ALTER TYPE public.user_role RENAME VALUE 'UMKM' TO 'PELAKU_USAHA';
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_type t
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE n.nspname = 'public' AND t.typname = 'umkm_status'
    ) AND NOT EXISTS (
        SELECT 1
        FROM pg_type t
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE n.nspname = 'public' AND t.typname = 'pelaku_usaha_status'
    ) THEN
        ALTER TYPE public.umkm_status RENAME TO pelaku_usaha_status;
    END IF;
END $$;

-- 2. Rename tables
DO $$
BEGIN
    IF to_regclass('public.kategori_umkm') IS NOT NULL
       AND to_regclass('public.kategori_pelaku_usaha') IS NULL THEN
        ALTER TABLE public.kategori_umkm RENAME TO kategori_pelaku_usaha;
    END IF;

    IF to_regclass('public.umkm') IS NOT NULL
       AND to_regclass('public.pelaku_usaha') IS NULL THEN
        ALTER TABLE public.umkm RENAME TO pelaku_usaha;
    END IF;
END $$;

-- 3. Rename columns
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'pelaku_usaha' AND column_name = 'kode_umkm'
    ) THEN
        ALTER TABLE public.pelaku_usaha RENAME COLUMN kode_umkm TO kode_pelaku_usaha;
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'pelaku_usaha' AND column_name = 'nama_umkm'
    ) THEN
        ALTER TABLE public.pelaku_usaha RENAME COLUMN nama_umkm TO nama_pelaku_usaha;
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'pelaku_usaha' AND column_name = 'kategori_umkm_id'
    ) THEN
        ALTER TABLE public.pelaku_usaha RENAME COLUMN kategori_umkm_id TO kategori_pelaku_usaha_id;
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'products' AND column_name = 'umkm_id'
    ) THEN
        ALTER TABLE public.products RENAME COLUMN umkm_id TO pelaku_usaha_id;
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'umkm_id'
    ) THEN
        ALTER TABLE public.orders RENAME COLUMN umkm_id TO pelaku_usaha_id;
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'reports' AND column_name = 'umkm_id'
    ) THEN
        ALTER TABLE public.reports RENAME COLUMN umkm_id TO pelaku_usaha_id;
    END IF;
END $$;

-- 4. Rename constraints & indexes so Supabase/PostgREST hints match
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'umkm_user_id_fkey') THEN
        ALTER TABLE public.pelaku_usaha RENAME CONSTRAINT umkm_user_id_fkey TO pelaku_usaha_user_id_fkey;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'umkm_kategori_umkm_id_fkey') THEN
        ALTER TABLE public.pelaku_usaha RENAME CONSTRAINT umkm_kategori_umkm_id_fkey TO pelaku_usaha_kategori_pelaku_usaha_id_fkey;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'umkm_verified_by_fkey') THEN
        ALTER TABLE public.pelaku_usaha RENAME CONSTRAINT umkm_verified_by_fkey TO pelaku_usaha_verified_by_fkey;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_umkm_id_fkey') THEN
        ALTER TABLE public.products RENAME CONSTRAINT products_umkm_id_fkey TO products_pelaku_usaha_id_fkey;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_umkm_id_fkey') THEN
        ALTER TABLE public.orders RENAME CONSTRAINT orders_umkm_id_fkey TO orders_pelaku_usaha_id_fkey;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reports_umkm_id_fkey') THEN
        ALTER TABLE public.reports RENAME CONSTRAINT reports_umkm_id_fkey TO reports_pelaku_usaha_id_fkey;
    END IF;

    IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_umkm_user_id' AND relkind = 'i') THEN
        ALTER INDEX public.idx_umkm_user_id RENAME TO idx_pelaku_usaha_user_id;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_umkm_status' AND relkind = 'i') THEN
        ALTER INDEX public.idx_umkm_status RENAME TO idx_pelaku_usaha_status;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_products_umkm_id' AND relkind = 'i') THEN
        ALTER INDEX public.idx_products_umkm_id RENAME TO idx_products_pelaku_usaha_id;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_orders_umkm_id' AND relkind = 'i') THEN
        ALTER INDEX public.idx_orders_umkm_id RENAME TO idx_orders_pelaku_usaha_id;
    END IF;
END $$;

-- 5. Update existing data labels
UPDATE public.pelaku_usaha
SET kode_pelaku_usaha = REPLACE(kode_pelaku_usaha, 'UMKM-', 'PU-')
WHERE kode_pelaku_usaha LIKE 'UMKM-%';

UPDATE public.reports
SET jenis_laporan = CASE
    WHEN jenis_laporan = 'PENJUALAN_UMKM' THEN 'PENJUALAN_PELAKU_USAHA'
    WHEN jenis_laporan = 'REKAP_UMKM' THEN 'REKAP_PELAKU_USAHA'
    ELSE jenis_laporan
END,
nama_file = REPLACE(nama_file, 'UMKM', 'Pelaku_Usaha')
WHERE jenis_laporan IN ('PENJUALAN_UMKM', 'REKAP_UMKM')
   OR nama_file LIKE '%UMKM%';

-- 6. Recreate triggers with updated names
DROP TRIGGER IF EXISTS trg_kategori_umkm_updated_at ON public.kategori_pelaku_usaha;
CREATE OR REPLACE TRIGGER trg_kategori_pelaku_usaha_updated_at
    BEFORE UPDATE ON public.kategori_pelaku_usaha
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_umkm_updated_at ON public.pelaku_usaha;
CREATE OR REPLACE TRIGGER trg_pelaku_usaha_updated_at
    BEFORE UPDATE ON public.pelaku_usaha
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_prevent_umkm_status_change ON public.pelaku_usaha;
DROP FUNCTION IF EXISTS public.prevent_umkm_status_change();

CREATE OR REPLACE FUNCTION public.prevent_pelaku_usaha_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status_verifikasi IS DISTINCT FROM OLD.status_verifikasi AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Keamanan: Hanya admin yang berhak memverifikasi atau mengubah status toko Pelaku Usaha!';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trg_prevent_pelaku_usaha_status_change
    BEFORE UPDATE ON public.pelaku_usaha
    FOR EACH ROW EXECUTE FUNCTION public.prevent_pelaku_usaha_status_change();

-- 7. Update auth signup trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    requested_role TEXT;
    safe_role user_role;
BEGIN
    requested_role := UPPER(TRIM(COALESCE(NEW.raw_user_meta_data->>'role', 'CUSTOMER')));
    safe_role := CASE
        WHEN requested_role IN ('CUSTOMER', 'PELAKU_USAHA') THEN requested_role::user_role
        ELSE 'CUSTOMER'::user_role
    END;

    INSERT INTO public.profiles (id, email, nama, role, no_hp)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'nama', NEW.raw_user_meta_data->>'name', 'Pengguna Baru'),
        safe_role,
        NULLIF(TRIM(NEW.raw_user_meta_data->>'no_hp'), '')
    );
    RETURN NEW;
EXCEPTION WHEN OTHERS THEN
    INSERT INTO public.profiles (id, email, nama, role, no_hp)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'nama', NEW.raw_user_meta_data->>'name', 'Pengguna Baru'),
        'CUSTOMER'::user_role,
        NULLIF(TRIM(NEW.raw_user_meta_data->>'no_hp'), '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 8. Recreate RLS policies referencing renamed tables/columns/roles
DROP POLICY IF EXISTS "Enable insert for authenticated users and service role" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own non-admin profile or admin can insert" ON public.profiles;
CREATE POLICY "Users can insert own non-admin profile or admin can insert"
    ON public.profiles FOR INSERT
    WITH CHECK (
        public.is_admin()
        OR (auth.uid() = id AND role IN ('CUSTOMER', 'PELAKU_USAHA'))
    );

DROP POLICY IF EXISTS "Anyone can view active categories" ON public.kategori_pelaku_usaha;
CREATE POLICY "Anyone can view active categories"
    ON public.kategori_pelaku_usaha FOR SELECT
    USING (status = 'AKTIF' OR public.is_admin());

DROP POLICY IF EXISTS "Admin manages kategori umkm" ON public.kategori_pelaku_usaha;
DROP POLICY IF EXISTS "Admin manages kategori pelaku usaha" ON public.kategori_pelaku_usaha;
CREATE POLICY "Admin manages kategori pelaku usaha"
    ON public.kategori_pelaku_usaha FOR ALL
    USING (public.is_admin());

DROP POLICY IF EXISTS "Anyone can view approved UMKM" ON public.pelaku_usaha;
DROP POLICY IF EXISTS "Anyone can view approved Pelaku Usaha" ON public.pelaku_usaha;
CREATE POLICY "Anyone can view approved Pelaku Usaha"
    ON public.pelaku_usaha FOR SELECT
    USING (status_verifikasi = 'APPROVED' OR user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "UMKM user can insert own store profile" ON public.pelaku_usaha;
DROP POLICY IF EXISTS "Pelaku Usaha user can insert own store profile" ON public.pelaku_usaha;
CREATE POLICY "Pelaku Usaha user can insert own store profile"
    ON public.pelaku_usaha FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "UMKM owner can update own store" ON public.pelaku_usaha;
DROP POLICY IF EXISTS "Pelaku Usaha owner can update own store" ON public.pelaku_usaha;
CREATE POLICY "Pelaku Usaha owner can update own store"
    ON public.pelaku_usaha FOR UPDATE
    USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products"
    ON public.products FOR SELECT
    USING (status = 'AKTIF' OR EXISTS (
        SELECT 1 FROM public.pelaku_usaha WHERE pelaku_usaha.id = products.pelaku_usaha_id AND pelaku_usaha.user_id = auth.uid()
    ) OR public.is_admin());

DROP POLICY IF EXISTS "UMKM can manage own products" ON public.products;
DROP POLICY IF EXISTS "Pelaku Usaha can manage own products" ON public.products;
CREATE POLICY "Pelaku Usaha can manage own products"
    ON public.products FOR ALL
    USING (EXISTS (
        SELECT 1 FROM public.pelaku_usaha WHERE pelaku_usaha.id = products.pelaku_usaha_id AND pelaku_usaha.user_id = auth.uid()
    ) OR public.is_admin());

DROP POLICY IF EXISTS "UMKM can manage own variants" ON public.product_variants;
DROP POLICY IF EXISTS "Pelaku Usaha can manage own variants" ON public.product_variants;
CREATE POLICY "Pelaku Usaha can manage own variants"
    ON public.product_variants FOR ALL
    USING (EXISTS (
        SELECT 1 FROM public.products p
        JOIN public.pelaku_usaha u ON u.id = p.pelaku_usaha_id
        WHERE p.id = product_variants.product_id AND u.user_id = auth.uid()
    ) OR public.is_admin());

DROP POLICY IF EXISTS "UMKM can manage own stock levels" ON public.stock_levels;
DROP POLICY IF EXISTS "Pelaku Usaha can manage own stock levels" ON public.stock_levels;
CREATE POLICY "Pelaku Usaha can manage own stock levels"
    ON public.stock_levels FOR ALL
    USING (EXISTS (
        SELECT 1 FROM public.product_variants pv
        JOIN public.products p ON p.id = pv.product_id
        JOIN public.pelaku_usaha u ON u.id = p.pelaku_usaha_id
        WHERE pv.id = stock_levels.varian_id AND u.user_id = auth.uid()
    ) OR public.is_admin());

DROP POLICY IF EXISTS "Customer can view own orders" ON public.orders;
CREATE POLICY "Customer can view own orders"
    ON public.orders FOR SELECT
    USING (auth.uid() = customer_id OR public.is_admin() OR EXISTS (
        SELECT 1 FROM public.pelaku_usaha u WHERE u.id = orders.pelaku_usaha_id AND u.user_id = auth.uid()
    ));

DROP POLICY IF EXISTS "UMKM can update order status of own store" ON public.orders;
DROP POLICY IF EXISTS "Pelaku Usaha can update order status of own store" ON public.orders;
CREATE POLICY "Pelaku Usaha can update order status of own store"
    ON public.orders FOR UPDATE
    USING (EXISTS (
        SELECT 1 FROM public.pelaku_usaha u WHERE u.id = orders.pelaku_usaha_id AND u.user_id = auth.uid()
    ) OR public.is_admin());

DROP POLICY IF EXISTS "Users can view relevant order items" ON public.order_items;
CREATE POLICY "Users can view relevant order items"
    ON public.order_items FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.orders o WHERE o.id = order_items.order_id AND (
            o.customer_id = auth.uid() OR public.is_admin() OR EXISTS (
                SELECT 1 FROM public.pelaku_usaha u WHERE u.id = o.pelaku_usaha_id AND u.user_id = auth.uid()
            )
        )
    ));

DROP POLICY IF EXISTS "Admin and UMKM can delete order items" ON public.order_items;
DROP POLICY IF EXISTS "Admin and Pelaku Usaha can delete order items" ON public.order_items;
CREATE POLICY "Admin and Pelaku Usaha can delete order items"
    ON public.order_items FOR DELETE
    USING (public.is_admin() OR EXISTS (
        SELECT 1 FROM public.orders o
        JOIN public.pelaku_usaha u ON u.id = o.pelaku_usaha_id
        WHERE o.id = order_items.order_id AND u.user_id = auth.uid()
    ));

DROP POLICY IF EXISTS "View reports based on ownership" ON public.reports;
CREATE POLICY "View reports based on ownership"
    ON public.reports FOR SELECT
    USING (public.is_admin() OR (pelaku_usaha_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.pelaku_usaha u WHERE u.id = reports.pelaku_usaha_id AND u.user_id = auth.uid()
    )));
