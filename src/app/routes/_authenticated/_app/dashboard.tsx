import { createFileRoute } from '@tanstack/react-router';
import DashboardScreen from '@/pages/dashboard/ui/dashboard-page';

export const Route = createFileRoute('/_authenticated/_app/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  return <DashboardScreen />;
}
