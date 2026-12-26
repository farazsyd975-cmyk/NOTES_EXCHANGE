const VARIANT_CLASSES = {
  default: 'bg-subtle text-ink-secondary border-line',
  accent: 'bg-accent-soft text-accent border-accent-border',
  success: 'bg-status-success-bg text-status-success border-status-success-border',
  warning: 'bg-status-warning-bg text-status-warning border-status-warning-border',
  danger: 'bg-status-danger-bg text-status-danger border-status-danger-border',
  outline: 'bg-surface text-ink-secondary border-line',
};

export function Badge({ variant = 'default', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.default} ${className}`}
    >
      {children}
    </span>
  );
}
