import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import CouponManager from "@/components/admin/CouponManager";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <PageHeader title="Coupons & Offers" subtitle={`${coupons.length} total`} />
      <CouponManager
        initialCoupons={coupons.map((c) => ({
          id: c.id,
          code: c.code,
          type: c.type,
          value: c.value,
          usedCount: c.usedCount,
          maxUses: c.maxUses,
          active: c.active,
        }))}
      />
    </div>
  );
}
