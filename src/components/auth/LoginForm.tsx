"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { Mail, Lock, Loader2 } from "lucide-react";
import Link from "next/link";
import GoogleSignInButton from "./GoogleSignInButton";
const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type FormData = z.infer<typeof schema>;

export default function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    setLoading(true);
    const res = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });
    setLoading(false);

    if (res?.error) {
      setServerError("Invalid email or password");
      return;
    }
    router.push(params.get("callbackUrl") || "/dashboard");
    router.refresh();
  };

  return (
    <div>
      <GoogleSignInButton enabled={googleEnabled} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {serverError && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2.5">
            {serverError}
          </p>
        )}

      <div>
        <label className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus-within:border-gold-500 transition-colors">
          <Mail className="w-4 h-4 text-white/40" />
          <input
            type="email"
            placeholder="Email address"
            className="bg-transparent flex-1 text-sm text-white placeholder:text-white/40 focus:outline-none"
            {...register("email")}
          />
        </label>
        {errors.email && <p className="text-xs text-red-400 mt-1.5">{errors.email.message}</p>}
      </div>

      <div>
        <label className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus-within:border-gold-500 transition-colors">
          <Lock className="w-4 h-4 text-white/40" />
          <input
            type="password"
            placeholder="Password"
            className="bg-transparent flex-1 text-sm text-white placeholder:text-white/40 focus:outline-none"
            {...register("password")}
          />
        </label>
        {errors.password && (
          <p className="text-xs text-red-400 mt-1.5">{errors.password.message}</p>
        )}
      </div>

      <div className="flex justify-end">
        <Link href="/auth/forgot-password" className="text-xs text-gold-400 hover:text-gold-300">
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-4 py-3.5 text-sm transition-colors"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Sign In
      </button>
      </form>
    </div>
  );
}
