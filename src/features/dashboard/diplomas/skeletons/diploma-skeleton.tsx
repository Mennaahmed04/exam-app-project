
export function DiplomasSkeleton() {
  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className='aspect-3/4 animate-pulse bg-gray-200' />
      ))}
    </div>
  );
}
