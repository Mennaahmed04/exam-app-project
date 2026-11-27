export function ExamTimer({ remaining, total }: { remaining: number; total: number }) {
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  const isLowTime = remaining <= 5 * 60;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? remaining / total : 0; // 1 = full, 0 = time is over

  return (
    <div role='timer' aria-label='Time remaining' className='relative size-16 shrink-0'>
      <svg viewBox='0 0 64 64' className='size-full -rotate-90'>
        <circle cx='32' cy='32' r={radius} fill='none' strokeWidth='6' className='stroke-blue-100' />
        <circle
          cx='32'
          cy='32'
          r={radius}
          fill='none'
          strokeWidth='6'
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          className={`${isLowTime ? 'stroke-red-600' : 'stroke-primary'} transition-[stroke-dashoffset] duration-1000 ease-linear`}
        />
      </svg>
      <span
        className={`absolute inset-0 grid place-items-center text-xs font-semibold ${isLowTime ? 'text-red-600' : ''}`}
      >
        {mm}:{ss}
      </span>
    </div>
  );
}
