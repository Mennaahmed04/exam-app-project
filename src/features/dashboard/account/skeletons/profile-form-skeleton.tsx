function FieldSkeleton() {
  return (
    <div className='flex flex-col gap-2'>
      <div className='h-4 w-24 animate-pulse bg-gray-200' />
      <div className='h-9 w-full animate-pulse bg-gray-200' />
    </div>
  );
}

export function ProfileFormSkeleton() {
  return (
    <div
      className='flex flex-col gap-4'
      role='status'
      aria-busy='true'
      aria-label='Loading your profile'
    >
      {/* first name + last name */}
      <div className='grid gap-4 md:grid-cols-2'>
        <FieldSkeleton />
        <FieldSkeleton />
      </div>

      {/* username, email, phone */}
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton />

      {/* Delete My Account + Save Changes */}
      <div className='grid gap-4 md:grid-cols-2'>
        <div className='h-9 w-full animate-pulse bg-gray-200' />
        <div className='h-9 w-full animate-pulse bg-gray-200' />
      </div>
    </div>
  );
}