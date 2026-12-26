import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'bg-accent text-white border border-accent hover:bg-accent-hover hover:border-accent-hover',
  secondary:
    'bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong',
  subtle:
    'bg-accent-soft text-accent border border-accent-border hover:bg-[#E6EEF5]',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-subtle hover:text-ink',
  danger:
    'bg-status-danger-bg text-status-danger border border-status-danger-border hover:bg-[#F5E4E4]',
};

const SIZE_CLASSES = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
  sm: 'h-8 px-3 text-xs font-medium gap-1.5 rounded-md',
  md: 'h-9 px-3.5 text-sm font-medium gap-2 rounded-md',
  lg: 'h-10 px-4 text-sm font-medium gap-2 rounded-md',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  to,
  type = 'button',
  children,
  ...props
}) {
  const classes = `inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.secondary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
