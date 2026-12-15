import { Suspense } from "react";
import { RouterProvider } from "react-router";
import { router } from "./app/routes";

function PageLoader() {
  return (
    <div className="min-h-screen bg-[#F8F8F6] flex flex-col items-center justify-center p-6">
      <div className="w-10 h-10 border-3 border-[#D4AF37] border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-xs text-[#6B6B6B] font-medium">Memuat halaman...</p>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}
