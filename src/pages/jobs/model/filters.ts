import {
  Bookmark,
  CircleCheck,
  MessageCircle,
  Trophy,
  Archive,
  type LucideIcon,
} from 'lucide-react';
import type { Stage } from '@/entities/jobs/model/jobs.schema';

export type Filter = Stage | 'closed';

export const jobFilters: Array<{
  value: Filter;
  label: string;
  icon: LucideIcon;
}> = [
  { value: 'saved', label: 'Saved', icon: Bookmark },
  { value: 'applied', label: 'Applied', icon: CircleCheck },
  { value: 'interview', label: 'Interview', icon: MessageCircle },
  { value: 'offer', label: 'Offer', icon: Trophy },
  { value: 'closed', label: 'Closed', icon: Archive },
];
