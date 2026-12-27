import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Check,
  CircleDot,
  FileText,
  Layers3,
  Network,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { getSession, signInAsRecruiter } from '@/shared/api/auth';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';

const features = [
  {
    icon: Target,
    title: 'One clear pipeline',
    text: 'See every application, stage, and next step in one focused workspace.',
    className: 'md:col-span-2',
  },
  {
    icon: BrainCircuit,
    title: 'CV intelligence',
    text: 'Turn an unstructured CV into a profile you can actually use.',
    className: '',
  },
  {
    icon: BarChart3,
    title: 'Offer clarity',
    text: 'Compare the details that matter before you say yes.',
    className: '',
  },
  {
    icon: Zap,
    title: 'Built for momentum',
    text: 'Quick capture, useful reminders, zero busywork.',
    className: 'md:col-span-2',
  },
];
const views = [
  {
    label: 'Pipeline',
    icon: Layers3,
    title: 'Your search, in motion',
    detail: 'A calm overview of every opportunity and what to do next.',
    metric: '12 active applications',
  },
  {
    label: 'CV Studio',
    icon: FileText,
    title: 'A CV that keeps up',
    detail:
      'Structure your experience once, then bring it into every application.',
    metric: 'CV profile 86% complete',
  },
  {
    label: 'Offers',
    icon: Sparkles,
    title: 'Decide with confidence',
    detail: 'Put salary, benefits, and trade-offs side by side.',
    metric: '3 offers compared',
  },
];
function DashboardPreview() {
  return (
    <div className="relative mx-auto max-w-5xl overflow-hidden rounded-2xl border border-border/70 bg-card text-start shadow-2xl shadow-primary/10">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3">
        <span className="size-2 rounded-full bg-destructive/70" />
        <span className="size-2 rounded-full bg-primary/60" />
        <span className="size-2 rounded-full bg-foreground/20" />
        <span className="ms-3 font-mono text-[10px] text-muted-foreground">
          landit / workspace
        </span>
      </div>
      <div className="grid min-h-72 grid-cols-1 bg-muted/20 sm:grid-cols-[170px_1fr]">
        <div className="hidden border-e border-border/50 p-4 sm:block">
          <div className="mb-8 flex items-center gap-2 font-heading text-sm font-semibold">
            <span className="flex size-6 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Network className="size-3" />
            </span>
            landit
          </div>
          <div className="flex flex-col gap-3 text-[11px] text-muted-foreground">
            <span className="rounded-lg bg-primary/10 px-2 py-1.5 text-primary">
              Overview
            </span>
            <span>Jobs</span>
            <span>Interviews</span>
            <span>Offers</span>
          </div>
        </div>
        <div className="min-w-0 p-4 sm:p-8">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-primary">
                Workspace overview
              </p>
              <p className="mt-2 font-heading text-lg font-semibold">
                Your search, at a glance
              </p>
            </div>
            <div className="shrink-0 rounded-lg border border-border/60 bg-background px-3 py-2 text-[10px] text-muted-foreground">
              This week <ArrowRight className="ms-1 inline size-3" />
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Saved', '08'],
              ['Applied', '12'],
              ['Interviews', '04'],
              ['Offers', '03'],
            ].map(([label, value]) => (
              <div
                className="rounded-xl border border-border/60 bg-background p-3"
                key={label}
              >
                <p className="text-[10px] text-muted-foreground">{label}</p>
                <p className="mt-2 font-heading text-xl font-semibold">
                  {value}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 h-20 rounded-xl border border-border/60 bg-background p-3">
            <div className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
              <span>Application activity</span>
              <span>Last 12 weeks</span>
            </div>
            <div className="mt-4 flex h-6 items-end gap-1">
              {[20, 35, 25, 50, 42, 68, 54, 75, 60, 88, 72, 94].map(
                (height, i) => (
                  <span
                    className="flex-1 rounded-sm bg-primary/60"
                    key={i}
                    style={{ height: `${height}%` }}
                  />
                ),
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute -inset-px rounded-2xl ring-1 ring-primary/20" />
    </div>
  );
}
function LandingPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeView, setActiveView] = useState(0);
  const [pending, setPending] = useState(false);
  const [recruiterError, setRecruiterError] = useState(false);
  const start = async () => {
    setPending(true);
    const session = await getSession();
    await navigate({ to: session ? '/jobs' : '/login' });
    setPending(false);
  };
  const recruiterLogin = async () => {
    setPending(true);
    setRecruiterError(false);
    try {
      await signInAsRecruiter();
      await navigate({ to: '/jobs' });
    } catch {
      setRecruiterError(true);
    } finally {
      setPending(false);
    }
  };
  const active = views[activeView];
  return (
    <main className="overflow-x-hidden bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:px-8">
        <a
          className="flex shrink-0 items-center gap-2 font-heading text-sm font-semibold"
          href="#top"
        >
          <span className="flex size-7 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Network className="size-4" />
          </span>
          landit
        </a>
        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#stack">Stack</a>
        </nav>
        <Button
          className="ms-auto md:inline-flex"
          onClick={start}
          disabled={pending}
          size="sm"
        >
          Get Started <ArrowRight data-icon="inline-end" />
        </Button>
      </header>
      <section
        id="top"
        className="relative px-5 pb-20 pt-20 text-center lg:px-8 lg:pb-28 lg:pt-28"
      >
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_10%,color-mix(in_oklch,var(--primary)_12%,transparent),transparent_38%)]" />
        <p className="mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs text-primary">
          <CircleDot className="size-3" />A calmer way to land the right role
        </p>
        <h1 className="mx-auto max-w-4xl font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
          Make your next move
          <br />
          <span className="text-primary">feel inevitable.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
          Landit brings your job search into focus. Track opportunities, sharpen
          your story, and make better decisions from one thoughtful workspace.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            className="h-11 px-5 shadow-lg shadow-primary/20"
            onClick={start}
            disabled={pending}
          >
            Get Started <ArrowRight data-icon="inline-end" />
          </Button>
          <Button
            disabled={pending}
            onClick={recruiterLogin}
            size="lg"
            variant="outline"
          >
            {t('landing.recruiterLogin')}
          </Button>
        </div>
        {recruiterError && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {t('landing.recruiterLoginError')}
          </p>
        )}
        <div className="mt-16">
          <DashboardPreview />
        </div>
      </section>
      <section id="features" className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <div className="mb-10 max-w-xl">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
            Everything in one place
          </p>
          <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Less scattered. More signal.
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text, className }) => (
            <Card
              className={`group border-border/60 bg-card/60 transition-transform duration-300 hover:-translate-y-1 hover:ring-primary/30 ${className}`}
              key={title}
            >
              <CardContent className="flex min-h-44 flex-col justify-between p-6">
                <Icon className="size-5 text-primary" />
                <div>
                  <h3 className="font-heading text-base font-semibold">
                    {title}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    {text}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <section
        id="how-it-works"
        className="border-y border-border/50 bg-muted/20 px-5 py-20 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
              A simple loop
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight">
              From open tab to offer letter.
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              [
                '01',
                'Capture',
                'Save a role in seconds and keep the useful context attached.',
              ],
              [
                '02',
                'Prepare',
                'Build your story once, then show up ready for every conversation.',
              ],
              [
                '03',
                'Choose',
                'Compare the full picture and move forward with clarity.',
              ],
            ].map(([number, title, text]) => (
              <div key={number}>
                <span className="font-mono text-sm text-primary">{number}</span>
                <h3 className="mt-5 font-heading text-xl font-semibold">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="stack" className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:items-start">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
              Thoughtful by default
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight">
              A small stack with a sharp edge.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              Fast, typed, and designed to stay out of your way while you focus
              on the work that matters.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['React', 'A durable UI foundation.'],
              ['TanStack', 'Routing and server state, composed.'],
              ['Supabase', 'Secure data without ceremony.'],
              ['Zod', 'Confidence at every boundary.'],
            ].map(([name, text]) => (
              <div
                className="rounded-2xl border border-border/60 bg-card p-5"
                key={name}
              >
                <p className="font-heading text-sm font-semibold">{name}</p>
                <p className="mt-2 text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <Card className="border-primary/15 bg-muted/20">
          <CardContent className="p-4 sm:p-8">
            <div className="flex flex-wrap gap-2 border-b border-border/60 pb-4">
              {views.map(({ label, icon: Icon }, index) => (
                <Button
                  key={label}
                  variant={activeView === index ? 'secondary' : 'ghost'}
                  onClick={() => setActiveView(index)}
                >
                  <Icon data-icon="inline-start" />
                  {label}
                </Button>
              ))}
            </div>
            <div className="grid gap-8 py-10 sm:grid-cols-2 sm:items-center">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-primary">
                  Interactive showcase
                </p>
                <h2 className="mt-3 font-heading text-3xl font-semibold">
                  {active.title}
                </h2>
                <p className="mt-4 max-w-md leading-7 text-muted-foreground">
                  {active.detail}
                </p>
                <div className="mt-7 flex items-center gap-2 text-sm">
                  <Check className="size-4 text-primary" />
                  {active.metric}
                </div>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-border/50 pb-4">
                  <span className="font-heading text-sm font-semibold">
                    {active.label}
                  </span>
                  <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] text-primary">
                    Live view
                  </span>
                </div>
                <div className="mt-5 flex flex-col gap-3">
                  {[
                    'Make progress visible',
                    'Keep context close',
                    'Know your next move',
                  ].map((item, index) => (
                    <div
                      className="flex items-center gap-3 rounded-xl border border-border/50 p-3"
                      key={item}
                    >
                      <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-xs text-primary">
                        0{index + 1}
                      </span>
                      <span className="text-sm">{item}</span>
                      <Check className="ms-auto size-4 text-primary" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
      <section className="px-5 py-24 text-center lg:px-8">
        <ShieldCheck className="mx-auto size-6 text-primary" />
        <h2 className="mx-auto mt-5 max-w-2xl font-heading text-3xl font-semibold tracking-tight sm:text-5xl">
          Your next chapter starts with one clear step.
        </h2>
        <Button
          className="mt-8 h-11 px-5 shadow-lg shadow-primary/20"
          onClick={start}
          disabled={pending}
        >
          Get Started <ArrowRight data-icon="inline-end" />
        </Button>
      </section>
      <footer className="mx-auto flex max-w-6xl flex-col gap-4 border-t border-border/50 px-5 py-7 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <span className="font-heading text-foreground">landit</span>
        <span>Designed for the next good move.</span>
        <span className="font-mono">React · TanStack · Supabase</span>
      </footer>
    </main>
  );
}

export default LandingPage;
