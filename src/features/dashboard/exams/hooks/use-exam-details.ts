'use client';
import { useQuery } from '@tanstack/react-query';
import { getExamDetails } from '../apis/exams.api';

export function useExamDetails(examId: string) {
  return useQuery({
    queryKey: ['exam', examId],
    queryFn: () => getExamDetails(examId),
    enabled: !!examId,
  });
}
