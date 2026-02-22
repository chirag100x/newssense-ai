"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/auth/AuthCard";
import { useAuth } from "@/components/auth/AuthProvider";

export default function LoginForm({ nextPath }: { nextPath?: string }) {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const safeNext = useMemo(() => {
    if (!nextPath || !nextPath.startsWith("/")) return "/dashboard";
    return nextPath;
  }, [nextPath]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.replace(safeNext);
  };

  return (
    <main className="min-h-screen px-4 py-16 md:px-8 flex items-center">
      <AuthCard
        title="Sign in"
        subtitle="Continue to your NewsSense workspace."
        footerText="Need an account?"
        footerLinkText="Register"
        footerHref="/register"
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-blue-100/40 outline-none focus:border-cyan-400/50"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-blue-100/40 outline-none focus:border-cyan-400/50"
            required
          />

          {error && <p className="text-sm text-red-300">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Sign in
          </button>

          <p className="text-sm text-blue-100/70">
            Forgot password?{" "}
            <Link href="/forgot-password" className="text-cyan-300 hover:text-cyan-200">
              Reset it
            </Link>
          </p>
        </form>
      </AuthCard>
    </main>
  );
}
