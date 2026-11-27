'use client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { getExams } from '../apis/exams.api';

export function useExams(diplomaId: string) {
  return useInfiniteQuery({
    queryKey: ['exams', diplomaId],
    queryFn: ({ pageParam }) => getExams(diplomaId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => last.nextPage ?? undefined,
    enabled: !!diplomaId, 
  });
}
