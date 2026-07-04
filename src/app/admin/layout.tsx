import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { canAccessSection, isStaffRole, type AdminSection } from "@/lib/permissions";
import {
  LayoutDashboard,
  Newspaper,
  Briefcase,
  LifeBuoy,
  Image as ImageIcon,
  Home,
  Users,
  CalendarCheck,
  Package,
  MapPin,
  Building2,
  Tag,
  Mail,
  MessageSquare,
  Compass,
} from "lucide-react";

const NAV_SECTIONS: { label: string; links: { href: string; label: string; icon: typeof LayoutDashboard; section: AdminSection }[] }[] = [
  {
    label: "Overview",
    links: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, section: "dashboard" }],
  },
  {
    label: "Commerce",
    links: [
      { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck, section: "bookings" },
      { href: "/admin/packages", label: "Packages", icon: Package, section: "packages" },
      { href: "/admin/destinations", label: "Destinations", icon: MapPin, section: "destinations" },
      { href: "/admin/experiences", label: "Experiences", icon: Compass, section: "experiences" },
      { href: "/admin/hotels", label: "Hotels", icon: Building2, section: "hotels" },
      { href: "/admin/coupons", label: "Coupons & Offers", icon: Tag, section: "coupons" },
    ],
  },
  {
    label: "Content",
    links: [
      { href: "/admin/blog", label: "Blog", icon: Newspaper, section: "blog" },
      { href: "/admin/gallery", label: "Media Library", icon: ImageIcon, section: "gallery" },
      { href: "/admin/homepage", label: "Homepage & Hero", icon: Home, section: "homepage" },
    ],
  },
  {
    label: "People",
    links: [
      { href: "/admin/users", label: "Users", icon: Users, section: "users" },
      { href: "/admin/corporate", label: "Corporate Leads", icon: Briefcase, section: "corporate" },
      { href: "/admin/support", label: "Support Tickets", icon: LifeBuoy, section: "support" },
    ],
  },
  {
    label: "Marketing",
    links: [
      { href: "/admin/newsletter", label: "Newsletter", icon: Mail, section: "newsletter" },
      { href: "/admin/forms", label: "Contact Messages", icon: MessageSquare, section: "forms" },
    ],
  },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || !isStaffRole(session.user.role)) {
    redirect("/auth/login?callbackUrl=/admin");
  }

  const role = session.user.role;
  const visibleSections = NAV_SECTIONS.map((section) => ({
    ...section,
    links: section.links.filter((link) => canAccessSection(role, link.section)),
  })).filter((section) => section.links.length > 0);

  return (
    <div className="flex bg-navy-950 min-h-screen">
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-white/5 bg-navy-900/40 min-h-screen pt-32 pb-8 px-4 overflow-y-auto">
        <p className="text-white/30 text-xs uppercase tracking-widest px-4 mb-1">Admin CMS</p>
        <p className="text-gold-500 text-[10px] uppercase tracking-widest px-4 mb-3">{role}</p>
        <nav className="flex flex-col gap-5">
          {visibleSections.map((section) => (
            <div key={section.label}>
              <p className="text-white/20 text-[10px] uppercase tracking-widest px-4 mb-1.5">
                {section.label}
              </p>
              <div className="flex flex-col gap-1">
                {section.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <link.icon className="w-4 h-4" /> {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>
      <main className="flex-1 pt-32 pb-16 px-6 sm:px-10">{children}</main>
    </div>
  );
}
