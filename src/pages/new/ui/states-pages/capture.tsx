import { useTranslation } from 'react-i18next';
import { Input } from '@/shared/ui/input';
import { Button } from '@/shared/ui/button';
function Capture() {
  const { t } = useTranslation();

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <div>
        <h1 className="text-xl font-semibold">{t('newJob.captureTitle')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('newJob.captureDescription')}
        </p>
      </div>
      <label className="block space-y-2 text-sm font-medium">
        {t('newJob.linkedinPageText')}
        <span className="font-normal text-muted-foreground">
          {t('newJob.copyShortcut')}
        </span>
        <Input
          defaultValue=""
          placeholder={t('newJob.pasteLinkedInText')}
          aria-label={t('newJob.linkedinPageText')}
        />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        {t('newJob.jobUrl')}
        <Input
          type="url"
          defaultValue=""
          placeholder={t('newJob.urlPlaceholder')}
          aria-label={t('newJob.jobUrl')}
        />
      </label>
      <Button type="submit">{t('newJob.continue')}</Button>
    </form>
  );
}

export default Capture;
