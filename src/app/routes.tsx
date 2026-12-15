import { lazy } from "react";
import { createBrowserRouter } from "react-router";
import ProtectedRoute from "./guards/ProtectedRoute";

// Customer & Public Pages
const LoginPage = lazy(() => import("../pages/customer/LoginPage"));
const RegisterPage = lazy(() => import("../pages/customer/RegisterPage"));
const HomePage = lazy(() => import("../pages/customer/HomePage"));
const ProductSearchPage = lazy(() => import("../pages/customer/ProductSearchPage"));
const ProductDetailPage = lazy(() => import("../pages/customer/ProductDetailPage"));
const CartPage = lazy(() => import("../pages/customer/CartPage"));
const CheckoutPage = lazy(() => import("../pages/customer/CheckoutPage"));
const PaymentPage = lazy(() => import("../pages/customer/PaymentPage"));
const PaymentStatusPage = lazy(() => import("../pages/customer/PaymentStatusPage"));
const FinnetCallbackPage = lazy(() => import("../pages/customer/FinnetCallbackPage"));
const OrderHistoryPage = lazy(() => import("../pages/customer/OrderHistoryPage"));
const OrderDetailPage = lazy(() => import("../pages/customer/OrderDetailPage"));
const PelakuUsahaStorePage = lazy(() => import("../pages/customer/PelakuUsahaStorePage"));
const CustomerProfilePage = lazy(() => import("../pages/customer/CustomerProfilePage"));

// Pelaku Usaha Pages
const PelakuUsahaRegisterPage = lazy(() => import("../pages/pelaku-usaha/PelakuUsahaRegisterPage"));
const PelakuUsahaDashboardPage = lazy(() => import("../pages/pelaku-usaha/PelakuUsahaDashboardPage"));
const PelakuUsahaStoreProfil = lazy(() => import("../pages/pelaku-usaha/PelakuUsahaStoreProfil"));
const PelakuUsahaProductsPage = lazy(() => import("../pages/pelaku-usaha/PelakuUsahaProductsPage"));
const PelakuUsahaAddProductPage = lazy(() => import("../pages/pelaku-usaha/PelakuUsahaAddProductPage"));
const PelakuUsahaTransactionsPage = lazy(() => import("../pages/pelaku-usaha/PelakuUsahaTransactionsPage"));
const PelakuUsahaOrderDetailPage = lazy(() => import("../pages/pelaku-usaha/PelakuUsahaOrderDetailPage"));
const PelakuUsahaHistoryPage = lazy(() => import("../pages/pelaku-usaha/PelakuUsahaHistoryPage"));
const PelakuUsahaReportPage = lazy(() => import("../pages/pelaku-usaha/PelakuUsahaReportPage"));

// Admin Pages
const AdminDashboardPage = lazy(() => import("../pages/admin/AdminDashboardPage"));
const AdminManagePage = lazy(() => import("../pages/admin/AdminManagePage"));
const AdminPelakuUsahaPage = lazy(() => import("../pages/admin/AdminPelakuUsahaPage"));
const AdminVerifyPelakuUsahaPage = lazy(() => import("../pages/admin/AdminVerifyPelakuUsahaPage"));
const AdminCategoryPage = lazy(() => import("../pages/admin/AdminCategoryPage"));
const AdminProductMonitorPage = lazy(() => import("../pages/admin/AdminProductMonitorPage"));
const AdminTransactionPage = lazy(() => import("../pages/admin/AdminTransactionPage"));
const AdminReportPage = lazy(() => import("../pages/admin/AdminReportPage"));

// Pimpinan Pages
const PimpinanDashboardPage = lazy(() => import("../pages/pimpinan/PimpinanDashboardPage"));
const PimpinanReportPage = lazy(() => import("../pages/pimpinan/PimpinanReportPage"));
const PimpinanTransactionPage = lazy(() => import("../pages/pimpinan/PimpinanTransactionPage"));
const PimpinanPelakuUsahaPage = lazy(() => import("../pages/pimpinan/PimpinanPelakuUsahaPage"));

// Shared Pages
const DesignSystemPage = lazy(() => import("../pages/shared/DesignSystemPage"));
const NotFoundPage = lazy(() => import("../pages/shared/NotFoundPage"));
const UnauthorizedPage = lazy(() => import("../pages/shared/UnauthorizedPage"));

