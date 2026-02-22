import AppShell from "@/components/layout/AppShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import NewsDashboard from "@/components/NewsDashboard";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <NewsDashboard />
      </AppShell>
    </ProtectedRoute>
  );
}
