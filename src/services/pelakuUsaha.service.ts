import { supabase } from "../lib/supabase";
import type { PelakuUsaha, PelakuUsahaStatus } from "../types/database.types";

export interface PelakuUsahaWithCategory extends PelakuUsaha {
  kategori_pelaku_usaha?: {
    nama_kategori: string;
    icon: string | null;
  } | null;
}

export const pelakuUsahaService = {
  // Ambil profil Pelaku Usaha berdasarkan user_id (pengguna yang sedang login)
  async getPelakuUsahaByUserId(userId: string): Promise<{ data: PelakuUsahaWithCategory | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from("pelaku_usaha")
        .select("*, kategori_pelaku_usaha(nama_kategori, icon)")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;
      return { data: (data as unknown as PelakuUsahaWithCategory) || null, error: null };
    } catch (err: unknown) {
      return { data: null, error: err as Error };
    }
  },

  // Ambil seluruh daftar Pelaku Usaha untuk Admin (dengan filter status dan pencarian)
  async getAllPelakuUsaha(statusFilter?: string, search?: string): Promise<{ data: PelakuUsahaWithCategory[]; error: Error | null }> {
    try {
      let query = supabase
        .from("pelaku_usaha")
        .select("*, kategori_pelaku_usaha(nama_kategori, icon)")
        .order("created_at", { ascending: false });

      if (statusFilter && statusFilter !== "ALL") {
        query = query.eq("status_verifikasi", statusFilter as PelakuUsahaStatus);
      }

      if (search && search.trim()) {
        const term = `%${search.trim()}%`;
        query = query.or(`nama_toko.ilike.${term},nama_pelaku_usaha.ilike.${term}`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return { data: (data as unknown as PelakuUsahaWithCategory[]) || [], error: null };
    } catch (err: unknown) {
      return { data: [], error: err as Error };
    }
  },

  // Ambil Pelaku Usaha yang berstatus PENDING untuk diverifikasi oleh Admin
  async getPendingPelakuUsaha(): Promise<{ data: PelakuUsahaWithCategory[]; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from("pelaku_usaha")
        .select("*, kategori_pelaku_usaha(nama_kategori, icon)")
        .eq("status_verifikasi", "PENDING")
        .order("created_at", { ascending: true });

      if (error) throw error;
      return { data: (data as unknown as PelakuUsahaWithCategory[]) || [], error: null };
    } catch (err: unknown) {
      return { data: [], error: err as Error };
    }
  },

  // Verifikasi atau ubah status Pelaku Usaha oleh Admin (Approve / Reject / Suspend)
  async verifyPelakuUsaha(
    pelakuUsahaId: string,
    status: PelakuUsahaStatus,
    adminId: string,
    catatan?: string
  ): Promise<{ data: PelakuUsaha | null; error: Error | null }> {
    try {
      const updates: Record<string, unknown> = {
        status_verifikasi: status,
        verified_at: new Date().toISOString(),
        verified_by: adminId,
        catatan_verifikasi: catatan || null,
      };

      const { data, error } = await (supabase.from("pelaku_usaha") as any)
        .update(updates)
        .eq("id", pelakuUsahaId)
        .select()
        .single();

      if (error) throw error;
      return { data: data as PelakuUsaha, error: null };
    } catch (err: unknown) {
      return { data: null, error: err as Error };
    }
  },

  // Update profil toko oleh pemilik Pelaku Usaha
  async updatePelakuUsaha(
    pelakuUsahaId: string,
    updates: Partial<Omit<PelakuUsaha, "id" | "user_id" | "kode_pelaku_usaha" | "status_verifikasi">>
  ): Promise<{ data: PelakuUsaha | null; error: Error | null }> {
    try {
      const { data, error } = await (supabase.from("pelaku_usaha") as any)
        .update(updates)
        .eq("id", pelakuUsahaId)
        .select()
        .single();

      if (error) throw error;
      return { data: data as PelakuUsaha, error: null };
    } catch (err: unknown) {
      return { data: null, error: err as Error };
    }
  },
};
