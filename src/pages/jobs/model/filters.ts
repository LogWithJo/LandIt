import {
  Bookmark,
  CircleCheck,
  MessageCircle,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import type { Stage } from '@/entities/jobs/model/jobs.schema';

export type Filter = Stage;

export const jobFilters: Array<{
  value: Filter;
  label: string;
  icon: LucideIcon;
}> = [
  { value: 'saved', label: 'Saved', icon: Bookmark },
  { value: 'applied', label: 'Applied', icon: CircleCheck },
  { value: 'interview', label: 'Interview', icon: MessageCircle },
  { value: 'offer', label: 'Offer', icon: Trophy },
];
