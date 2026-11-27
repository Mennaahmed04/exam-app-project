'use client';
import { useQuery } from '@tanstack/react-query';
import { getDiplomaExams } from '../apis/exams.api';

export function useDiplomaExams(diplomaId: string) {
  return useQuery({
    queryKey: ['diploma-exams', diplomaId], 
    queryFn: () => getDiplomaExams(diplomaId),
    enabled: !!diplomaId,
  });
}