import { PageHeader } from '@/shared/ui/page-header';
import Filters from './filters';
import Table from './table';
import { JobsPagination } from './jobs-pagination';

function JobsPage() {
  return (
    <>
      <div className="space-y-4">
        <PageHeader
          title="Jobs"
          description="Manage and track your saved job applications."
          showNewJob={false}
          showSidebarTrigger={true}
        />
        <Filters />
        <Table />
        <JobsPagination />
      </div>
    </>
  );
}

export default JobsPage;
