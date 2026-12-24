import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import {
  aiParsedJobSchema,
  type AiParsedJob,
} from '@/entities/jobs/model/jobs.schema';
import { buildAiPromptUrl } from '../../lib/build-api-prompt-url';

function AIParse() {
  const { t } = useTranslation();
  const [validationError, setValidationError] = useState('');
  const [aiOutput, setAiOutput] = useState<AiParsedJob | null>(null);
  const [jobUrl] = useState('');
  const [pageContent] = useState('');
  const [jsonInput, setJsonInput] = useState(() =>
    aiOutput ? JSON.stringify(aiOutput, null, 2) : '',
  );

  const handleConfirmJson = () => {
    try {
      const result = aiParsedJobSchema.safeParse(JSON.parse(jsonInput));
      if (!result.success) {
        setValidationError(t('newJob.invalidJson'));
        return;
      }

      setValidationError('');
      setAiOutput(result.data);
    } catch {
      setValidationError(t('newJob.invalidJson'));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold">{t('newJob.parseTitle')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('newJob.parseDescription')}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button className="gap-2">
          <a
            href={buildAiPromptUrl('chatgpt', pageContent, jobUrl)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('newJob.openIn')} ChatGPT
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </Button>

        <Button variant="outline" className="gap-2">
          <a
            href={buildAiPromptUrl('claude', pageContent, jobUrl)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('newJob.openIn')} Claude
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </Button>
      </div>

      <label className="block space-y-2 text-sm font-medium">
        {t('newJob.aiJsonOutput')}
        <Input
          value={jsonInput}
          onChange={(event) => {
            setJsonInput(event.target.value);
            if (validationError) setValidationError('');
          }}
          placeholder={t('newJob.pasteJsonOutput')}
          aria-label={t('newJob.aiJsonOutput')}
        />
      </label>
      {validationError && (
        <p className="text-sm text-destructive" role="alert">
          {validationError}
        </p>
      )}
      <Button type="button" onClick={handleConfirmJson}>
        {t('newJob.confirmJson')}
      </Button>
    </div>
  );
}

export default AIParse;
