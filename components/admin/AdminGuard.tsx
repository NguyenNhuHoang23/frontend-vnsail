"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  Home,
  Info,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Newspaper,
  Ship,
  Tags,
  Users,
  X,
} from "lucide-react";
import {
  AdminUser,
  adminLogout,
  fetchAdminMe,
  getStoredAdminUser,
} from "@/lib/admin-auth";

type Props = {
  children: React.ReactNode;
};

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, match: "exact" as const },
  { href: "/admin/home", label: "Homepage", icon: Home, match: "prefix" as const },
  { href: "/admin/about", label: "About Us", icon: Info, match: "prefix" as const },
  { href: "/admin/tours", label: "Tours", icon: Ship, match: "prefix" as const },
  { href: "/admin/categories", label: "Categories", icon: Tags, match: "prefix" as const },
  { href: "/admin/destinations", label: "Destinations", icon: MapPin, match: "prefix" as const },
  { href: "/admin/news", label: "News", icon: Newspaper, match: "prefix" as const },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarDays, match: "prefix" as const },
  { href: "/admin/contacts", label: "Contacts", icon: Users, match: "prefix" as const },
  { href: "/admin/contact", label: "Contact Us", icon: MessageCircle, match: "prefix" as const },
  { href: "/admin/password", label: "Change password", icon: KeyRound, match: "prefix" as const },
];

function isActive(pathname: string | null, href: string, match: "exact" | "prefix") {
  if (!pathname) return false;
  if (match === "exact") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminGuard({ children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const cached = getStoredAdminUser();
      if (cached) setUser(cached);
      const me = await fetchAdminMe();
      if (!active) return;
      if (!me) {
        router.replace("/admin/login");
        return;
      }
      setUser(me);
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, [router, pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const onLogout = async () => {
    await adminLogout();
    router.replace("/admin/login");
  };

  if (!ready || !user) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-muted">
        Loading admin…
      </div>
    );
  }

  const sidebar = (
    <aside className="flex h-full w-[260px] flex-col border-r border-[var(--line)] bg-white">
      <div className="border-b border-[var(--line)] px-5 py-5">
        <p className="font-[family-name:var(--font-display)] text-lg font-bold text-brand-deep">
          VNSAILS Admin
        </p>
        <p className="mt-0.5 text-xs text-muted">Control panel</p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href, item.match);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-[#dff3f2] text-accent"
                  : "text-muted hover:bg-[#f4f7f8] hover:text-brand-deep"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--line)] p-4">
        <div className="mb-3 rounded-xl bg-[#f7fbfc] px-3 py-3">
          <p className="truncate text-sm font-semibold text-brand-deep">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2.5 text-sm font-semibold text-brand-deep transition hover:border-accent hover:text-accent"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen lg:flex">
      <div className="sticky top-0 z-30 hidden h-screen shrink-0 lg:block">{sidebar}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-[260px] shadow-xl">{sidebar}</div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--line)] bg-white/95 px-4 backdrop-blur lg:hidden">
          <p className="font-[family-name:var(--font-display)] text-base font-bold text-brand-deep">
            VNSAILS Admin
          </p>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg border border-[var(--line)] p-2 text-brand-deep"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
