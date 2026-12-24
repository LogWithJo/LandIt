import NewJobPageHeader from './new-job-page-header';
import Capture from './states-pages/capture';
import AIParse from './states-pages/ai-parse';
import Confirm from './states-pages/confirm';
import {
  initialState,
  NewJobAction,
  NewJobState,
} from '../model/new-jobs-steps.schema';
import { useReducer } from 'react';
import { useTranslation } from 'react-i18next';

function newJobReducer(state: NewJobState, action: NewJobAction): NewJobState {
  switch (action.type) {
    case 'capture.continue':
      return {
        ...state,
        rawText: action.rawText,
        jobUrl: action.jobUrl,
        step: 2,
      };
    case 'aiParse.continue':
      return {
        ...state,
        aiOutput: action.aiOutput,
        step: 3,
      };
    case 'aiParse.back':
      return {
        ...state,
        step: 1,
      };
    case 'confirm.back':
      return {
        ...state,
        step: 2,
      };

    case 'edit-ai-output.confirm':
      return {
        ...state,
        step: 2,
      };

    default:
      return state;
  }
}

function NewJobPage() {
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(newJobReducer, initialState);

  return (
    <div className="min-h-screen">
      <NewJobPageHeader pageStep={state.step} />
      <main className="relative isolate mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-4xl flex-col justify-center gap-6 overflow-hidden px-4 py-12 lg:py-16">
        <div
          className="pointer-events-none absolute inset-x-[-20%] top-1/2 z-0 h-[70%] -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,var(--color-primary)_0%,transparent_68%)] opacity-0 blur-3xl dark:opacity-[0.07]"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col gap-5 py-6 lg:py-8">
          {state.step === 1 && (
            <>
              <div className="max-w-2xl space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                  {t('newJob.captureTitle')}
                </h1>
                <p className="text-base text-muted-foreground">
                  {t('newJob.captureDescription')}
                </p>
              </div>
              <section className="w-full rounded-2xl border border-border/60 bg-card p-7 shadow-lg shadow-black/5 md:p-10">
                <Capture
                  onContinue={(rawText, jobUrl) =>
                    dispatch({
                      type: 'capture.continue',
                      rawText,
                      jobUrl,
                    })
                  }
                />
              </section>
            </>
          )}
          {state.step === 2 && (
            <>
              <div className="max-w-2xl space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                  {t('newJob.parseTitle')}
                </h1>
                <p className="text-base text-muted-foreground">
                  {t('newJob.parseDescription')}
                </p>
              </div>
              <section className="w-full rounded-2xl border border-border/60 bg-card p-7 shadow-lg shadow-black/5 md:p-10">
                <AIParse
                  aiOutput={state.aiOutput}
                  pageContent={state.rawText}
                  jobUrl={state.jobUrl}
                  onBack={() => dispatch({ type: 'aiParse.back' })}
                  onContinue={(aiOutput) =>
                    dispatch({
                      type: 'aiParse.continue',
                      aiOutput,
                    })
                  }
                />
              </section>
            </>
          )}
          {state.step === 3 && (
            <>
              <div className="max-w-2xl space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                  {t('newJob.confirmTitle')}
                </h1>
                <p className="text-base text-muted-foreground">
                  {t('newJob.confirmDescription')}
                </p>
              </div>
              <section className="w-full rounded-2xl border border-border/60 bg-card p-7 shadow-lg shadow-black/5 md:p-10">
                <Confirm
                  aiOutput={state.aiOutput}
                  onBack={() => dispatch({ type: 'confirm.back' })}
                  editaiOutput={() =>
                    dispatch({
                      type: 'edit-ai-output.confirm',
                      step: 2,
                    })
                  }
                />
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default NewJobPage;
