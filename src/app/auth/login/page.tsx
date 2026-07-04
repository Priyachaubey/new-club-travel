import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Member Login | Club Radiant International" };

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Sign in to access your member dashboard, bookings, and rewards."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/auth/register" className="text-gold-400 hover:text-gold-300">
            Register
          </Link>
        </>
      }
    >
      <LoginForm googleEnabled={!!process.env.GOOGLE_CLIENT_ID} />
    </AuthShell>
  );
}
