import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Button } from './button';

type ApplyButtonProps = {
  jobId: number | string;
  jobUrl: string;
  size?: 'default' | 'xs' | 'sm' | 'lg';
};

function ApplyButton({ jobId, jobUrl, size = 'default' }: ApplyButtonProps) {
  const { t } = useTranslation();

  return (
    <Button
      nativeButton={false}
      size={size}
      render={
        <Link
          to="/jobs/$jobId/apply"
          params={{ jobId: String(jobId) }}
          onClick={() => {
            window.open(jobUrl, '_blank', 'noopener,noreferrer');
          }}
        />
      }
    >
      {t('jobs.detail.applyNow')}
    </Button>
  );
}

export { ApplyButton };
