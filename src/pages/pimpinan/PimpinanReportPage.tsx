import { useState, useEffect } from "react";
import Sidebar from "../../components/ui/Sidebar";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import PanelHeader from "../../components/ui/PanelHeader";
import { PIMPINAN_SIDEBAR_ITEMS as sidebarItems } from "./PimpinanSidebarItems";
import { useAuth } from "../../app/contexts/AuthContext";
import { supabase } from "../../lib/supabase";

function formatRp(n: number) {
  return "Rp" + n.toLocaleString("id-ID");
}

export default function PimpinanReportPage() {
  const { profile, logout } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [filterType, setFilterType] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalTx: 0, paidTx: 0, totalRevenue: 0, totalPelakuUsaha: 0 });

  useEffect(() => {
    async function loadReports() {
      setLoading(true);
      try {
        const [repRes, payRes, puRes] = await Promise.all([
          supabase
            .from("reports")
            .select("*, pelaku_usaha(nama_toko), payments(payment_reference, payment_method, amount, payment_status)")
            .order("created_at", { ascending: false }),
          supabase.from("payments").select("amount, payment_status"),
          supabase.from("pelaku_usaha").select("id", { count: "exact", head: true }),
        ]);

        if (repRes.data) setReports(repRes.data);

        const payList = payRes.data || [];
        const paidList = payList.filter((p: any) => p.payment_status === "PAID");
        const rev = paidList.reduce((acc: number, p: any) => acc + (Number(p.amount) || 0), 0);

        setStats({
          totalTx: payList.length,
          paidTx: paidList.length,
          totalRevenue: rev,
          totalPelakuUsaha: puRes.count || 0,
        });
      } catch (err) {
        console.error("Gagal memuat laporan pimpinan:", err);
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, []);

  const filteredReports = reports.filter((r) => filterType === "ALL" || r.jenis_laporan === filterType);

  const handleExportCsv = () => {
    const headers = ["Nama File", "Jenis Laporan", "Toko / Entitas", "Periode Awal", "Periode Akhir", "Referensi Pembayaran"];
    const rows = filteredReports.map((r) => [
      r.nama_file,
      r.jenis_laporan,
      r.pelaku_usaha?.nama_toko || "Seluruh Platform",
      r.periode_awal,
      r.periode_akhir,
      r.payments?.payment_reference || "-",
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Laporan_Pimpinan_AqraOne_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    { key: "nama_file", header: "Nama Dokumen", render: (r: any) => <span className="font-medium text-[#1A1714] text-xs">{r.nama_file}</span> },
    { key: "jenis_laporan", header: "Jenis Laporan", render: (r: any) => <span className="font-mono text-[11px] text-[#C9A227] bg-[#FDF6E3] px-2 py-0.5 rounded">{r.jenis_laporan}</span> },
    { key: "toko", header: "Entitas / Toko", render: (r: any) => <span className="text-xs text-[#7C7770]">{r.pelaku_usaha?.nama_toko || "Seluruh Platform"}</span> },
    {
      key: "periode",
      header: "Periode",
      render: (r: any) => (
        <span className="text-xs text-[#7C7770]">
          {new Date(r.periode_awal).toLocaleDateString("id-ID")} – {new Date(r.periode_akhir).toLocaleDateString("id-ID")}
        </span>
      ),
    },
    {
      key: "payment",
      header: "Ref. Pembayaran",
      render: (r: any) => <span className="font-mono text-[11px] text-[#6B6B6B]">{r.payments?.payment_reference || "—"}</span>,
    },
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
          title="Laporan Eksekutif Platform"
          subtitle="Rekapitulasi laporan transaksi, penjualan, dan pelaku usaha"
          avatarLabel={profile?.nama?.[0]?.toUpperCase() || "P"}
          showSearch={false}
          actions={
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => window.print()}>
                Cetak
              </Button>
              <Button variant="primary" size="sm" onClick={handleExportCsv}>
                Export CSV
              </Button>
            </div>
          }
        />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Pembayaran" value={String(stats.totalTx)} icon="💳" />
            <StatCard label="Pembayaran Lunas" value={String(stats.paidTx)} icon="✅" iconBg="bg-emerald-50" />
            <StatCard label="Total Pendapatan" value={formatRp(stats.totalRevenue)} icon="💰" accent />
            <StatCard label="Total Pelaku Usaha" value={String(stats.totalPelakuUsaha)} icon="🏪" iconBg="bg-blue-50" />
          </div>

          <div className="flex gap-2 flex-wrap">
            {[
              { key: "ALL", label: "Semua Laporan" },
              { key: "TRANSAKSI_PLATFORM", label: "Laporan Transaksi" },
              { key: "PENJUALAN_PELAKU_USAHA", label: "Laporan Penjualan" },
              { key: "REKAP_PELAKU_USAHA", label: "Laporan Pelaku Usaha" },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilterType(f.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  filterType === f.key
                    ? "bg-[#C9A227] text-white shadow-xs"
                    : "bg-white border border-[#E8E6E1] text-[#6B6B6B] hover:border-[#C9A227]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-[18px] border border-[#E8E6E1] p-5">
            <Table
              columns={columns}
              data={filteredReports}
              loading={loading}
              emptyMessage="Belum ada data laporan untuk filter ini."
            />
          </div>
        </main>
      </div>
    </div>
  );
}
