"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import NewsDashboard from "@/components/NewsDashboard";
import PersonaSelector from "@/components/PersonaSelector";

export default function DashboardPage() {
  const [persona, setPersona] = useState<string | null>("loading");

  useEffect(() => {
    const savedPersona = localStorage.getItem("newsense_persona");
    setPersona(savedPersona);
  }, []);

  if (persona === "loading") return null;

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="relative">
          <div className="absolute top-4 right-4 z-40">
            <button
              onClick={() => {
                localStorage.removeItem("newsense_persona");
                setPersona(null);
              }}
              className="text-xs text-blue-400 hover:text-blue-300 underline underline-offset-4"
            >
              Change persona
            </button>
          </div>
          {persona === null && (
            <PersonaSelector
              onSelect={(p) => {
                localStorage.setItem("newsense_persona", p);
                setPersona(p);
              }}
            />
          )}
          {/* @ts-ignore */}
          <NewsDashboard persona={persona} />
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
