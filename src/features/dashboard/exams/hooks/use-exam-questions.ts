'use client';
import { useQuery } from '@tanstack/react-query';
import { getExamQuestions } from '../apis/question.api';


export function useExamQuestions(examId: string) {
  return useQuery({
    queryKey: ['exam-questions', examId],
    queryFn: () => getExamQuestions(examId),
    enabled: !!examId,
    refetchOnWindowFocus: false, // do not reload the questions while the user is answering
  });
}
