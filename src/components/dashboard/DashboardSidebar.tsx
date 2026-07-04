"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  CalendarCheck,
  Wallet,
  Gift,
  IdCard,
  FileText,
  Bell,
  CreditCard,
  UserCog,
  Settings,
  LifeBuoy,
  History,
  Heart,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/dashboard/saved", label: "Saved / Wishlist", icon: Heart },
  { href: "/dashboard/wallet", label: "Wallet", icon: Wallet },
  { href: "/dashboard/rewards", label: "Rewards", icon: Gift },
  { href: "/dashboard/membership-card", label: "Membership Card", icon: IdCard },
  { href: "/dashboard/visa-documents", label: "Visa Documents", icon: FileText },
  { href: "/dashboard/documents", label: "Documents", icon: FileText },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/travel-history", label: "Travel History", icon: History },
  { href: "/dashboard/profile", label: "Profile", icon: UserCog },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/dashboard/support", label: "Support", icon: LifeBuoy },
];

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-white/5 bg-navy-900/40 min-h-screen pt-32 pb-8 px-4">
      <nav className="flex-1 flex flex-col gap-1">
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-colors",
                active
                  ? "bg-gold-500/15 text-gold-400"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-white/60 hover:text-red-400 hover:bg-red-500/10 transition-colors mt-4"
      >
        <LogOut className="w-4 h-4" /> Sign Out
      </button>
    </aside>
  );
}
