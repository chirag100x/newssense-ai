"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Shield, Sparkles, Zap } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/dashboard");
    }
  }, [isLoading, router, user]);

  return (
    <main className="min-h-screen px-4 py-16 md:px-8">
      <section className="mx-auto max-w-5xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-blue-100/85">
          <Sparkles size={12} className="text-cyan-300" />
          AI-Powered News Intelligence
        </div>

        <h1 className="mt-6 text-4xl md:text-6xl font-black text-white tracking-tight">
          Analyze News With
          <span className="block text-cyan-300">Strategic Clarity</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-blue-100/75 text-base md:text-lg">
          Convert long articles into concise insights, impact assessments, and risk watchlists with one workspace.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Create account
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white/10"
          >
            Sign in
          </Link>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          <div className="glass-panel rounded-2xl p-5 text-left">
            <Zap className="text-cyan-300" size={18} />
            <p className="mt-3 font-semibold text-white">Fast Insights</p>
            <p className="mt-1 text-sm text-blue-100/70">Summaries, impacts, and key numbers in seconds.</p>
          </div>
          <div className="glass-panel rounded-2xl p-5 text-left">
            <Shield className="text-cyan-300" size={18} />
            <p className="mt-3 font-semibold text-white">Protected Access</p>
            <p className="mt-1 text-sm text-blue-100/70">Login and route protection for private workspace pages.</p>
          </div>
          <div className="glass-panel rounded-2xl p-5 text-left">
            <Sparkles className="text-cyan-300" size={18} />
            <p className="mt-3 font-semibold text-white">Focused UX</p>
            <p className="mt-1 text-sm text-blue-100/70">Structured dashboard with cleaner navigation layers.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
