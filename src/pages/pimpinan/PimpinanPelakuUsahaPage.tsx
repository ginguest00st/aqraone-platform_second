import { useState, useEffect } from "react";
import Sidebar from "../../components/ui/Sidebar";
import Table from "../../components/ui/Table";
import PanelHeader from "../../components/ui/PanelHeader";
import { StatusBadge } from "../../components/ui/Badge";
import { PIMPINAN_SIDEBAR_ITEMS as sidebarItems } from "./PimpinanSidebarItems";
import { useAuth } from "../../app/contexts/AuthContext";
import { pelakuUsahaService, type PelakuUsahaWithCategory } from "../../services/pelakuUsaha.service";

export default function PimpinanPelakuUsahaPage() {
  const { profile, logout } = useAuth();
  const [list, setList] = useState<PelakuUsahaWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      const { data } = await pelakuUsahaService.getAllPelakuUsaha("ALL", search);
      setList(data);
      setLoading(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const columns = [
    {
      key: "nama_toko",
      header: "Nama Toko & Kode",
      render: (r: PelakuUsahaWithCategory) => (
        <div>
          <span className="font-semibold text-[#1A1714] block text-xs">{r.nama_toko}</span>
          <span className="text-[11px] font-mono text-[#C9A227]">{r.kode_pelaku_usaha}</span>
        </div>
      ),
    },
    { key: "pemilik", header: "Pemilik", render: (r: PelakuUsahaWithCategory) => <span className="text-xs text-[#202020]">{r.nama_pelaku_usaha}</span> },
    { key: "kategori", header: "Kategori", render: (r: PelakuUsahaWithCategory) => <span className="text-xs text-[#6B6B6B]">{r.kategori_pelaku_usaha?.nama_kategori || "Umum"}</span> },
    { key: "kontak", header: "Kontak", render: (r: PelakuUsahaWithCategory) => <span className="text-xs text-[#6B6B6B]">{r.no_hp}</span> },
    { key: "status", header: "Status", render: (r: PelakuUsahaWithCategory) => <StatusBadge status={r.status_verifikasi} type="verify" /> },
  ];

  return (
    <div className="flex h-screen bg-[#FAFAF8] overflow-hidden">
      <Sidebar
        items={sidebarItems}
        onItemClick={(item) => {
          if (item.to === "/login") logout();
        }}
        logo={
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#C9A227] rounded-[9px] flex items-center justify-center shadow-[0_2px_8px_rgba(201,162,39,0.35)]">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L4 7.5v7h10v-7L9 2z" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M7 14.5v-4h4v4" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-[13px] text-white">Aqra<span className="text-[#C9A227]">One</span></p>
              <p className="text-[10px] text-white/40 tracking-wide">Pimpinan Panel</p>
            </div>
          </div>
        }
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <PanelHeader
          title="Monitoring Pelaku Usaha"
          subtitle={`${list.length} mitra Pelaku Usaha terdaftar`}
          avatarLabel={profile?.nama?.[0]?.toUpperCase() || "P"}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Cari nama toko atau pemilik..."
        />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="bg-white rounded-[18px] border border-[#E8E6E1] p-5">
            <Table columns={columns} data={list} loading={loading} emptyMessage="Tidak ada data Pelaku Usaha ditemukan." />
          </div>
        </main>
      </div>
    </div>
  );
}
