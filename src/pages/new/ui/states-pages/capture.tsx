import { Button, Input } from '@base-ui/react';

function Capture({
  rawText,
  setRawText,
  setPageStep,
  jobUrl,
  setJobUrl,
}: {
  rawText: string;
  jobUrl: string;
  setJobUrl: (value: string) => void;
  setRawText: (value: string) => void;
  setPageStep: (step: number) => void;
}) {
  return (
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
      <Button type="submit" disabled={!rawText.trim() || !jobUrl.trim()}>
        Continue
      </Button>
    </form>
  );
}

export default Capture;
