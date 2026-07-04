import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import UserRoleSelect from "@/components/admin/UserRoleSelect";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { bookings: true } } },
  });

  return (
    <div>
      <PageHeader title="Users" subtitle={`${users.length} registered members`} />

      <div className="glass rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-white/40 text-xs uppercase tracking-wide border-b border-white/5">
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Email</th>
              <th className="px-6 py-4 font-medium">Tier</th>
              <th className="px-6 py-4 font-medium">Bookings</th>
              <th className="px-6 py-4 font-medium">Joined</th>
              <th className="px-6 py-4 font-medium">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-white/5 last:border-0">
                <td className="px-6 py-4 text-white">{u.name}</td>
                <td className="px-6 py-4 text-white/60">{u.email}</td>
                <td className="px-6 py-4 text-white/60 capitalize">{u.membershipTier.toLowerCase()}</td>
                <td className="px-6 py-4 text-white/60">{u._count.bookings}</td>
                <td className="px-6 py-4 text-white/40">{u.createdAt.toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <UserRoleSelect userId={u.id} currentRole={u.role} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
