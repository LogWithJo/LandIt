import LandingPage from '@/pages/landing/ui/landing-page';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: () => LandingPage,
});
