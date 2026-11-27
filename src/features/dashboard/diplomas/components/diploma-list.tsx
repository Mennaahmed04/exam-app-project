'use client'

import { ChevronDown } from "lucide-react";
import { DiplomasSkeleton } from "../skeletons/diploma-skeleton";
import { useDiploma } from "../hooks/use-diplomas"
import { useIntersection } from "../hooks/use-intersection";
import { DiplomaCard } from "./diploma-card";

export function DiplomasList() {
    const {
        data,
        isPending,
        isError,
        error,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = useDiploma();
    const endRef = useIntersection(fetchNextPage, !!hasNextPage && !isFetchingNextPage);

    if (isPending) return <DiplomasSkeleton />
    if (isError) {
        return (
            <div className='py-10 text-center'>
                <p className='text-red-500'>{error.message}</p>
                <button onClick={() => refetch()} className='mt-3 text-primary underline'>
                    Try again
                </button>
            </div>
        )
    }

    const diplomas = data.pages.flatMap((batch)=> batch.diplomas);
    if(diplomas.length===0) return <p className='py-10 text-center text-gray-500'>No diplomas yet.</p>;

    return(
        <>
      <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3'>
        {diplomas.map((d) => (
          <DiplomaCard key={d.id} diploma={d} />
        ))}
      </div>
 
      <div ref={endRef} className='py-6 text-center text-sm text-gray-500'>
        {isFetchingNextPage ? (
          'Loading...'
        ) : (
          hasNextPage && (
            <>
              Scroll to view more <ChevronDown className='mx-auto' size={16} />
            </>
          )
        )}
      </div>
    </>
    )
}