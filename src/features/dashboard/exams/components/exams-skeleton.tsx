export function ExamsSkeleton() {
  return (
    <div className='flex flex-col gap-4'>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className='h-28 animate-pulse bg-blue-50' />
      ))}
    </div>
  );
}
