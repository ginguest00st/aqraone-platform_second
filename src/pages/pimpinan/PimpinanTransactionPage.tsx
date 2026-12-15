import { useState, useEffect } from "react";
import Sidebar from "../../components/ui/Sidebar";
import Table from "../../components/ui/Table";
import PanelHeader from "../../components/ui/PanelHeader";
import { StatusBadge } from "../../components/ui/Badge";
import { PIMPINAN_SIDEBAR_ITEMS as sidebarItems } from "./PimpinanSidebarItems";
import { useAuth } from "../../app/contexts/AuthContext";
import { supabase } from "../../lib/supabase";

function formatRp(n: number) {
  return "Rp" + n.toLocaleString("id-ID");
}

export default function PimpinanTransactionPage() {
  const { profile, logout } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadOrders() {
      setLoading(true);
      try {
        const { data } = await supabase
          .from("orders")
          .select("id, order_number, total_harga, ongkir, status_order, created_at, pelaku_usaha(nama_toko), profiles:customer_id(nama), payments(payment_reference, payment_method, payment_status)")
          .order("created_at", { ascending: false });
        if (data) setOrders(data);
      } catch (err) {
        console.error("Gagal memuat transaksi pimpinan:", err);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  const filtered = orders.filter((o) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (o.order_number || "").toLowerCase().includes(q) ||
      (o.pelaku_usaha?.nama_toko || "").toLowerCase().includes(q) ||
      (o.profiles?.nama || "").toLowerCase().includes(q)
    );
  });

  const columns = [
    { key: "order_number", header: "Order ID", render: (r: any) => <span className="font-mono text-xs font-bold text-[#C9A227]">{r.order_number}</span> },
    { key: "customer", header: "Pembeli", render: (r: any) => <span className="text-xs font-medium text-[#1A1714]">{r.profiles?.nama || "—"}</span> },
    { key: "toko", header: "Pelaku Usaha", render: (r: any) => <span className="text-xs text-[#6B6B6B]">{r.pelaku_usaha?.nama_toko || "—"}</span> },
    { key: "method", header: "Metode", render: (r: any) => <span className="text-xs text-[#6B6B6B]">{r.payments?.payment_method || "—"}</span> },
    { key: "total", header: "Total", render: (r: any) => <span className="text-xs font-bold text-[#1A1714]">{formatRp(Number(r.total_harga) || 0)}</span> },
    { key: "pay", header: "Pembayaran", render: (r: any) => <StatusBadge status={r.payments?.payment_status || "PENDING"} type="payment" /> },
    { key: "status", header: "Status Order", render: (r: any) => <StatusBadge status={r.status_order || "PENDING"} type="order" /> },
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
          title="Monitoring Transaksi"
          subtitle={`${filtered.length} transaksi tercatat di platform`}
          avatarLabel={profile?.nama?.[0]?.toUpperCase() || "P"}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Cari order ID, pembeli, atau toko..."
        />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="bg-white rounded-[18px] border border-[#E8E6E1] p-5">
            <Table columns={columns} data={filtered} loading={loading} emptyMessage="Tidak ada transaksi ditemukan." />
          </div>
        </main>
      </div>
    </div>
  );
}
