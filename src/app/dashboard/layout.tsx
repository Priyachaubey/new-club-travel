import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/auth/login?callbackUrl=/dashboard");

  return (
    <div className="flex bg-navy-950 min-h-screen">
      <DashboardSidebar />
      <main className="flex-1 pt-32 pb-16 px-6 sm:px-10">{children}</main>
    </div>
  );
}
