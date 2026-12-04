import { Outlet } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-canvas-light text-ink lg:flex">
      <AdminSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-10 md:px-10 lg:py-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
