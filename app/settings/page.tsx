"use client";

import AppShell from "@/components/layout/AppShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/components/auth/AuthProvider";

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <AppShell>
        <section className="glass-panel rounded-2xl p-6 md:p-8">
          <h1 className="text-2xl font-bold text-white">Account Settings</h1>
          <p className="mt-2 text-sm text-blue-100/75">Manage your account profile.</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-blue-100/70 uppercase tracking-wide">Name</p>
              <p className="mt-1 text-white font-medium">{user?.name || "-"}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-blue-100/70 uppercase tracking-wide">Email</p>
              <p className="mt-1 text-white font-medium">{user?.email || "-"}</p>
            </div>
          </div>
        </section>
      </AppShell>
    </ProtectedRoute>
  );
}
