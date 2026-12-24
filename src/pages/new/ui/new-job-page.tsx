import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import NewJobPageHeader from './new-job-page-header';

export const NEW_JOB_STEPS = [
  { id: 1, label: 'Capture' },
  { id: 2, label: 'AI Parse' },
  { id: 3, label: 'JSON' },
  { id: 4, label: 'Confirm' },
] as const;

export type NewJobStep = (typeof NEW_JOB_STEPS)[number]['id'];

function NewJobPage() {
  const [pageStep, setPageStep] = useState<NewJobStep>(1);
  const [rawText, setRawText] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [jobUrl, setJobUrl] = useState('');

  return (
    <div className="min-h-screen">
      <NewJobPageHeader pageStep={pageStep} setPageStep={setPageStep} />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <section className="rounded-xl border border-border/60 bg-card p-6 shadow-sm">
          {pageStep === 1 && (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                if (rawText.trim() && jobUrl.trim()) setPageStep(2);
              }}
            >
              <div>
                <h1 className="text-xl font-semibold">Capture a job</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Paste the LinkedIn page text, then add its URL.
                </p>
              </div>
              <label className="block space-y-2 text-sm font-medium">
                LinkedIn page text{' '}
                <span className="font-normal text-muted-foreground">
                  Ctrl + A, Ctrl + C
                </span>
                <Input
                  value={rawText}
                  onChange={(event) => setRawText(event.target.value)}
                  placeholder="Paste copied LinkedIn text"
                  aria-label="LinkedIn page text"
                />
              </label>
              <label className="block space-y-2 text-sm font-medium">
                Job URL
                <Input
                  type="url"
                  value={jobUrl}
                  onChange={(event) => setJobUrl(event.target.value)}
                  placeholder="https://..."
                  aria-label="Job URL"
                />
              </label>
              <Button
                type="submit"
                disabled={!rawText.trim() || !jobUrl.trim()}
              >
                Continue
              </Button>
            </form>
          )}
          {pageStep === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-semibold">Parse with AI</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Open your preferred AI tool with the captured job prompt, then
                  paste its JSON output.
                </p>
              </div>
              <Button type="button">Open in ChatGPT</Button>
              <label className="block space-y-2 text-sm font-medium">
                AI JSON output
                <Input
                  value={aiOutput}
                  onChange={(event) => {
                    const value = event.target.value;
                    setAiOutput(value);
                    if (value.trim().startsWith('{')) setPageStep(3);
                  }}
                  placeholder="Paste JSON output"
                  aria-label="AI JSON output"
                />
              </label>
            </div>
          )}
          {pageStep === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-semibold">Review and save</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your parsed job is ready to review.
                </p>
              </div>
              <div className="rounded-lg border border-border/60 p-4 text-sm">
                <p className="font-medium">Job preview</p>
                <p className="mt-2 text-muted-foreground">
                  {aiOutput || rawText}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPageStep(2)}
                >
                  Edit
                </Button>
                <Button type="button">Save to Jobs</Button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default NewJobPage;
