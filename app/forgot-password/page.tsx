"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import AuthCard from "@/components/auth/AuthCard";
import { useAuth } from "@/components/auth/AuthProvider";

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [token, setToken] = useState("");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = requestPasswordReset(email);

    setSubmitted(true);
    if (result.token) {
      setToken(result.token);
    }
  };

  return (
    <main className="min-h-screen px-4 py-16 md:px-8 flex items-center">
      <AuthCard
        title="Reset password"
        subtitle="Generate a reset link token for your account."
        footerText="Remembered it?"
        footerLinkText="Back to sign in"
        footerHref="/login"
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

          <button
            type="submit"
            className="w-full rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Request reset
          </button>
        </form>

        {submitted && (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-blue-100/80">
            <p>
              If the account exists, a reset token is generated.
            </p>
            {token && (
              <>
                <p className="mt-3 text-blue-100/70">Use this token on the reset page:</p>
                <p className="mt-1 break-all rounded-lg bg-black/20 px-2 py-1 font-mono text-cyan-300">{token}</p>
                <Link href={`/reset-password?token=${token}`} className="mt-3 inline-block text-cyan-300 hover:text-cyan-200">
                  Open reset page
                </Link>
              </>
            )}
          </div>
        )}
      </AuthCard>
    </main>
  );
}
