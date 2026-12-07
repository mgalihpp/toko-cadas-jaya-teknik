import { Suspense } from "react";
import { AdminShell } from "@/components/layout";

export default function MockAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminShell user={{ name: "Admin Cadas", email: "admin@cadasjaya.test" }}>
      <Suspense>{children}</Suspense>
    </AdminShell>
  );
}
