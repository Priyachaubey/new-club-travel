import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Join Club Radiant | Create Your Account" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Join Club Radiant"
      subtitle="Create your account to unlock member rates, rewards, and a dedicated concierge."
      footer={
        <>
          Already a member?{" "}
          <Link href="/auth/login" className="text-gold-400 hover:text-gold-300">
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm googleEnabled={!!process.env.GOOGLE_CLIENT_ID} />
    </AuthShell>
  );
}
