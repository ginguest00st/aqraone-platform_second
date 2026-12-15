import { useState, useEffect } from "react";
import { Link } from "react-router";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import Sidebar from "../../components/ui/Sidebar";
import StatCard from "../../components/ui/StatCard";
import PanelHeader from "../../components/ui/PanelHeader";
import { StatusBadge } from "../../components/ui/Badge";
import { IconArrowRight } from "../../components/ui/Icons";
import { PIMPINAN_SIDEBAR_ITEMS as sidebarItems } from "./PimpinanSidebarItems";
import { useAuth } from "../../app/contexts/AuthContext";
import { pelakuUsahaService } from "../../services/pelakuUsaha.service";
import { productService } from "../../services/product.service";
import { userService } from "../../services/user.service";
import { supabase } from "../../lib/supabase";

const monthlyTrend = [
  { month: "Apr", count: 1200, revenue: 42000000 },
  { month: "Mei", count: 1580, revenue: 58000000 },
  { month: "Jun", count: 1420, revenue: 51000000 },
  { month: "Jul", count: 1890, revenue: 68000000 },
  { month: "Agu", count: 2100, revenue: 75000000 },
  { month: "Sep", count: 2450, revenue: 88000000 },
];

function formatRp(n: number) {
  if (n >= 1000000) return `Rp${(n / 1000000).toFixed(1)}jt`;
  return "Rp" + n.toLocaleString("id-ID");
}

const tooltipStyle = {
  backgroundColor: "#1A1714",
  border: "none",
  borderRadius: 10,
  fontSize: 12,
  color: "#fff",
  boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
};

