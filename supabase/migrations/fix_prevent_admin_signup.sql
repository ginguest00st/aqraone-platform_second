-- ==============================================================================
-- FIX KEAMANAN: CEGAH PENDAFTARAN PUBLIK MENYISIPKAN ROLE ADMIN
-- File: fix_prevent_admin_signup.sql
-- ==============================================================================
-- Masalah:
-- 1. Trigger public.handle_new_user() sebelumnya langsung membaca metadata 'role'
--    dari supabase.auth.signUp(), sehingga siapa pun dapat mengirim role='ADMIN'
--    saat mendaftar via API.
-- 2. Policy INSERT pada public.profiles menggunakan WITH CHECK (TRUE), sehingga
--    siapa pun bisa menyisipkan baris profile dengan role='ADMIN'.
--
-- Solusi:
-- 1. Batasi public.handle_new_user() agar hanya menerima 'CUSTOMER' atau 'PELAKU_USAHA'
--    (selain itu dipaksa menjadi 'CUSTOMER').
-- 2. Perketat policy INSERT pada public.profiles agar hanya ADMIN (is_admin())
--    atau pemilik akun sendiri dengan role 'CUSTOMER'/'PELAKU_USAHA' yang diizinkan.
--
-- Jalankan query berikut di Supabase Dashboard -> SQL Editor:
-- https://supabase.com/dashboard/project/vjvwtlckhdhygpyplrtp/editor
-- ==============================================================================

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

DROP POLICY IF EXISTS "Enable insert for authenticated users and service role" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own non-admin profile or admin can insert" ON public.profiles;
CREATE POLICY "Users can insert own non-admin profile or admin can insert"
    ON public.profiles FOR INSERT
    WITH CHECK (
        public.is_admin()
        OR (auth.uid() = id AND role IN ('CUSTOMER', 'PELAKU_USAHA'))
    );
