import { createFileRoute } from '@tanstack/react-router';
import OfferComparisonPage from '@/pages/offer-comparison/ui/offer-comparison-page';

export const Route = createFileRoute('/_authenticated/_app/offer-comp')({
  component: OfferComparisonPage,
});
