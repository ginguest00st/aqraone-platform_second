import { supabase } from "../lib/supabase";
import type { KategoriProduk, KategoriPelakuUsaha, GeneralStatus } from "../types/database.types";

export interface CategoryPayload {
  nama_kategori: string;
  deskripsi?: string | null;
  icon?: string | null;
  status: GeneralStatus;
}

export const categoryService = {
  // --- Kategori Produk ---
  async getKategoriProduk(): Promise<{ data: KategoriProduk[]; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from("kategori_produk")
        .select("*")
        .order("nama_kategori", { ascending: true });

      if (error) throw error;
      return { data: (data as KategoriProduk[]) || [], error: null };
    } catch (err: unknown) {
      return { data: [], error: err as Error };
    }
  },

  async createKategoriProduk(payload: CategoryPayload): Promise<{ data: KategoriProduk | null; error: Error | null }> {
    try {
      const { data, error } = await (supabase.from("kategori_produk") as any)
        .insert([{
          nama_kategori: payload.nama_kategori.trim(),
          deskripsi: payload.deskripsi?.trim() || null,
          icon: payload.icon?.trim() || "📦",
          status: payload.status,
        }])
        .select()
        .single();

      if (error) throw error;
      return { data: data as KategoriProduk, error: null };
    } catch (err: unknown) {
      return { data: null, error: err as Error };
    }
  },

  async updateKategoriProduk(id: string, payload: Partial<CategoryPayload>): Promise<{ data: KategoriProduk | null; error: Error | null }> {
    try {
      const { data, error } = await (supabase.from("kategori_produk") as any)
        .update(payload)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return { data: data as KategoriProduk, error: null };
    } catch (err: unknown) {
      return { data: null, error: err as Error };
    }
  },

  async deleteKategoriProduk(id: string): Promise<{ error: Error | null }> {
    try {
      const { error } = await supabase
        .from("kategori_produk")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return { error: null };
    } catch (err: unknown) {
      return { error: err as Error };
    }
  },

  // --- Kategori Pelaku Usaha ---
  async getKategoriPelakuUsaha(): Promise<{ data: KategoriPelakuUsaha[]; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from("kategori_pelaku_usaha")
        .select("*")
        .order("nama_kategori", { ascending: true });

      if (error) throw error;
      return { data: (data as KategoriPelakuUsaha[]) || [], error: null };
    } catch (err: unknown) {
      return { data: [], error: err as Error };
    }
  },

  async createKategoriPelakuUsaha(payload: CategoryPayload): Promise<{ data: KategoriPelakuUsaha | null; error: Error | null }> {
    try {
      const { data, error } = await (supabase.from("kategori_pelaku_usaha") as any)
        .insert([{
          nama_kategori: payload.nama_kategori.trim(),
          deskripsi: payload.deskripsi?.trim() || null,
          icon: payload.icon?.trim() || "🏪",
          status: payload.status,
        }])
        .select()
        .single();

      if (error) throw error;
      return { data: data as KategoriPelakuUsaha, error: null };
    } catch (err: unknown) {
      return { data: null, error: err as Error };
    }
  },

  async updateKategoriPelakuUsaha(id: string, payload: Partial<CategoryPayload>): Promise<{ data: KategoriPelakuUsaha | null; error: Error | null }> {
    try {
      const { data, error } = await (supabase.from("kategori_pelaku_usaha") as any)
        .update(payload)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return { data: data as KategoriPelakuUsaha, error: null };
    } catch (err: unknown) {
      return { data: null, error: err as Error };
    }
  },

  async deleteKategoriPelakuUsaha(id: string): Promise<{ error: Error | null }> {
    try {
      const { error } = await supabase
        .from("kategori_pelaku_usaha")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return { error: null };
    } catch (err: unknown) {
      return { error: err as Error };
    }
  },
};
