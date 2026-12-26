const TONE_CLASSES = [
  'bg-[#EBF0F7] text-[#33507B] border-[#D3DFEE]',
  'bg-[#EDF2EE] text-[#355A47] border-[#D4E2D8]',
  'bg-[#F3EFE8] text-[#6B5430] border-[#E4DAC9]',
  'bg-[#F0EDF4] text-[#52436B] border-[#DDD6E6]',
  'bg-[#EDF2F3] text-[#355A60] border-[#D4E1E3]',
];

function getTone(seed = '') {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) sum += seed.charCodeAt(i);
  return TONE_CLASSES[sum % TONE_CLASSES.length];
}

const SIZE_CLASSES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
};

export function Avatar({ initials = 'ST', name = '', size = 'md', className = '' }) {
  return (
    <span
      title={name || initials}
      aria-label={name || initials}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-semibold tracking-tight select-none ${getTone(name || initials)} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    >
      {initials}
    </span>
  );
}
