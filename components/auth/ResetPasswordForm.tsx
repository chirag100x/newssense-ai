"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/auth/AuthCard";
import { useAuth } from "@/components/auth/AuthProvider";

export default function ResetPasswordForm({ defaultToken }: { defaultToken?: string }) {
  const router = useRouter();
  const { resetPassword } = useAuth();
  const [token, setToken] = useState(defaultToken || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const hasDefaultToken = useMemo(() => Boolean(defaultToken), [defaultToken]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!token.trim()) {
      setError("Reset token is required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const result = resetPassword(token, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    setTimeout(() => router.replace("/login"), 1200);
  };

  return (
    <main className="min-h-screen px-4 py-16 md:px-8 flex items-center">
      <AuthCard
        title="Set new password"
        subtitle="Enter your token and choose a new password."
        footerText="Need a token?"
        footerLinkText="Request one"
        footerHref="/forgot-password"
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Reset token"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-blue-100/40 outline-none focus:border-cyan-400/50"
            required
          />
          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-blue-100/40 outline-none focus:border-cyan-400/50"
            required
          />

          {error && <p className="text-sm text-red-300">{error}</p>}
          {success && (
            <p className="text-sm text-green-300">
              Password updated. Redirecting to <Link href="/login" className="underline">login</Link>...
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Update password
          </button>

          {hasDefaultToken && <p className="text-xs text-blue-100/60">Token loaded from reset link.</p>}
        </form>
      </AuthCard>
    </main>
  );
}
