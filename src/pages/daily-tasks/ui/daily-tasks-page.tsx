import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { toggleDailyTask } from '@/entities/daily-tasks/api/daily-tasks.api';
import { dailyTasksQueryOptions } from '@/entities/daily-tasks/api/daily-tasks.queries';
import {
  dailyTaskKeys,
  dailyTaskLabelKeys,
  type DailyTaskCompletion,
  type DailyTaskKey,
} from '@/entities/daily-tasks/model/daily-tasks.schema';
import { Checkbox } from '@/shared/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ErrorState } from '@/shared/ui/route-states';
import { Skeleton } from '@/shared/ui/skeleton';

function DailyTasksSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <Skeleton className="h-10 w-52" />
      <Card>
        <CardContent className="flex flex-col gap-3 pt-6">
          {dailyTaskKeys.map((taskKey) => (
            <Skeleton className="h-14 w-full" key={taskKey} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function DailyTasksPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const tasksQuery = useQuery(dailyTasksQueryOptions());
  const toggleMutation = useMutation({
    mutationFn: ({
      taskKey,
      completed,
    }: {
      taskKey: DailyTaskKey;
      completed: boolean;
    }) => toggleDailyTask(taskKey, completed),
    onMutate: async ({ taskKey, completed }) => {
      await queryClient.cancelQueries({ queryKey: ['daily-tasks'] });
      const previous = queryClient.getQueryData<DailyTaskCompletion[]>([
        'daily-tasks',
      ]);
      queryClient.setQueryData<DailyTaskCompletion[]>(
        ['daily-tasks'],
        (tasks) =>
          tasks?.map((task) =>
            task.task_key === taskKey ? { ...task, completed } : task,
          ),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['daily-tasks'], context.previous);
      }
      toast.error(t('tasks.toggleError'));
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['daily-tasks'] });
    },
  });

  if (tasksQuery.isPending) return <DailyTasksSkeleton />;
  if (tasksQuery.isError) return <ErrorState />;

  const tasks = [...tasksQuery.data].sort((a, b) => {
    const completedGroup = Number(a.completed) - Number(b.completed);
    if (completedGroup !== 0) return completedGroup;
    return (
      dailyTaskKeys.indexOf(a.task_key) - dailyTaskKeys.indexOf(b.task_key)
    );
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-2 sm:py-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          {t('tasks.eyebrow')}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          {t('tasks.title')}
        </h1>
        <p className="mt-2 text-muted-foreground">{t('tasks.description')}</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>{t('tasks.today')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {tasks.map((task) => (
            <TaskRow
              key={task.task_key}
              task={task}
              disabled={toggleMutation.isPending}
              onToggle={(completed) =>
                toggleMutation.mutate({ taskKey: task.task_key, completed })
              }
            />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function TaskRow({
  task,
  disabled,
  onToggle,
}: {
  task: DailyTaskCompletion;
  disabled: boolean;
  onToggle: (completed: boolean) => void;
}) {
  const { t } = useTranslation();
  const label = t(dailyTaskLabelKeys[task.task_key]);

  return (
    <label
      className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-border/60 px-4 transition-colors hover:bg-muted/50 has-aria-checked:bg-muted/40"
      htmlFor={`daily-task-${task.task_key}`}
    >
      <Checkbox
        id={`daily-task-${task.task_key}`}
        checked={task.completed}
        disabled={disabled}
        onCheckedChange={(checked) => onToggle(checked === true)}
        aria-label={label}
      />
      <span
        className={task.completed ? 'text-muted-foreground line-through' : ''}
      >
        {label}
      </span>
    </label>
  );
}
