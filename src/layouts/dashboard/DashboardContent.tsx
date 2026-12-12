// src/layouts/dashboard/DashboardContent.tsx

import { Outlet } from "react-router-dom";

export default function DashboardContent() {
  return (
    <main className="mx-auto w-full max-w-[1520px] flex-1 p-4 sm:p-6 lg:px-8 lg:py-7">
      <Outlet />
    </main>
  );
}
