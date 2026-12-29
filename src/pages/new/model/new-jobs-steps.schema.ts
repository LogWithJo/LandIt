import { AiParsedJob } from '@/entities/jobs/model/jobs.schema';

export const NEW_JOB_STEPS = [
  {
    id: 1,
    labelKey: 'captureStepLabel',
    compactLabelKey: 'captureStepLabel',
  },
  {
    id: 2,
    labelKey: 'aiParseStepLabel',
    compactLabelKey: 'parseStepLabel',
  },
  {
    id: 3,
    labelKey: 'confirmStepLabel',
    compactLabelKey: 'confirmStepLabel',
  },
] as const;

export type NewJobStep = (typeof NEW_JOB_STEPS)[number]['id'];

export type NewJobAction =
  | {
      type: 'capture.continue';
      rawText: string;
      jobUrl: string;
    }
  | {
      type: 'aiParse.continue';
      aiOutput: AiParsedJob;
    }
  | {
      type: 'aiParse.back';
    }
  | {
      type: 'confirm.back';
    }
  | {
      type: 'edit-ai-output';
      aiOutput: AiParsedJob;
    }
  | {
      type: 'edit-ai-output.confirm';
      step: 2;
    };

export type NewJobState = {
  step: NewJobStep;
  jobUrl: string;
  rawText: string;
  aiOutput: AiParsedJob | null;
};

export const initialState: NewJobState = {
  step: 1,
  jobUrl: '',
  rawText: '',
  aiOutput: null,
};
