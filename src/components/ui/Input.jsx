import { Search } from 'lucide-react';

export function Input({ className = '', icon: Icon, ...props }) {
  if (Icon) {
    return (
      <div className="relative w-full">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          className={`h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-accent ${className}`}
          {...props}
        />
      </div>
    );
  }
  return (
    <input
      className={`h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-accent ${className}`}
      {...props}
    />
  );
}

export function SearchInput({ className = '', ...props }) {
  return <Input icon={Search} type="search" className={className} {...props} />;
}

export function Select({ className = '', children, ...props }) {
  return (
    <select
      className={`h-9 rounded-lg border border-line bg-surface px-3 pr-8 text-sm text-ink transition-colors hover:border-line-strong focus:border-accent ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-accent ${className}`}
      {...props}
    />
  );
}
