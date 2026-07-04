import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import HeroSettingsForm from "@/components/admin/HeroSettingsForm";

export default async function AdminHomepageSettingsPage() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "homepage" } });

  return (
    <div className="max-w-2xl">
      <PageHeader title="Homepage & Hero" subtitle="Swap the hero video and headline without a deploy" />
      <HeroSettingsForm
        initial={{
          heroVideoUrl: settings?.heroVideoUrl ?? "",
          heroPosterImage: settings?.heroPosterImage ?? "",
          heroHeadline: settings?.heroHeadline ?? "",
          heroSubheadline: settings?.heroSubheadline ?? "",
        }}
      />
    </div>
  );
}
