import { createClient } from "@supabase/supabase-js";
import { supabase, supabaseUrl, supabaseAnonKey } from "../lib/supabase";
import type { UserRole, Database } from "../types/database.types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export interface UserWithStore extends Profile {
  pelaku_usaha?: {
    id: string;
    nama_toko: string;
    kode_pelaku_usaha: string;
    status_verifikasi: string;
  } | null;
}

export interface UserStats {
  total: number;
  customer: number;
  pelakuUsaha: number;
  admin: number;
  pimpinan: number;
}

export const userService = {
  /**
   * Mengambil daftar semua pengguna dengan filter role dan pencarian teks.
   */
  async getAllUsers(
    roleFilter: string = "ALL",
    search: string = ""
  ): Promise<{ data: UserWithStore[]; error: any }> {
    try {
      let query = supabase
        .from("profiles")
        .select(`
          *,
          pelaku_usaha:pelaku_usaha!pelaku_usaha_user_id_fkey (
            id,
            nama_toko,
            kode_pelaku_usaha,
            status_verifikasi
          )
        `)
        .order("created_at", { ascending: false });

      if (roleFilter && roleFilter !== "ALL") {
        query = query.eq("role", roleFilter);
      }

      if (search && search.trim() !== "") {
        const term = `%${search.trim()}%`;
        query = query.or(`nama.ilike.${term},email.ilike.${term},no_hp.ilike.${term}`);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Gagal memuat daftar pengguna:", error);
        return { data: [], error };
      }

      // Format pelaku_usaha jika berupa array dari relasi Supabase
      const formatted: UserWithStore[] = (data || []).map((u: any) => {
        const store = Array.isArray(u.pelaku_usaha) ? u.pelaku_usaha[0] : u.pelaku_usaha;
        return {
          ...u,
          pelaku_usaha: store || null,
        };
      });

      return { data: formatted, error: null };
    } catch (err) {
      console.error("Kesalahan query user:", err);
      return { data: [], error: err };
    }
  },

  /**
   * Mengambil detail satu pengguna beserta profil toko jika Pelaku Usaha.
   */
  async getUserById(id: string): Promise<{ data: UserWithStore | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(`
          *,
          pelaku_usaha:pelaku_usaha!pelaku_usaha_user_id_fkey (
            id,
            nama_toko,
            kode_pelaku_usaha,
            status_verifikasi,
            alamat,
            deskripsi,
            no_hp
          )
        `)
        .eq("id", id)
        .single();

      if (error) return { data: null, error };

      const store = Array.isArray((data as any)?.pelaku_usaha) ? (data as any).pelaku_usaha[0] : (data as any)?.pelaku_usaha;
      return {
        data: {
          ...(data as any),
          pelaku_usaha: store || null,
        },
        error: null,
      };
    } catch (err) {
      return { data: null, error: err };
    }
  },

  /**
   * Menghitung statistik ringkasan pengguna berdasarkan role.
   */
  async getUserStats(): Promise<{ data: UserStats; error: any }> {
    try {
      const { data, error } = await (supabase.from("profiles") as any)
        .select("role");

      if (error) {
        return {
          data: { total: 0, customer: 0, pelakuUsaha: 0, admin: 0, pimpinan: 0 },
          error,
        };
      }

      const list: Array<{ role: string }> = (data as Array<{ role: string }>) || [];
      const stats: UserStats = {
        total: list.length,
        customer: list.filter((u) => u.role === "CUSTOMER").length,
        pelakuUsaha: list.filter((u) => u.role === "PELAKU_USAHA").length,
        admin: list.filter((u) => u.role === "ADMIN").length,
        pimpinan: list.filter((u) => u.role === "PIMPINAN").length,
      };

      return { data: stats, error: null };
    } catch (err) {
      return {
        data: { total: 0, customer: 0, pelakuUsaha: 0, admin: 0, pimpinan: 0 },
        error: err,
      };
    }
  },

  /**
   * Memperbarui role pengguna (Khusus ADMIN yang berhak).
   */
  async updateUserRole(id: string, newRole: UserRole): Promise<{ error: any }> {
    try {
      const { error } = await (supabase.from("profiles") as any)
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .eq("id", id);

      return { error };
    } catch (err) {
      return { error: err };
    }
  },

  /**
   * Memperbarui informasi profil pengguna.
   */
  async updateUserProfile(
    id: string,
    updates: { nama?: string; no_hp?: string; jenis_kelamin?: string }
  ): Promise<{ error: any }> {
    try {
      const { error } = await (supabase.from("profiles") as any)
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", id);

      return { error };
    } catch (err) {
      return { error: err };
    }
  },

  /**
   * Menghapus profil pengguna dari tabel profiles (akan cascade ke Pelaku Usaha/data terkait).
   */
  async deleteUser(id: string): Promise<{ error: any }> {
    try {
      const { error } = await (supabase.from("profiles") as any)
        .delete()
        .eq("id", id);

      return { error };
    } catch (err) {
      return { error: err };
    }
  },

  /**
   * Membuat pengguna baru dari panel admin.
   * Menggunakan client Supabase terpisah agar session admin tidak terganggu.
   */
  async createUser(data: {
    email: string;
    password: string;
    nama: string;
    role: UserRole;
    no_hp?: string;
  }): Promise<{ error: any }> {
    try {
      // Buat client terpisah agar signUp tidak menimpa session admin
      const tempClient = createClient(
        supabaseUrl || "https://placeholder.supabase.co",
        supabaseAnonKey || "placeholder-anon-key",
        { auth: { persistSession: false, autoRefreshToken: false } }
      );

      // Trigger pendaftaran publik hanya mengizinkan CUSTOMER/PELAKU_USAHA, jadi buat dulu sebagai CUSTOMER lalu promosikan oleh admin aktif jika targetnya ADMIN atau PIMPINAN.
      const initialRole: UserRole = (data.role === "ADMIN" || data.role === "PIMPINAN") ? "CUSTOMER" : data.role;

      const { data: signUpData, error: signUpError } = await tempClient.auth.signUp({
        email: data.email.trim(),
        password: data.password,
        options: {
          data: {
            nama: data.nama.trim(),
            role: initialRole,
            no_hp: data.no_hp?.trim() || null,
          },
        },
      });

      if (signUpError) return { error: signUpError };

      if (data.role === "ADMIN" || data.role === "PIMPINAN") {
        if (!signUpData.user?.id) {
          return { error: new Error(`User berhasil dibuat, tetapi ID user tidak ditemukan untuk menetapkan role ${data.role}.`) };
        }
        const { error: roleError } = await this.updateUserRole(signUpData.user.id, data.role);
        if (roleError) return { error: roleError };

        if (data.role === "PIMPINAN") {
          const cleanEmail = data.email.trim().toLowerCase();
          await (supabase.from("pimpinan") as any).insert([{
            user_id: signUpData.user.id,
            kode_pimpinan: "PMP-" + Date.now().toString(36).toUpperCase(),
            nama_pimpinan: data.nama.trim(),
            username: cleanEmail.split("@")[0] + "_" + Date.now().toString(36).slice(-3),
            email: cleanEmail,
            no_hp: data.no_hp?.trim() || null,
            jabatan: "Pimpinan Aqrapana",
          }]);
        }
      }

      return { error: null };
    } catch (err) {
      return { error: err };
    }
  },
};
