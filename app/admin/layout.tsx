import type { Metadata } from "next";
import { ToastProvider } from "@/components/admin/ToastProvider";

export const metadata: Metadata = {
  title: "Admin — VNSAILS",
  description: "VNSAILS admin panel",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f4f7f8] text-brand-deep">
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}
