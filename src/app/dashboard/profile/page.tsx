import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import ProfileForm from "@/components/dashboard/ProfileForm";

export default async function ProfilePage() {
  const session = await auth();
  const user = await prisma.user.findUnique({ where: { id: session!.user.id } });
  if (!user) return null;

  return (
    <div className="max-w-lg">
      <PageHeader title="Profile" subtitle="Manage your personal information" />
      <ProfileForm
        initialData={{ name: user.name ?? "", email: user.email, phone: user.phone ?? "" }}
      />
    </div>
  );
}
