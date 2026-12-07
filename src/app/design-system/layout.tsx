import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { DocsSidebar } from "./_components/docs-sidebar";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-docs",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Cadas Jaya Teknik Design System",
  description:
    "Foundations, primitives and composites of Cadas Jaya Teknik. Browse every variant and state and copy the code.",
};

export default function DesignSystemLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${jakarta.variable} ds-page-gradient fixed inset-0 z-40 overflow-y-auto font-[family-name:var(--font-docs)] text-ds-fg`}
    >
      <div className="flex min-h-screen">
        <DocsSidebar />
        <div className="min-w-0 flex-1 p-2 lg:pl-0">
          <main className="ds-panel-shadow min-h-[calc(100vh-16px)] rounded-[20px] bg-white has-data-[slot=home]:bg-transparent has-data-[slot=home]:shadow-none">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
