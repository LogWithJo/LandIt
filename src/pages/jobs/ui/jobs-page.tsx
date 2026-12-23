import { PageHeader } from '@/shared/ui/page-header';

function JobsPage() {
  return (
    <PageHeader
      title="Jobs"
      description="Jobs - Manage and track your saved job applications."
      showNewJob={true}
      showSidebarTrigger={true}
    />
  );
}

export default JobsPage;
