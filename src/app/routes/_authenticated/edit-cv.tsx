import { createFileRoute } from '@tanstack/react-router';
import { EditCvPage } from '@/pages/edit-cv/ui/edit-cv-page';

export const Route = createFileRoute('/_authenticated/edit-cv')({
  component: EditCvPage,
});