export default function PimpinanDashboardPage() {
  const { profile, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [totalPelakuUsaha, setTotalPelakuUsaha] = useState(0);
  const [activePelakuUsaha, setActivePelakuUsaha] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    async function loadExecutiveData() {
      try {
        const [puRes, prodRes, userStatsRes, ordRes, repRes] = await Promise.all([
          pelakuUsahaService.getAllPelakuUsaha(),
          productService.getAllProducts(),
          userService.getUserStats(),
          supabase
            .from("orders")
            .select("id, order_number, total_harga, status_order, created_at, pelaku_usaha(nama_toko), payments(payment_status)")
            .order("created_at", { ascending: false }),
          supabase
            .from("reports")
            .select("id, jenis_laporan, nama_file, periode_awal, periode_akhir, created_at, pelaku_usaha(nama_toko)")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

        if (puRes.data) {
          setTotalPelakuUsaha(puRes.data.length);
          setActivePelakuUsaha(puRes.data.filter((u) => u.status_verifikasi === "APPROVED").length);
        }
        if (prodRes.data) setTotalProducts(prodRes.data.length);
        if (userStatsRes.data) setTotalCustomers(userStatsRes.data.customer);

        if (ordRes.data) {
          setTotalOrders(ordRes.data.length);
          const paidSum = ordRes.data
            .filter((o: any) => o.payments?.payment_status === "PAID" || o.status_order === "COMPLETED")
            .reduce((sum: number, o: any) => sum + (Number(o.total_harga) || 0), 0);
          setTotalRevenue(paidSum);
          setRecentOrders(ordRes.data.slice(0, 5));
        }

        if (repRes.data) {
          setRecentReports(repRes.data);
        }
      } catch (err) {
        console.error("Pimpinan dashboard error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadExecutiveData();
  }, []);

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
          title="Dashboard Eksekutif Pimpinan"
          subtitle={`Ringkasan performa platform AqraOne · ${profile?.nama || "Pimpinan Aqrapana"}`}
          avatarLabel={profile?.nama?.[0]?.toUpperCase() || "P"}
          notifCount={recentReports.length}
          showSearch={false}
        />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Welcome Banner */}
          <div className="relative bg-[#1A1714] rounded-[24px] overflow-hidden p-8 flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A1714] via-[#1A1714]/90 to-[#C9A227]/25" />
            <div className="relative z-10">
              <p className="text-[12px] font-bold text-[#EDD882] tracking-widest uppercase mb-2 flex items-center gap-2">
                <span className="w-4 h-px bg-[#EDD882]" /> Executive Overview
              </p>
              <h2 className="text-[28px] md:text-[32px] font-bold text-white mb-2 font-display">
                Selamat Datang, {profile?.nama || "Pimpinan Aqrapana"}
              </h2>
              <p className="text-[14px] text-white/70 max-w-xl">
                Pantau kinerja transaksi, pendapatan, pertumbuhan Pelaku Usaha, serta akses laporan resmi platform secara real-time.
              </p>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard label="Pendapatan Tercatat" value={loading ? "..." : formatRp(totalRevenue)} icon="💰" accent />
            <StatCard label="Total Transaksi" value={loading ? "..." : String(totalOrders)} icon="💳" iconBg="bg-blue-50" />
            <StatCard label="Pelaku Usaha Aktif" value={loading ? "..." : String(activePelakuUsaha)} icon="🏪" iconBg="bg-emerald-50" />
            <StatCard label="Total Pelaku Usaha" value={loading ? "..." : String(totalPelakuUsaha)} icon="📋" />
            <StatCard label="Total Produk" value={loading ? "..." : String(totalProducts)} icon="📦" />
            <StatCard label="Total Customer" value={loading ? "..." : String(totalCustomers)} icon="👥" iconBg="bg-amber-50" />
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-[18px] border border-[#E8E6E1] p-5">
              <div className="mb-4">
                <h3 className="font-semibold text-[14px] text-[#1A1714]">Tren Pendapatan Platform</h3>
                <p className="text-[11px] text-[#ABA9A4]">Finnet Digital Payment</p>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={monthlyTrend}>
                  <defs>
                    <linearGradient id="pimpinanRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C9A227" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#C9A227" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EEE9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#ABA9A4" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#ABA9A4" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000000}jt`} />
                  <Tooltip formatter={(v) => [formatRp(Number(v)), "Revenue"]} contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="revenue" stroke="#C9A227" strokeWidth={2} fill="url(#pimpinanRev)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-[18px] border border-[#E8E6E1] p-5">
              <div className="mb-4">
                <h3 className="font-semibold text-[14px] text-[#1A1714]">Volume Transaksi Bulanan</h3>
                <p className="text-[11px] text-[#ABA9A4]">Tahun 2026</p>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={monthlyTrend} barCategoryGap="35%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EEE9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#ABA9A4" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#ABA9A4" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#F5F4F1" }} />
                  <Bar dataKey="count" fill="#C9A227" radius={[6, 6, 0, 0]} name="Transaksi" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Laporan Terbaru & Transaksi Terbaru */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-[18px] border border-[#E8E6E1] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-[14px] text-[#1A1714]">Laporan Platform Terbaru</h3>
                <Link to="/pimpinan/reports" className="text-[12px] text-[#C9A227] font-semibold hover:underline flex items-center gap-1">
                  Semua Laporan <IconArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {recentReports.length === 0 ? (
                <p className="text-xs text-[#8A8780] py-6 text-center">Belum ada dokumen laporan tersimpan di database.</p>
              ) : (
                <div className="space-y-2.5">
                  {recentReports.map((r) => (
                    <div key={r.id} className="flex items-center justify-between p-3 bg-[#FAFAF8] border border-[#E8E6E1] rounded-xl text-xs">
                      <div className="min-w-0 pr-3">
                        <p className="font-semibold text-[#1A1714] truncate">{r.nama_file}</p>
                        <p className="text-[11px] text-[#7C7770] mt-0.5">
                          {r.jenis_laporan} · {r.pelaku_usaha?.nama_toko || "Seluruh Platform"}
                        </p>
                      </div>
                      <span className="text-[11px] text-[#ABA9A4] shrink-0">
                        {new Date(r.periode_akhir).toLocaleDateString("id-ID")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-[18px] border border-[#E8E6E1] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-[14px] text-[#1A1714]">Transaksi Terbaru</h3>
                <Link to="/pimpinan/transactions" className="text-[12px] text-[#C9A227] font-semibold hover:underline flex items-center gap-1">
                  Semua Transaksi <IconArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {recentOrders.length === 0 ? (
                <p className="text-xs text-[#8A8780] py-6 text-center">Belum ada data transaksi.</p>
              ) : (
                <div className="space-y-2.5">
                  {recentOrders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between p-3 bg-[#FAFAF8] border border-[#E8E6E1] rounded-xl text-xs">
                      <div className="min-w-0 pr-3">
                        <p className="font-mono font-bold text-[#C9A227]">{o.order_number}</p>
                        <p className="text-[11px] text-[#7C7770] mt-0.5 truncate">{o.pelaku_usaha?.nama_toko || "Pelaku Usaha"}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-[#1A1714]">{formatRp(Number(o.total_harga) || 0)}</p>
                        <StatusBadge status={o.payments?.payment_status || "PENDING"} type="payment" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
