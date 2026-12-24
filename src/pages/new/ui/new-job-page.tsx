import NewJobPageHeader from './new-job-page-header';
import Capture from './states-pages/capture';
import AIParse from './states-pages/ai-parse';
import Confirm from './states-pages/confirm';

function NewJobPage() {
  return (
    <div className="min-h-screen">
      <NewJobPageHeader />
      <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10">
        <section className="rounded-xl border border-border/60 bg-card p-6 shadow-sm">
          <Capture />
        </section>
        <section className="rounded-xl border border-border/60 bg-card p-6 shadow-sm">
          <AIParse />
        </section>
        <section className="rounded-xl border border-border/60 bg-card p-6 shadow-sm">
          <Confirm />
        </section>
      </main>
    </div>
  );
}

export default NewJobPage;
