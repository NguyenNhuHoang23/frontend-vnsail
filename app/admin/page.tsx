"use client";

import Link from "next/link";
import { CalendarDays, Home, Info, KeyRound, MapPin, MessageCircle, Newspaper, Ship, Tags, Users } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";

const cards = [
  {
    title: "Homepage",
    value: "Edit",
    hint: "Hero, sections, packages, reviews",
    icon: Home,
    href: "/admin/home",
  },
  {
    title: "About Us",
    value: "Edit",
    hint: "Story, mission, why choose us",
    icon: Info,
    href: "/admin/about",
  },
  {
    title: "Cruise tours",
    value: "CRUD",
    hint: "Create and edit detail tours",
    icon: Ship,
    href: "/admin/tours",
  },
  {
    title: "Categories",
    value: "CRUD",
    hint: "Cruise types and images",
    icon: Tags,
    href: "/admin/categories",
  },
  {
    title: "Destinations",
    value: "CRUD",
    hint: "Bays and destinations list",
    icon: MapPin,
    href: "/admin/destinations",
  },
  {
    title: "News",
    value: "CRUD",
    hint: "Markdown articles & images",
    icon: Newspaper,
    href: "/admin/news",
  },
  {
    title: "Contact Us",
    value: "Edit",
    hint: "Phone, Zalo, email, offices",
    icon: MessageCircle,
    href: "/admin/contact",
  },
  {
    title: "Bookings",
    value: "List",
    hint: "Tour booking requests",
    icon: CalendarDays,
    href: "/admin/bookings",
  },
  {
    title: "Contacts",
    value: "List",
    hint: "Contact form submissions",
    icon: Users,
    href: "/admin/contacts",
  },
  {
    title: "Change password",
    value: "Account",
    hint: "Update your admin login password",
    icon: KeyRound,
    href: "/admin/password",
  },
] as const;

export default function AdminDashboardPage() {
  return (
    <AdminGuard>
      <div className="space-y-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-muted">
            You are signed in to the VNSAILS admin panel.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_10px_28px_rgba(13,58,77,0.06)] transition hover:border-accent"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-muted">{card.title}</p>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#dff3f2] text-accent">
                  <card.icon className="h-5 w-5" />
                </span>
              </div>
              <p className="text-3xl font-bold text-brand-deep">{card.value}</p>
              <p className="mt-1 text-xs text-muted">{card.hint}</p>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_10px_28px_rgba(13,58,77,0.06)]">
          <h2 className="text-base font-bold text-brand-deep">News APIs</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>• <code className="text-brand-deep">GET /api/news</code> · public list</li>
            <li>• <code className="text-brand-deep">GET /api/news/{`{slug}`}</code> · public detail</li>
            <li>• <code className="text-brand-deep">GET /api/admin/news</code></li>
            <li>• <code className="text-brand-deep">POST /api/admin/news</code></li>
            <li>• <code className="text-brand-deep">PUT /api/admin/news/{`{id}`}</code></li>
            <li>• <code className="text-brand-deep">DELETE /api/admin/news/{`{id}`}</code></li>
          </ul>
        </div>
      </div>
    </AdminGuard>
  );
}
