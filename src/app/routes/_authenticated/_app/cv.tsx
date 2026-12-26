import { createFileRoute } from '@tanstack/react-router';
import { CvPage } from '@/pages/cv/ui/cv-page';

export const Route = createFileRoute('/_authenticated/_app/cv')({
  component: CvPage,
});
