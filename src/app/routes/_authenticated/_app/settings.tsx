import { SettingsPage } from '@/pages/settings/ui/settings-page';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/_app/settings')({
  component: SettingsPage,
});
