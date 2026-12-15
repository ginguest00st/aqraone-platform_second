import type { NavItem } from "../../components/ui/Sidebar";
import {
  IconBarChart,
  IconCreditCard,
  IconDashboard,
  IconLogout,
  IconStore,
} from "../../components/ui/Icons";

export const PIMPINAN_SIDEBAR_ITEMS: NavItem[] = [
  { to: "/pimpinan", label: "Dashboard", icon: <IconDashboard className="w-4 h-4" /> },
  { to: "/pimpinan/reports", label: "Laporan Eksekutif", icon: <IconBarChart className="w-4 h-4" /> },
  { to: "/pimpinan/transactions", label: "Monitoring Transaksi", icon: <IconCreditCard className="w-4 h-4" /> },
  { to: "/pimpinan/pelaku-usaha", label: "Monitoring Pelaku Usaha", icon: <IconStore className="w-4 h-4" /> },
  { to: "/login", label: "Keluar", icon: <IconLogout className="w-4 h-4" /> },
];