// Guard Layout Wrappers
const AdminGuardLayout = () => <ProtectedRoute allowedRoles={["ADMIN"]} />;
const PimpinanGuardLayout = () => <ProtectedRoute allowedRoles={["PIMPINAN"]} />;
const PelakuUsahaGuardLayout = () => <ProtectedRoute allowedRoles={["PELAKU_USAHA"]} />;
const AuthenticatedGuardLayout = () => <ProtectedRoute allowedRoles={["CUSTOMER", "PELAKU_USAHA", "ADMIN", "PIMPINAN"]} />;

export const router = createBrowserRouter([
  // ==========================================
  // 1. RUTE PUBLIK (Dapat diakses siapapun)
  // ==========================================
  { path: "/", Component: HomePage },
  { path: "/home", Component: HomePage },
  { path: "/login", Component: LoginPage },
  { path: "/register", Component: RegisterPage },
  { path: "/register/pelaku-usaha", Component: PelakuUsahaRegisterPage },
  { path: "/pelaku-usaha/register", Component: PelakuUsahaRegisterPage },
  { path: "/products", Component: ProductSearchPage },
  { path: "/products/:id", Component: ProductDetailPage },
  { path: "/store/:id", Component: PelakuUsahaStorePage },
  { path: "/cart", Component: CartPage },
  { path: "/design-system", Component: DesignSystemPage },
  { path: "/unauthorized", Component: UnauthorizedPage },

  // ==========================================
  // 2. RUTE ADMIN (Hanya Role ADMIN)
  // ==========================================
  {
    Component: AdminGuardLayout,
    children: [
      { path: "/admin", Component: AdminDashboardPage },
      { path: "/admin/admins", Component: AdminManagePage },
      { path: "/admin/users", Component: AdminManagePage },
      { path: "/admin/pelaku-usaha", Component: AdminPelakuUsahaPage },
      { path: "/admin/pelaku-usaha/verify", Component: AdminVerifyPelakuUsahaPage },
      { path: "/admin/categories", Component: AdminCategoryPage },
      { path: "/admin/products", Component: AdminProductMonitorPage },
      { path: "/admin/transactions", Component: AdminTransactionPage },
      { path: "/admin/reports", Component: AdminReportPage },
    ],
  },

  // ==========================================
  // 2B. RUTE PIMPINAN (Hanya Role PIMPINAN)
  // ==========================================
  {
    Component: PimpinanGuardLayout,
    children: [
      { path: "/pimpinan", Component: PimpinanDashboardPage },
      { path: "/pimpinan/reports", Component: PimpinanReportPage },
      { path: "/pimpinan/transactions", Component: PimpinanTransactionPage },
      { path: "/pimpinan/pelaku-usaha", Component: PimpinanPelakuUsahaPage },
    ],
  },

  // ==========================================
  // 3. RUTE PELAKU USAHA (Hanya Role PELAKU_USAHA)
  // ==========================================
  {
    Component: PelakuUsahaGuardLayout,
    children: [
      { path: "/pelaku-usaha/dashboard", Component: PelakuUsahaDashboardPage },
      { path: "/pelaku-usaha/store", Component: PelakuUsahaStoreProfil },
      { path: "/pelaku-usaha/products", Component: PelakuUsahaProductsPage },
      { path: "/pelaku-usaha/products/add", Component: PelakuUsahaAddProductPage },
      { path: "/pelaku-usaha/transactions", Component: PelakuUsahaTransactionsPage },
      { path: "/pelaku-usaha/transactions/:id", Component: PelakuUsahaOrderDetailPage },
      { path: "/pelaku-usaha/history", Component: PelakuUsahaHistoryPage },
      { path: "/pelaku-usaha/report", Component: PelakuUsahaReportPage },
    ],
  },

  // ==========================================
  // 4. RUTE PRIVAT CUSTOMER / USER TERAUTENTIKASI
  // ==========================================
  {
    Component: AuthenticatedGuardLayout,
    children: [
      { path: "/profile", Component: CustomerProfilePage },
      { path: "/checkout", Component: CheckoutPage },
      { path: "/payment", Component: PaymentPage },
      { path: "/payment/status", Component: PaymentStatusPage },
      { path: "/payment/callback", Component: FinnetCallbackPage },
      { path: "/orders", Component: OrderHistoryPage },
      { path: "/orders/:id", Component: OrderDetailPage },
    ],
  },

  // ==========================================
  // 5. CATCH-ALL (404 Not Found)
  // ==========================================
  { path: "*", Component: NotFoundPage },
]);
