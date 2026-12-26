export function Card({ className = '', interactive = false, children, ...props }) {
  return (
    <div
      className={`bg-surface border border-line rounded-lg ${
        interactive
          ? 'transition-colors duration-150 hover:border-line-strong hover:bg-[#FCFCFC]'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
