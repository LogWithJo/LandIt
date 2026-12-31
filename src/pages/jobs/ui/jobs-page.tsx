import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/shared/ui/page-header';
import Filters from './filters';
import Table from './jobs-table/table';
import { JobsPagination } from './jobs-pagination';
import { JobsSearch } from '@/features/jobs-search/ui/jobs-search';

function JobsPage() {
  const { t } = useTranslation();

  return (
    <>
      <div className="min-w-0 space-y-4 px-0 py-0 md:px-2 lg:px-4">
        <PageHeader
          title={t('nav.jobs')}
          description={t('jobs.pageDescription')}
          showNewJob={true}
          showSidebarTrigger={true}
          trailingContent={<JobsSearch />}
          className="hidden md:flex"
        />
        <Filters />
        <Table />
        <JobsPagination />
      </div>
    </>
  );
}

export default JobsPage;
