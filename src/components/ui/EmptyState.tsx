import { type ReactNode } from 'react';
import { HeartDoodle } from './HeartMark';

interface EmptyStateProps {
  note?: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ note, title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-3xl border border-line/90 bg-card px-6 py-14 text-center card-shadow">
      <HeartDoodle className="mx-auto h-9 w-9 text-cherry/70" />
      {note && (
        <p className="mt-3 font-[family-name:var(--font-hand)] text-2xl text-cherry">
          {note}
        </p>
      )}
      <h2 className="mt-2 font-serif text-3xl text-espresso sm:text-4xl">{title}</h2>
      <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
