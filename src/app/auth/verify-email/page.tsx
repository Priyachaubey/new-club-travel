import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import VerifyEmailForm from "@/components/auth/VerifyEmailForm";

export const metadata: Metadata = { title: "Verify Email | Club Radiant International" };

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Verify Your Email"
      subtitle="Enter the 6-digit code we sent when you registered."
    >
      <VerifyEmailForm />
    </AuthShell>
  );
}
