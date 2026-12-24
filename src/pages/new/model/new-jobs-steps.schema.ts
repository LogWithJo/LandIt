import { AiParsedJob } from '@/entities/jobs/model/jobs.schema';

export const NEW_JOB_STEPS = [
  { id: 1, label: 'Capture' },
  { id: 2, label: 'AI Parse' },
  { id: 3, label: 'Confirm' },
] as const;

export type NewJobStep = (typeof NEW_JOB_STEPS)[number]['id'];

export type NewJobState = {
  step: NewJobStep;
  rawText: string;
  jobUrl: string;
  aiOutput: AiParsedJob | null;
};

export type NewJobAction =
  | { type: 'capture.updated'; rawText: string; jobUrl: string }
  | { type: 'capture.confirmed' }
  | { type: 'ai-output.confirmed'; output: AiParsedJob }
  | { type: 'edit-ai-output' };

export const initialState: NewJobState = {
  step: 1,
  rawText: '',
  jobUrl: '',
  aiOutput: null,
};
